import { API_URL } from '../config/api';
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  Linking,
  ScrollView,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Share,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import * as Animatable from "react-native-animatable";
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const ProgrammeScreen = ({ route, navigation }) => {
  const [programme, setProgramme] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/Api/programmeinfo.php?idProgramme=` +
            route.params.idProgramme
        );
        
        if (response.data && response.data.length > 0) {
          setProgramme(response.data[0]);
        }
      } catch (error) {
        console.error("Erreur lors de la récupération du programme:", error);
      } finally {
        setLoading(false);
      }

      const userJson = await AsyncStorage.getItem("user");
      if (userJson) {
        setUser(JSON.parse(userJson));
      }
    };

    fetchData();
  }, [route.params.idProgramme]);

  const handleMembrePress = (idMembre) => {
    if (idMembre) {
      navigation.navigate("ModalStack", { screen: "Membre", params: { idMembre } });
    }
  };

  const handleEditProgramme = () => {
    Linking.openURL(
      `${API_URL}/Connexion/connexion.php?token=${user.TokenConnexion}&pm=editProgramme&idProgramme=${route.params.idProgramme}`
    );
  };

  const handleJoinOnline = () => {
    if (programme?.LienConnexion) {
      Linking.openURL(programme.LienConnexion).catch(() => {
        alert("Impossible d'ouvrir ce lien. Vérifiez qu'il est valide.");
      });
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const [year, month, day] = dateString.split("-");
    const months = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    const days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
    const date = new Date(year, month - 1, day);
    return `${days[date.getDay()]} ${parseInt(day)} ${months[parseInt(month) - 1]} ${year}`;
  };

  const formatTime = (timeString) => {
    if (!timeString) return '';
    return timeString.split(":").slice(0, 2).join(":");
  };

  // Configuration des sections avec les nouveaux champs
  const getSections = () => {
    if (!programme) return [];

    const isSainteCene = programme.TypeProgramme === 3 || programme.NomType?.toLowerCase().includes('sainte');

    return [
      {
        title: 'Accueil & Direction',
        icon: 'people',
        color: '#4376ab',
        items: [
          { role: 'Conducteur', name: programme.MembreConducteur, id: programme.IdMembreConducteur, pp: programme.PPConducteur },
          { role: isSainteCene ? 'Dirigeant des chants' : 'Dirigeant de louange', name: programme.MembreDirigeantLouange, id: programme.IdMembreDirigeantLouange, pp: programme.PPDirigeantLouange },
        ]
      },
      {
        title: 'Prière & Adoration',
        icon: 'flame',
        color: '#9b59b6',
        items: [
          { role: "Prière d'ouverture", name: programme.MembreOuverture, id: programme.IdMembreOuverture, pp: programme.PPOuverture },
          { role: '1ère Prière intense', name: programme.MembrePriereIntense1, id: programme.IdMembrePriereIntense1, pp: programme.PPPriereIntense1 },
          { role: '2ème Prière intense', name: programme.MembrePriereIntense2, id: programme.IdMembrePriereIntense2, pp: programme.PPPriereIntense2 },
          { role: '3ème Prière intense', name: programme.MembrePriereIntense3, id: programme.IdMembrePriereIntense3, pp: programme.PPPriereIntense3 },
          { role: 'Adoration', name: programme.MembreAdoration, id: programme.IdMembreAdoration, pp: programme.PPAdoration },
        ]
      },
      {
        title: 'Enseignement',
        icon: 'book',
        color: '#27ae60',
        items: [
          { role: 'Étude Biblique', name: programme.MembreEtude, id: programme.IdMembreEtude, pp: programme.PPEtude },
          { role: 'Prédication', name: programme.MembrePredication, id: programme.IdMembrePredication, pp: programme.PPPredication },
          { role: '2ème Prédication', name: programme.Membre2Predication, id: programme.IdMembre2Predication, pp: programme.PP2Predication },
          { role: '3ème Prédication', name: programme.Membre3Predication, id: programme.IdMembre3Predication, pp: programme.PP3Predication },
        ]
      },
      {
        title: 'Intercession',
        icon: 'hand-left',
        color: '#e67e22',
        items: [
          { role: 'Intercession', name: programme.MembreIntersession, id: programme.IdMembreIntersession, pp: programme.PPIntersession },
          { role: '2ème Session', name: programme.Membre2Intersession, id: programme.IdMembre2Intersession, pp: programme.PP2Intersession },
          { role: '3ème Session', name: programme.Membre3Intersession, id: programme.IdMembre3Intersession, pp: programme.PP3Intersession },
        ]
      },
      {
        title: 'Offrandes & Dîmes',
        icon: 'gift',
        color: '#e74c3c',
        items: [
          { role: 'Offrande', name: programme.MembreOffrande, id: programme.IdMembreOffrande, pp: programme.PPOffrande },
          { role: "Prière d'offrande", name: programme.MembrePriereOffrande, id: programme.IdMembrePriereOffrande, pp: programme.PPPriereOffrande },
        ]
      },
      {
        title: 'Sainte-Cène',
        icon: 'wine',
        color: '#8e44ad',
        items: [
          { role: 'Sainte-Cène', name: programme.MembreSaintCene, id: programme.IdMembreSaintCene, pp: programme.PPSaintCene },
        ],
        conditional: true,
      },
      {
        title: 'Clôture',
        icon: 'flag',
        color: '#3498db',
        items: [
          { role: 'Clôture', name: programme.MembreCloture, id: programme.IdMembreCloture, pp: programme.PPCloture },
        ]
      },
    ];
  };

  // Composant Avatar
  const MemberAvatar = ({ pp, name, size = 56 }) => {
    if (pp) {
      return (
        <Image
          source={{ uri: `${API_URL}/PhotoProfil/${pp}` }}
          style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}
        />
      );
    }
    
    const initials = name
      ? name.split(' ').map(n => n.charAt(0)).join('').substring(0, 2).toUpperCase()
      : '?';
    
    return (
      <View style={[styles.avatarPlaceholder, { width: size, height: size, borderRadius: size / 2 }]}>
        <Text style={[styles.avatarInitials, { fontSize: size * 0.35 }]}>{initials}</Text>
      </View>
    );
  };

  // Composant carte membre
  const MemberCard = ({ item, color, delay }) => {
    if (!item.name) return null;

    return (
      <Animatable.View
        animation="fadeInUp"
        duration={600}
        delay={delay}
      >
        <TouchableOpacity
          style={styles.memberCard}
          onPress={() => handleMembrePress(item.id)}
          activeOpacity={0.7}
        >
          <View style={[styles.memberCardAccent, { backgroundColor: color }]} />
          <MemberAvatar pp={item.pp} name={item.name} />
          <View style={styles.memberInfo}>
            <Text style={styles.memberName} numberOfLines={1}>{item.name}</Text>
            <Text style={[styles.memberRole, { color }]}>{item.role}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#ccc" />
        </TouchableOpacity>
      </Animatable.View>
    );
  };

  // Composant section
  const SectionCard = ({ section, index }) => {
    const validItems = section.items.filter(item => item.name);
    
    if (validItems.length === 0) return null;
    if (section.conditional && validItems.length === 0) return null;

    return (
      <Animatable.View
        animation="fadeIn"
        duration={500}
        delay={index * 100}
        style={styles.sectionContainer}
      >
        <View style={styles.sectionHeader}>
          <View style={[styles.sectionIcon, { backgroundColor: `${section.color}15` }]}>
            <Ionicons name={section.icon} size={20} color={section.color} />
          </View>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          <View style={styles.sectionBadge}>
            <Text style={styles.sectionBadgeText}>{validItems.length}</Text>
          </View>
        </View>

        <View style={styles.sectionContent}>
          {validItems.map((item, idx) => (
            <MemberCard
              key={`${item.id}-${idx}`}
              item={item}
              color={section.color}
              delay={idx * 50}
            />
          ))}
        </View>
      </Animatable.View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4376ab" />
        <Text style={styles.loadingText}>Chargement du programme...</Text>
      </View>
    );
  }

  if (!programme) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={64} color="#e74c3c" />
        <Text style={styles.errorText}>Programme introuvable</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const sections = getSections();
  const totalIntervenants = sections.reduce(
    (acc, section) => acc + section.items.filter(item => item.name).length,
    0
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#4376ab" />
      
      {/* Header avec gradient */}
      <LinearGradient
        colors={['#4376ab', '#357abd']}
        style={styles.header}
      >
        {/* Navigation */}
        <View style={styles.headerNav}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          
          <View style={styles.headerActions}>
            {user && user.Droit > 1 && (
              <TouchableOpacity
                style={styles.headerButton}
                onPress={handleEditProgramme}
              >
                <Ionicons name="create-outline" size={24} color="#fff" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Info programme */}
        <Animatable.View animation="fadeInDown" duration={600} style={styles.headerContent}>
          <View style={styles.typeChip}>
            <Ionicons name="calendar" size={14} color="#4376ab" />
            <Text style={styles.typeChipText}>{programme.NomType || 'Programme'}</Text>
          </View>
          
          <Text style={styles.headerDate}>{formatDate(programme.DateProgramme)}</Text>
          
          <View style={styles.timeContainer}>
            <View style={styles.timeChip}>
              <Ionicons name="time-outline" size={16} color="#fff" />
              <Text style={styles.timeText}>
                {formatTime(programme.Debut)} - {formatTime(programme.Fin)}
              </Text>
            </View>
          </View>
        </Animatable.View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{totalIntervenants}</Text>
            <Text style={styles.statLabel}>Intervenants</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{sections.filter(s => s.items.some(i => i.name)).length}</Text>
            <Text style={styles.statLabel}>Sections</Text>
          </View>
        </View>

        {/* Bouton Rejoindre en ligne */}
        {programme.LienConnexion && programme.LienConnexion.trim() !== '' && (
          <Animatable.View animation="fadeInUp" duration={500} delay={200} style={styles.joinButtonWrapper}>
            <TouchableOpacity
              style={styles.joinButton}
              onPress={handleJoinOnline}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={['#e67e22', '#d35400']}
                style={styles.joinButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Ionicons name="videocam" size={20} color="#fff" />
                <Text style={styles.joinButtonText}>Assister au culte</Text>
                <Ionicons name="open-outline" size={16} color="rgba(255,255,255,0.8)" />
              </LinearGradient>
            </TouchableOpacity>
          </Animatable.View>
        )}
      </LinearGradient>

      {/* Contenu */}
      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
      >
        {/* Sections */}
        {sections.map((section, index) => (
          <SectionCard key={section.title} section={section} index={index} />
        ))}

        {/* Annonces */}
        {programme.AnnonceSpecial && (
          <Animatable.View
            animation="fadeInUp"
            duration={600}
            delay={300}
            style={styles.announcementCard}
          >
            <LinearGradient
              colors={['#fff9e6', '#fff3cc']}
              style={styles.announcementGradient}
            >
              <View style={styles.announcementHeader}>
                <View style={styles.announcementIcon}>
                  <Ionicons name="megaphone" size={20} color="#f39c12" />
                </View>
                <Text style={styles.announcementTitle}>Annonces</Text>
              </View>
              <Text style={styles.announcementText}>{programme.AnnonceSpecial}</Text>
            </LinearGradient>
          </Animatable.View>
        )}

        {/* Bouton modifier (alternative) */}
        {user && user.Droit > 1 && (
          <Animatable.View animation="fadeInUp" delay={400}>
            <TouchableOpacity
              style={styles.editButtonLarge}
              onPress={handleEditProgramme}
            >
              <LinearGradient
                colors={['#4376ab', '#357abd']}
                style={styles.editButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Ionicons name="create" size={20} color="#fff" />
                <Text style={styles.editButtonLargeText}>Modifier le programme</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animatable.View>
        )}

        {/* Espace en bas */}
        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f2f2',
    marginTop: StatusBar.currentHeight || 0,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f2f2f2',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f2f2f2',
    padding: 20,
  },
  errorText: {
    marginTop: 16,
    fontSize: 18,
    color: '#333',
    fontWeight: '600',
  },
  backButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#4376ab',
    borderRadius: 8,
  },
  backButtonText: {
    color: '#fff',
    fontWeight: '600',
  },

  // Header
  header: {
    paddingTop: 10,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerContent: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
    marginBottom: 12,
  },
  typeChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4376ab',
  },
  headerDate: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  timeText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '500',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    paddingHorizontal: 40,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginHorizontal: 20,
  },

  // Bouton Rejoindre en ligne
  joinButtonWrapper: {
    paddingHorizontal: 20,
    marginTop: 18,
  },
  joinButton: {
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#e67e22',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  joinButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    gap: 10,
  },
  joinButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
    flex: 1,
    textAlign: 'center',
  },

  // Content
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },

  // Sections
  sectionContainer: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  sectionTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  sectionBadge: {
    backgroundColor: '#e9ecef',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  sectionBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  sectionContent: {
    gap: 8,
  },

  // Member Card
  memberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
  },
  memberCardAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
  },
  avatar: {
    marginLeft: 4,
  },
  avatarPlaceholder: {
    backgroundColor: '#4376ab',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
  avatarInitials: {
    color: '#fff',
    fontWeight: '700',
  },
  memberInfo: {
    flex: 1,
    marginLeft: 12,
  },
  memberName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  memberRole: {
    fontSize: 13,
    marginTop: 2,
  },

  // Announcement
  announcementCard: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
  },
  announcementGradient: {
    padding: 16,
  },
  announcementHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  announcementIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  announcementTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  announcementText: {
    fontSize: 14,
    color: '#555',
    lineHeight: 22,
  },

  // Edit Button
  editButtonLarge: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 8,
  },
  editButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
  },
  editButtonLargeText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
});

export default ProgrammeScreen;