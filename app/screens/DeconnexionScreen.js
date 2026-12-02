import { API_URL, NATIVE_NOTIFY_APP_ID, NATIVE_NOTIFY_APP_TOKEN } from '../config/api';
import React, { useState, useEffect } from "react";
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Image,
  TextInput,
  Alert,
  Linking,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Modal,
  ActivityIndicator,
} from "react-native";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { unregisterIndieDevice } from "native-notify";
import * as Animatable from "react-native-animatable";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import NotificationService from '../services/NotificationService';

// ==================== COULEURS DA ====================
const COLORS = {
  primary: '#4376ab',
  primaryDark: '#357abd',
  primaryDarker: '#00224e',
  warning: '#fe9b44',
  warningDark: '#e18009',
  danger: '#dc3545',
  dangerDark: '#c82333',
  
  white: '#ffffff',
  grayLight: '#f5f5f5',
  grayMedium: '#e0e0e0',
  textDark: '#1a1a2e',
  textMuted: '#666666',
  textLight: '#8395a7',
};

// ==================== COMPOSANT MENU ITEM ====================
const MenuItem = ({ icon, iconFamily = 'Ionicons', title, subtitle, onPress, color = COLORS.primary, danger = false }) => {
  const IconComponent = iconFamily === 'MaterialCommunityIcons' ? MaterialCommunityIcons : 
                        iconFamily === 'Feather' ? Feather : Ionicons;
  
  return (
    <TouchableOpacity 
      style={[styles.menuItem, danger && styles.menuItemDanger]} 
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.menuIconContainer, { backgroundColor: danger ? '#fde8ea' : '#e8f0f7' }]}>
        <IconComponent name={icon} size={22} color={danger ? COLORS.danger : color} />
      </View>
      <View style={styles.menuContent}>
        <Text style={[styles.menuTitle, danger && styles.menuTitleDanger]}>{title}</Text>
        {subtitle && <Text style={styles.menuSubtitle}>{subtitle}</Text>}
      </View>
      <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
    </TouchableOpacity>
  );
};

// ==================== COMPOSANT PRINCIPAL ====================
const DeconnexionScreen = ({ navigation }) => {
  const [error, setError] = useState("");
  const [userData, setUserData] = useState(null);
  const [eglise, setEglise] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteReason, setDeleteReason] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const userJson = await AsyncStorage.getItem("user");
      let user = JSON.parse(userJson);

      if (Array.isArray(user) && user.length > 0) {
        user = user[0];
      }

      if (userJson) {
        const majUser = await axios.get(
          `${API_URL}/Api/membre.php?idMembre=` + user.IdMembre
        );

        await AsyncStorage.removeItem("user");
        await AsyncStorage.setItem("user", JSON.stringify(majUser.data[0]));

        let updatedUser = majUser.data;
        if (Array.isArray(updatedUser) && updatedUser.length > 0) {
          updatedUser = updatedUser[0];
        }

        setUserData(updatedUser);

        if (updatedUser) {
          axios
            .get(
              `${API_URL}/Api/eglise.php?idEglise=` +
                updatedUser.IdEglise
            )
            .then((response) => {
              setEglise(response.data[0]);
            })
            .catch((error) => {
              console.error("Erreur lors de la récupération de l'église:", error);
            });
        }
      } else {
        setUserData(user);
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    } finally {
      setLoading(false);
    }
  };

  const cleanupServerTokens = async (userId, pseudo) => {
    try {
      await axios.post(`${API_URL}/Api/logout.php`, {
        idMembre: userId,
        pseudo: pseudo
      });
      console.log('✅ Tokens côté serveur nettoyés');
    } catch (error) {
      console.error('❌ Erreur nettoyage tokens serveur:', error);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      "Déconnexion",
      "Êtes-vous sûr de vouloir vous déconnecter ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Se déconnecter",
          style: "destructive",
          onPress: async () => {
            try {
              if (userData) {
                console.log('🔄 Déconnexion en cours pour:', userData.Pseudo);
                
                await cleanupServerTokens(userData.IdMembre, userData.Pseudo);
                
                try {
                  unregisterIndieDevice(userData.Pseudo, NATIVE_NOTIFY_APP_ID, NATIVE_NOTIFY_APP_TOKEN);
                  console.log('✅ Notification device unregistered');
                } catch (notifError) {
                  console.error('❌ Erreur désenregistrement notifications:', notifError);
                }
                
                await AsyncStorage.multiRemove(['user', 'pushToken', 'notificationSettings']);
                
                if (NotificationService && NotificationService.cleanup) {
                  await NotificationService.cleanup();
                }
                
                console.log('✅ Déconnexion complète');
              }
              
              navigation.reset({
                index: 0,
                routes: [{ name: "Login" }],
              });
            } catch (error) {
              console.error("❌ Error logging out:", error);
              navigation.reset({
                index: 0,
                routes: [{ name: "Login" }],
              });
            }
          }
        }
      ]
    );
  };

  const handleDeleteAccount = async () => {
    try {
      const response = await axios.post(
        `${API_URL}/Api/deleteAccount.php`,
        {
          idMembre: userData.IdMembre,
          raison: deleteReason,
          pseudo: userData.Pseudo,
        }
      );
      if (response.data.succes) {
        try {
          unregisterIndieDevice(userData.Pseudo, NATIVE_NOTIFY_APP_ID, NATIVE_NOTIFY_APP_TOKEN);
        } catch (notifError) {
          console.error('Erreur désenregistrement notifications:', notifError);
        }
        
        await AsyncStorage.clear();
        
        if (NotificationService && NotificationService.cleanup) {
          await NotificationService.cleanup();
        }
        
        setShowDeleteModal(false);
        Alert.alert("Compte supprimé", "Votre compte a bien été supprimé.");
        navigation.reset({
          index: 0,
          routes: [{ name: "Login" }],
        });
      } else {
        Alert.alert(
          "Erreur",
          "Une erreur s'est produite lors de la suppression de votre compte."
        );
      }
    } catch (error) {
      console.error("Error deleting account:", error);
      setError("Une erreur s'est produite");
    }
  };

  const handleEditProfile = async () => {
    try {
      if (userData && userData.TokenConnexion) {
        const token = encodeURIComponent(userData.TokenConnexion);
        const url = `${API_URL}/Connexion/connexion.php?token=${token}&pp=edit`;
        Linking.openURL(url);
      } else {
        Linking.openURL(`${API_URL}`);
      }
    } catch (error) {
      console.error("Error opening URL:", error);
      Alert.alert("Erreur", "Impossible d'ouvrir l'URL.");
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteReason.trim()) {
      setError("Veuillez renseigner la raison de la suppression");
      return;
    }
    Alert.alert(
      "⚠️ Suppression définitive",
      "Cette action est irréversible. Toutes vos données seront supprimées. Voulez-vous continuer ?",
      [
        { text: "Annuler", style: "cancel" },
        { text: "Supprimer", style: "destructive", onPress: handleDeleteAccount },
      ]
    );
  };

  const handleAgenda = () => {
    navigation.navigate('ModalStack', { screen: 'Agenda Personnel', params: { compte: userData } });
  };

  // Loading state
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primaryDarker} />

      {/* Header avec profil */}
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryDark]}
        style={styles.header}
      >
        {/* Bouton retour */}
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={22} color={COLORS.white} />
        </TouchableOpacity>

        {userData ? (
          <Animatable.View animation="fadeIn" style={styles.profileSection}>
            {/* Photo de profil */}
            <View style={styles.avatarContainer}>
              <Image
                source={
                  userData.PP
                    ? { uri: `${API_URL}/PhotoProfil/${userData.PP}` }
                    : { uri: `${API_URL}/PhotoProfil/user.png` }
                }
                style={styles.avatar}
              />
              <TouchableOpacity style={styles.editAvatarBtn} onPress={handleEditProfile}>
                <Ionicons name="camera" size={16} color={COLORS.white} />
              </TouchableOpacity>
            </View>

            {/* Infos utilisateur */}
            <Text style={styles.userName}>
              {userData.PrenomMembre} {userData.NomMembre}
            </Text>
            <Text style={styles.userPseudo}>@{userData.Pseudo}</Text>
            
            {/* Badges */}
            <View style={styles.badgesContainer}>
              {eglise && (
                <View style={styles.badge}>
                  <Ionicons name="home" size={14} color={COLORS.white} />
                  <Text style={styles.badgeText}>{eglise.NomEglise}</Text>
                </View>
              )}
              <View style={[styles.badge, styles.badgeStatus]}>
                <Ionicons name="shield-checkmark" size={14} color={COLORS.warning} />
                <Text style={[styles.badgeText, { color: COLORS.warning }]}>{userData.Statut}</Text>
              </View>
            </View>
          </Animatable.View>
        ) : (
          <View style={styles.profileSection}>
            <View style={styles.avatarPlaceholder}>
              <Ionicons name="person" size={50} color={COLORS.white} />
            </View>
            <Text style={styles.userName}>Non connecté</Text>
          </View>
        )}
      </LinearGradient>

      {/* Contenu */}
      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {userData && (
          <>
            {/* Section Compte */}
            <Animatable.View animation="fadeInUp" delay={100}>
              <Text style={styles.sectionTitle}>Mon compte</Text>
              <View style={styles.menuCard}>
                <MenuItem 
                  icon="person-outline"
                  title="Modifier le profil"
                  subtitle="Photo, nom, informations"
                  onPress={handleEditProfile}
                />
                <View style={styles.menuDivider} />
              </View>
            </Animatable.View>
          </>
        )}

        {/* Section Déconnexion */}
        <Animatable.View animation="fadeInUp" delay={300}>
          <Text style={styles.sectionTitle}>Session</Text>
          <View style={styles.menuCard}>
            <MenuItem 
              icon="log-out-outline"
              title={userData ? "Se déconnecter" : "Se connecter"}
              subtitle={userData ? "Fermer la session" : "Accéder à votre compte"}
              onPress={handleLogout}
              color={COLORS.danger}
              danger
            />
          </View>
        </Animatable.View>

        {/* Section Zone dangereuse */}
        {userData && (
          <Animatable.View animation="fadeInUp" delay={400}>
            <Text style={[styles.sectionTitle, styles.sectionTitleDanger]}>Zone dangereuse</Text>
            <View style={[styles.menuCard, styles.menuCardDanger]}>
              <MenuItem 
                icon="trash-outline"
                title="Supprimer mon compte"
                subtitle="Action irréversible"
                onPress={() => setShowDeleteModal(true)}
                danger
              />
            </View>
          </Animatable.View>
        )}

        {/* Version */}
        {/* <Animatable.View animation="fadeIn" delay={500} style={styles.versionContainer}>
          <Text style={styles.versionText}>PentCommunity v2.0.0</Text>
          <Text style={styles.copyrightText}>© 2025 Église de Pentecôte - France</Text>
        </Animatable.View> */}
      </ScrollView>

      {/* Modal de suppression */}
      <Modal
        visible={showDeleteModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDeleteModal(false)}
      >
        <View style={styles.modalOverlay}>
          <Animatable.View animation="slideInUp" style={styles.modalContent}>
            {/* Header du modal */}
            <View style={styles.modalHeader}>
              <View style={styles.modalIconContainer}>
                <Ionicons name="warning" size={32} color={COLORS.danger} />
              </View>
              <Text style={styles.modalTitle}>Supprimer mon compte</Text>
              <Text style={styles.modalSubtitle}>
                Cette action est définitive et irréversible
              </Text>
            </View>

            {/* Formulaire */}
            <View style={styles.modalBody}>
              <Text style={styles.inputLabel}>
                Pourquoi souhaitez-vous nous quitter ?
              </Text>
              <TextInput
                style={styles.textInput}
                value={deleteReason}
                onChangeText={(text) => {
                  setDeleteReason(text);
                  setError("");
                }}
                placeholder="Décrivez brièvement votre raison..."
                placeholderTextColor={COLORS.textLight}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
              {error ? (
                <Text style={styles.errorText}>{error}</Text>
              ) : null}
            </View>

            {/* Boutons */}
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={styles.cancelBtn}
                onPress={() => {
                  setShowDeleteModal(false);
                  setDeleteReason("");
                  setError("");
                }}
              >
                <Text style={styles.cancelBtnText}>Annuler</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.deleteBtn}
                onPress={handleConfirmDelete}
              >
                <Ionicons name="trash" size={18} color={COLORS.white} />
                <Text style={styles.deleteBtnText}>Supprimer</Text>
              </TouchableOpacity>
            </View>
          </Animatable.View>
        </View>
      </Modal>
    </View>
  );
};

// ==================== STYLES ====================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.grayLight,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.grayLight,
  },

  // Header
  header: {
    paddingTop: StatusBar.currentHeight || 50,
    paddingBottom: 30,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  backButton: {
    position: 'absolute',
    top: StatusBar.currentHeight ? StatusBar.currentHeight + 10 : 50,
    left: 16,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },

  // Profile Section
  profileSection: {
    alignItems: 'center',
    paddingTop: 20,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  editAvatarBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.warning,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: COLORS.primary,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 4,
  },
  userPseudo: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 16,
  },

  // Badges
  badgesContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  badgeStatus: {
    backgroundColor: 'rgba(254,155,68,0.2)',
  },
  badgeText: {
    fontSize: 13,
    color: COLORS.white,
    fontWeight: '500',
  },

  // Content
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },

  // Section Title
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
    marginLeft: 4,
  },
  sectionTitleDanger: {
    color: COLORS.danger,
  },

  // Menu Card
  menuCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
  },
  menuCardDanger: {
    borderWidth: 1,
    borderColor: '#fde8ea',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  menuItemDanger: {
    backgroundColor: '#fffafa',
  },
  menuIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textDark,
    marginBottom: 2,
  },
  menuTitleDanger: {
    color: COLORS.danger,
  },
  menuSubtitle: {
    fontSize: 13,
    color: COLORS.textLight,
  },
  menuDivider: {
    height: 1,
    backgroundColor: COLORS.grayLight,
    marginLeft: 74,
  },

  // Version
  versionContainer: {
    alignItems: 'center',
    marginTop: 10,
  },
  versionText: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 4,
  },
  copyrightText: {
    fontSize: 12,
    color: COLORS.textLight,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  modalIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#fde8ea',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.textDark,
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  modalBody: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textDark,
    marginBottom: 10,
  },
  textInput: {
    backgroundColor: COLORS.grayLight,
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    color: COLORS.textDark,
    minHeight: 100,
    borderWidth: 1,
    borderColor: COLORS.grayMedium,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 13,
    marginTop: 8,
  },
  modalButtons: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: COLORS.grayLight,
    alignItems: 'center',
  },
  cancelBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  deleteBtn: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: COLORS.danger,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  deleteBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
});

export default DeconnexionScreen;