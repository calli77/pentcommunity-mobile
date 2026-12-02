import { API_URL } from '../config/api';
// services/NotificationService.js
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Service de gestion des notifications Expo
 * Centralisé pour éviter les doublons
 */
class NotificationService {
  
  // Configuration unique du projet ID
  static PROJECT_ID = process.env.EXPO_PUBLIC_EAS_PROJECT_ID; // Expo project ID (see .env.example)

  /**
   * Initialiser les notifications pour l'application (appelé une seule fois dans App.js)
   */
  static async initialize() {
    // Configuration du comportement des notifications
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,    // ✅ NOUVEAU : remplace shouldShowAlert
        shouldShowList: true,      // ✅ NOUVEAU : affiche dans la liste des notifications
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });

    // Configurer les canaux Android
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Notifications générales',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#4376ab',
      });

      await Notifications.setNotificationChannelAsync('actualites', {
        name: 'Actualités',
        description: 'Notifications pour les nouvelles actualités',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#4376ab',
      });

      await Notifications.setNotificationChannelAsync('events', {
        name: 'Événements',
        description: 'Notifications pour les événements',
        importance: Notifications.AndroidImportance.DEFAULT,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#4376ab',
      });

      await Notifications.setNotificationChannelAsync('messages', {
        name: 'Messages',
        description: 'Notifications pour les nouveaux messages',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#4376ab',
      });
    }
  }

  /**
   * Initialiser les listeners globaux (appelé dans App.js)
   * FONCTION SUPPRIMÉE - La gestion est maintenant directement dans App.js
   */

  /**
   * Nettoyer les listeners
   * FONCTION SUPPRIMÉE - La gestion est maintenant directement dans App.js
   */

  /**
   * Obtenir le token push Expo
   */
  static async getExpoPushToken() {
    if (!Device.isDevice) {
      console.warn('Les notifications push ne fonctionnent que sur un appareil physique');
      return null;
    }

    try {
      // Vérifier les permissions
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (finalStatus !== 'granted') {
        console.warn('Permissions pour les notifications refusées');
        return null;
      }

      // Obtenir le token avec le PROJECT_ID centralisé
      const projectId = Constants.expoConfig?.extra?.eas?.projectId || 
                       Constants.manifest?.extra?.eas?.projectId ||
                       this.PROJECT_ID;
      
      const tokenData = await Notifications.getExpoPushTokenAsync({ projectId });
      
      return tokenData.data;
    } catch (error) {
      console.error('Erreur obtention token push:', error);
      return null;
    }
  }

  /**
   * Sauvegarder le token sur le serveur
   */
  static async saveTokenToServer(token, userData = null) {
    try {
      const response = await fetch(`${API_URL}/Api/save-push-token.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token: token,
          deviceType: Platform.OS,
          appVersion: Constants.expoConfig?.version || '1.0.0',
          userId: userData?.IdMembre || null, // Cohérent avec votre structure
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        console.log('✅ Token push sauvegardé pour:', userData?.Pseudo || 'Anonyme');
        await AsyncStorage.setItem('expoPushToken', token);
        return true;
      } else {
        console.warn('⚠️ Erreur sauvegarde token:', result.message);
        return false;
      }
    } catch (error) {
      console.error('❌ Erreur envoi token au serveur:', error);
      return false;
    }
  }

  /**
   * Enregistrer l'utilisateur pour les notifications push
   * FONCTION PRINCIPALE appelée depuis LoginScreen
   */
  static async registerForPushNotifications(userData = null) {
    try {
      const token = await this.getExpoPushToken();
      if (!token) return null;

      const success = await this.saveTokenToServer(token, userData);
      if (success) {
        return token;
      }
      
      return null;
    } catch (error) {
      console.error('Erreur enregistrement notifications:', error);
      return null;
    }
  }

  /**
   * Programmer une notification locale
   */
  static async scheduleLocalNotification(title, body, data = {}, seconds = 5) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: title,
          body: body,
          data: data,
          sound: 'default',
        },
        trigger: { seconds: seconds },
      });
      
      return notificationId;
    } catch (error) {
      console.error('Erreur programmation notification locale:', error);
      return null;
    }
  }

  /**
   * Annuler toutes les notifications locales
   */
  static async cancelAllLocalNotifications() {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      console.log('Toutes les notifications locales annulées');
    } catch (error) {
      console.error('Erreur annulation notifications:', error);
    }
  }

  /**
   * Mettre à jour le badge de l'application
   */
  static async setBadgeCount(count) {
    try {
      await Notifications.setBadgeCountAsync(count);
    } catch (error) {
      console.error('Erreur mise à jour badge:', error);
    }
  }

  /**
   * Effacer le badge de l'application
   */
  static async clearBadge() {
    try {
      await Notifications.setBadgeCountAsync(0);
    } catch (error) {
      console.error('Erreur effacement badge:', error);
    }
  }

  /**
   * Obtenir les notifications programmées
   */
  static async getScheduledNotifications() {
    try {
      return await Notifications.getAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Erreur récupération notifications programmées:', error);
      return [];
    }
  }

  /**
   * Tester l'envoi d'une notification
   */
  static async testNotification() {
    return await this.scheduleLocalNotification(
      '🧪 Test PentCommunity',
      'Ceci est une notification de test !',
      { test: true },
      2
    );
  }

  /**
   * Notification pour nouvelle actualité
   */
  static async notifyNewActualite(titre, description = '') {
    return await this.scheduleLocalNotification(
      `📰 ${titre}`,
      description || 'Une nouvelle actualité vient d\'être publiée.',
      { 
        screen: 'HomeScreen', 
        section: 'actualites',
        type: 'actualite'
      },
      1
    );
  }

  /**
   * Notification pour nouvel événement
   */
  static async notifyNewEvent(titre, description = '') {
    return await this.scheduleLocalNotification(
      `📅 ${titre}`,
      description || 'Un nouvel événement a été ajouté.',
      { 
        screen: 'HomeScreen', 
        section: 'events',
        type: 'event'
      },
      1
    );
  }

  /**
   * Notification pour nouveau message
   */
  static async notifyNewMessage(expediteur, message = '') {
    return await this.scheduleLocalNotification(
      `💬 Nouveau message de ${expediteur}`,
      message || 'Vous avez reçu un nouveau message.',
      { 
        screen: 'ChatDetailScreen',
        type: 'message',
        expediteur: expediteur
      },
      1
    );
  }

  /**
   * Envoyer une notification push via le serveur
   */
  static async sendPushNotification(title, body, data = {}, egliseId = null) {
    try {
      const response = await fetch(`${API_URL}/Api/send-notification.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title,
          body: body,
          data: data,
          idEglise: egliseId,
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        console.log('✅ Notification push envoyée à', result.sentTo, 'appareils');
        return true;
      } else {
        console.warn('⚠️ Erreur envoi notification:', result.message);
        return false;
      }
    } catch (error) {
      console.error('❌ Erreur envoi notification push:', error);
      return false;
    }
  }

  /**
   * Raccourcis pour envoyer des notifications push spécifiques
   */
  static async pushNewActualite(titre, description, egliseId = null) {
    return await this.sendPushNotification(
      `📰 ${titre}`,
      description,
      {
        screen: 'HomeScreen',
        section: 'actualites',
        channel: 'actualites'
      },
      egliseId
    );
  }

  static async pushNewEvent(titre, description, egliseId = null) {
    return await this.sendPushNotification(
      `📅 ${titre}`,
      description,
      {
        screen: 'HomeScreen',
        section: 'events',
        channel: 'events'
      },
      egliseId
    );
  }

  static async pushSundayReminder(egliseId = null) {
    return await this.sendPushNotification(
      '⛪ Service de ce dimanche',
      'N\'oubliez pas le service de ce dimanche à 10h00 !',
      {
        screen: 'HomeScreen',
        section: 'events',
        channel: 'events'
      },
      egliseId
    );
  }

  /**
   * Obtenir le token stocké localement
   */
  static async getStoredToken() {
    try {
      return await AsyncStorage.getItem('expoPushToken');
    } catch (error) {
      console.error('Erreur récupération token stocké:', error);
      return null;
    }
  }

  /**
   * Vérifier si les notifications sont activées
   */
  static async areNotificationsEnabled() {
    try {
      const { status } = await Notifications.getPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Erreur vérification permissions:', error);
      return false;
    }
  }
}

export default NotificationService;