import { API_URL } from '../config/api';
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Modal, Alert, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { WebView } from 'react-native-webview';
import { VideoView, useVideoPlayer } from 'expo-video';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Animatable from 'react-native-animatable';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ========== SERVICES ==========
import NotificationService from '../services/NotificationService';

import EventsSection from '../components/EventsSection';
import ModernChurchCarousel from '../components/OverviewSection'; // Import du nouveau composant
import MessagesSection from '../components/MessagesSection';
import ActualitesSection from '../components/ActualitesSection'; // Nouveau composant

const HomeScreen = ({ navigation, route }) => {
  const [eglises, setEglises] = useState([]);
  const [activeSection, setActiveSection] = useState('overview'); 
  
  // États pour la gestion vidéo
  const [videoModalVisible, setVideoModalVisible] = useState(false);
  const [currentVideoUrl, setCurrentVideoUrl] = useState('');
  const [currentChurchName, setCurrentChurchName] = useState('');

  // ========== NOUVEAU : GESTION DES PARAMÈTRES DE NAVIGATION ==========
  useEffect(() => {
    // Vérifier si on a reçu un paramètre activeSection depuis une notification
    if (route?.params?.activeSection) {
      setActiveSection(route.params.activeSection);
      console.log('📱 Section activée depuis notification:', route.params.activeSection);
    }
  }, [route?.params?.activeSection]);

  // ========== MIGRATION DES TOKENS ==========
  const migrateToExpoNotifications = async () => {
    try {
      // Vérifier si l'utilisateur a déjà un token Expo
      const existingExpoToken = await AsyncStorage.getItem('expoPushToken');
      const migrationDone = await AsyncStorage.getItem('tokenMigrationDone');
      
      if (existingExpoToken && migrationDone === 'true') {
        console.log('✅ Migration déjà effectuée');
        return;
      }

      // Récupérer les données utilisateur
      const userDataString = await AsyncStorage.getItem('user');
      let userData = null;
      
      if (userDataString) {
        userData = JSON.parse(userDataString);
        console.log('👤 Utilisateur connecté détecté:', userData.Pseudo);
      } else {
        console.log('👤 Utilisateur anonyme détecté');
      }

      // Enregistrer le nouveau token Expo
      console.log('🔄 Migration vers Expo Notifications...');
      const newToken = await NotificationService.registerForPushNotifications(userData);
      
      if (newToken) {
        // Marquer la migration comme terminée
        await AsyncStorage.setItem('tokenMigrationDone', 'true');
        console.log('✅ Migration terminée avec succès');
        
        // Optionnel : envoyer une notification de test pour confirmer
        if (__DEV__) {
          setTimeout(() => {
            NotificationService.scheduleLocalNotification(
              'Bienvenue sur PentCommunity !',
              'Découvrez les nouvelles fonctionnalités de l\'application.',
              { migration: true },
              3
            );
          }, 2000);
        }
      } else {
        console.warn('⚠️ Échec de la migration des notifications');
      }
    } catch (error) {
      console.error('❌ Erreur lors de la migration:', error);
    }
  };

  useEffect(() => {
    fetchEglises();
    
    // ========== MIGRATION AUTOMATIQUE ==========
    // Effectuer la migration automatiquement quand l'utilisateur arrive sur HomeScreen
    migrateToExpoNotifications();
  }, []);

  const fetchEglises = async () => {
    try {
      const response = await axios.get(`${API_URL}/Api/egliselist.php`);
      // const filteredEglises = response.data.filter(eglise => 
      //   eglise.IdDistrict === '1' || eglise.IdEglise === '6' || eglise.IdEglise === '1'
      // );
      setEglises(response.data);
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  // Fonction pour gérer l'ouverture de la vidéo
  const handleVideoPress = (videoUrl, churchName = '') => {
    if (videoUrl && videoUrl.trim() !== '') {
      setCurrentVideoUrl(videoUrl);
      setCurrentChurchName(churchName);
      setVideoModalVisible(true);
    } else {
      Alert.alert(
        'Vidéo non disponible', 
        'Cette assemblée n\'a pas encore de vidéo de présentation.',
        [{ text: 'OK', style: 'default' }]
      );
    }
  };

  // Fonction pour fermer le modal vidéo
  const handleCloseVideo = () => {
    setVideoModalVisible(false);
    setCurrentVideoUrl('');
    setCurrentChurchName('');
  };

  // Composant Modal Vidéo Modernisé
  const ModernVideoModal = () => {
    const player = useVideoPlayer(currentVideoUrl, player => {
      player.loop = false;
      if (videoModalVisible) {
        player.play();
      }
    });

    const handleClose = () => {
      if (player) {
        player.pause();
      }
      handleCloseVideo();
    };

    React.useEffect(() => {
      if (videoModalVisible && player) {
        player.play();
      } else if (player) {
        player.pause();
      }
    }, [videoModalVisible, player]);

    return (
      <Modal
        visible={videoModalVisible}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={handleClose}
      >
        <View style={styles.videoModalContainer}>
          <StatusBar barStyle="light-content" backgroundColor="black" />
          
          {/* Header moderne avec blur */}
          <BlurView intensity={30} style={styles.videoHeader}>
            <View style={styles.videoHeaderContent}>
              <View style={styles.videoTitleContainer}>
                <Ionicons name="play-circle" size={24} color="#4376ab" />
                <Text style={styles.videoTitle}>
                  {currentChurchName || 'Présentation'}
                </Text>
              </View>
              <TouchableOpacity 
                style={styles.closeVideoButton} 
                onPress={handleClose}
              >
                <LinearGradient
                  colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.1)']}
                  style={styles.closeButtonGradient}
                >
                  <Ionicons name="close" size={24} color="white" />
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </BlurView>

          {/* Lecteur vidéo */}
          <VideoView
            player={player}
            style={styles.videoPlayer}
            allowsFullscreen
            allowsPictureInPicture
          />

          {/* Controls overlay */}
          <View style={styles.videoControls}>
            <TouchableOpacity style={styles.controlButton}>
              <Ionicons name="volume-high" size={20} color="white" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.controlButton}>
              <Ionicons name="expand" size={20} color="white" />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  // Composant TabSelector Modernisé avec Actualités en premier
  const ModernTabSelector = () => (
    <View style={styles.modernTabContainer}>
      <LinearGradient
        colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.9)']}
        style={styles.tabGradient}
      >
        {[
          { key: 'overview', icon: 'home', label: 'Assemblées' },
          { key: 'actualites', icon: 'newspaper', label: 'Actualités' },
          { key: 'events', icon: 'calendar', label: 'Événements' },
          { key: 'messages', icon: 'chatbubbles', label: 'Messages' }
        ].map((tab, index) => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.modernTab,
              activeSection === tab.key && styles.activeModernTab
            ]}
            onPress={() => setActiveSection(tab.key)}
          >
            <Animatable.View
              animation={activeSection === tab.key ? "pulse" : undefined}
              duration={300}
              style={styles.tabContent}
            >
              {activeSection === tab.key && (
                <LinearGradient
                  colors={['#4376ab', '#357abd']}
                  style={styles.activeTabBackground}
                />
              )}
              <Ionicons 
                name={tab.icon} 
                size={20} 
                color={activeSection === tab.key ? 'white' : '#666'} 
              />
              <Text style={[
                styles.modernTabText,
                activeSection === tab.key && styles.activeModernTabText
              ]}>
                {tab.label}
              </Text>
            </Animatable.View>
          </TouchableOpacity>
        ))}
      </LinearGradient>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f2f2f2" />
      
      {/* Background decoratif */}
      <View style={styles.backgroundPattern}>
        <View style={styles.patternCircle1} />
        <View style={styles.patternCircle2} />
        <View style={styles.patternCircle3} />
      </View>

      <ModernTabSelector />
      
      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        {activeSection === 'actualites' && (
          <Animatable.View animation="fadeInUp" duration={600}>
            <ActualitesSection navigation={navigation} />
          </Animatable.View>
        )}

        {activeSection === 'overview' && (
          <Animatable.View animation="fadeInUp" duration={600}>
            <ModernChurchCarousel
              eglises={eglises}
              navigation={navigation}
              onVideoPress={handleVideoPress}
              onMessagePress={(eglise) => {
                setSelectedChurch(eglise);
              }}
            />
          </Animatable.View>
        )}
        
        {activeSection === 'events' && (
          <Animatable.View animation="fadeInUp" duration={600}>
            <EventsSection navigation={navigation}/>
          </Animatable.View>
        )}
        
        {activeSection === 'messages' && (
          <Animatable.View animation="fadeInUp" duration={600}>
            <MessagesSection navigation={navigation} />
          </Animatable.View>
        )}
      </ScrollView>

      {/* Modal vidéo modernisé */}
      <ModernVideoModal />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f2f2',
  },
  backgroundPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: -1,
  },
  patternCircle1: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(74, 144, 226, 0.03)',
  },
  patternCircle2: {
    position: 'absolute',
    top: 200,
    left: -80,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(74, 144, 226, 0.02)',
  },
  patternCircle3: {
    position: 'absolute',
    bottom: 100,
    right: -60,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(74, 144, 226, 0.04)',
  },
  modernTabContainer: {
    marginHorizontal: 20,
    marginTop: 15,
    marginBottom: 10,
    borderRadius: 25,
    shadowColor: '#4376ab',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  tabGradient: {
    flexDirection: 'row',
    borderRadius: 25,
    padding: 8,
    backdropFilter: 'blur(20px)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  modernTab: {
    flex: 1,
    position: 'relative',
  },
  activeModernTab: {
    shadowColor: '#4376ab',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  tabContent: {
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  activeTabBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 20,
  },
  modernTabText: {
    marginTop: 4,
    color: '#666',
    fontSize: 9,
    fontWeight: '600',
    textAlign: 'center',
  },
  activeModernTabText: {
    color: 'white',
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  
  // Styles pour le modal vidéo modernisé
  videoModalContainer: {
    flex: 1,
    backgroundColor: 'black',
  },
  videoHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  videoHeaderContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  videoTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  videoTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 12,
    flex: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  closeVideoButton: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  closeButtonGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  videoPlayer: {
    flex: 1,
  },
  videoControls: {
    position: 'absolute',
    bottom: 50,
    right: 20,
    flexDirection: 'column',
    gap: 15,
  },
  controlButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
});

export default HomeScreen;