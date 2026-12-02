import { API_URL } from '../config/api';
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Dimensions,
  ImageBackground,
  Linking,
  Platform,
  ScrollView,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');
const CARD_MARGIN = 12;
const CARD_WIDTH = (width - 48 - CARD_MARGIN) / 2;
const CARD_HEIGHT = 180;

// Configuration des sections du menu
const MENU_SECTIONS = [
  {
    id: 'challenge',
    name: 'Bible Challenge',
    icon: 'trophy',
    screen: 'Challenge',
    gradient: ['rgba(102, 126, 234, 0.75)', 'rgba(118, 75, 162, 0.85)'],
    image: `${API_URL}/PentCommunityMenuImage/challenge.jpeg`,
    description: 'Defiez les autres membres de la communauté dans un challenge biblique passionnant',
  },
  {
    id: 'exhortation',
    name: 'Prédications',
    icon: 'headset',
    screen: 'Exhortation',
    gradient: ['rgba(240, 147, 251, 0.7)', 'rgba(245, 87, 108, 0.8)'],
    image: `${API_URL}/PentCommunityMenuImage/predication.jpeg`,
    description: 'Méditez la Parole à travers nos prédications',
  },
  {
    id: 'sunday_challenge',
    name: 'Sunday Quiz',
    icon: 'headset',
    screen: 'Sunday Challenge',
    gradient: ['rgba(240, 147, 251, 0.7)', 'rgba(245, 87, 108, 0.8)'],
    image: `${API_URL}/PentCommunityMenuImage/sunday_challenge.jpeg`,
    description: 'Approfondissez les prêches grâce aux quiz',
  },
  {
    id: 'map',
    name: 'Carte',
    icon: 'map',
    screen: 'Map',
    gradient: ['rgba(79, 172, 254, 0.7)', 'rgba(0, 242, 254, 0.8)'],
    image: `${API_URL}/PentCommunityMenuImage/map.JPG`, // a changer
    description: 'Trouvez une assemblée près de chez vous',
  },
  {
    id: 'guide',
    name: 'Guide Spirituel',
    icon: 'help-buoy',
    screen: 'Guide',
    gradient: ['rgba(67, 233, 123, 0.7)', 'rgba(56, 249, 215, 0.8)'],
    image: `${API_URL}/PentCommunityMenuImage/guide.jpg`,
    description: 'Réponses à vos questions de foi',
  },
  {
    id: 'profil',
    name: 'Mon Profil',
    icon: 'person',
    screen: 'Profil',
    gradient: ['rgba(250, 112, 154, 0.7)', 'rgba(254, 225, 64, 0.8)'],
    image: `${API_URL}/PentCommunityMenuImage/compte.jpg`,
    description: 'Gérer mon compte',
  },
  {
    id: 'contact',
    name: 'Faire un don',
    icon: 'chatbubbles',
    screen: 'Dons',
    gradient: ['rgba(161, 140, 209, 0.7)', 'rgba(251, 194, 235, 0.8)'],
    image: `${API_URL}/PentCommunityMenuImage/don.jpeg`,
    description: 'Soutenez le projet PentCommunity',
  },
];

// Composant carte de menu
const MenuCard = ({ item, index, onPress, isLarge = false }) => {
  return (
    <Animatable.View
      animation="fadeInUp"
      delay={100 + index * 100}
      duration={600}
      style={isLarge ? styles.cardLarge : styles.card}
    >
      <TouchableOpacity
        style={styles.cardTouchable}
        onPress={() => onPress(item)}
        activeOpacity={0.9}
      >
        <ImageBackground
          source={{ uri: item.image }}
          style={styles.cardBackground}
          imageStyle={styles.cardBackgroundImage}
          resizeMode="cover"
        >
          {/* Overlay léger en bas pour la lisibilité du texte */}
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.3)', 'rgba(0,0,0,0.7)']}
            locations={[0, 0.6, 1]}
            style={styles.cardOverlay}
          />
          
          {/* Badge icône en haut à gauche */}
          {/* <View style={[styles.iconBadge, { backgroundColor: item.gradient[0] }]}>
            <Ionicons name={item.icon} size={22} color="#fff" />
          </View>  */}

          {/* Contenu en bas */}
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.cardDescription}>{item.description}</Text>
          </View>
        </ImageBackground>
      </TouchableOpacity>
    </Animatable.View>
  );
};

const MenuScreen = ({ navigation }) => {
  
  const handlePress = (item) => {
    if (item.screen === 'Contact') {
      navigation.navigate('Guide');
    } else if (item.screen === 'Exhortation') {
      navigation.navigate('Exhortation');
    } else if (item.screen === 'Dons') {
      const url = `${API_URL}/dons/`;
      Linking.openURL(url);
    } else {
      navigation.navigate(item.screen);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f2f2f2" />
      
      {/* Header */}
      <Animatable.View animation="fadeIn" style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#1f2d3d" />
        </TouchableOpacity>
        
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Menu</Text>
          <Text style={styles.headerSubtitle}>Que souhaitez-vous faire ?</Text>
        </View>

        <View style={styles.placeholder} />
      </Animatable.View>

      {/* Grille de cartes scrollable */}
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.gridContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Première carte grande */}
        <MenuCard 
          item={MENU_SECTIONS[0]} 
          index={0} 
          onPress={handlePress}
          isLarge={true}
        />

        {/* Grille 2x2 */}
        <View style={styles.gridRow}>
          <MenuCard 
            item={MENU_SECTIONS[1]} 
            index={1} 
            onPress={handlePress}
          />
          <MenuCard 
            item={MENU_SECTIONS[2]} 
            index={2} 
            onPress={handlePress}
          />
        </View>

        <View style={styles.gridRow}>
          <MenuCard 
            item={MENU_SECTIONS[3]} 
            index={3} 
            onPress={handlePress}
          />
          <MenuCard 
            item={MENU_SECTIONS[4]} 
            index={4} 
            onPress={handlePress}
          />
        </View>

        <View style={styles.gridRow}>
          <MenuCard 
            item={MENU_SECTIONS[5]} 
            index={5} 
            onPress={handlePress}
          />
          <MenuCard 
            item={MENU_SECTIONS[6]} 
            index={6} 
            onPress={handlePress}
          />
        </View>

        {/* Dernière carte grande */}
        {/* <MenuCard 
          item={MENU_SECTIONS[5]} 
          index={5} 
          onPress={handlePress}
          isLarge={true}
        /> */}

        {/* Footer */}
        <Animatable.View animation="fadeIn" delay={700} style={styles.footer}>
          <Text style={styles.footerText}>PentCommunity</Text>
        </Animatable.View>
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
  
  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 10 : 20,
    paddingBottom: 16,
  },
  backButton: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  headerTitleContainer: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: '#1f2d3d',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7c93',
    marginTop: 2,
  },
  placeholder: {
    width: 46,
  },

  // ScrollView & Grid
  scrollView: {
    flex: 1,
  },
  gridContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: CARD_MARGIN,
  },

  // Cards
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  cardLarge: {
    width: '100%',
    height: 200,
    borderRadius: 24,
    overflow: 'hidden',
    marginBottom: CARD_MARGIN,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  cardTouchable: {
    flex: 1,
  },
  cardBackground: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  cardBackgroundImage: {
    borderRadius: 20,
  },
  cardOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 20,
  },

  // Icon Badge
  iconBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },

  // Content
  cardContent: {
    padding: 10,
    paddingTop: 0,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  cardDescription: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.9)',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },

  // Arrow
  arrowContainer: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Footer
  footer: {
    alignItems: 'center',
    paddingVertical: 20,
    marginTop: 10,
  },
  footerText: {
    fontSize: 12,
    color: '#a0aec0',
  },
});

export default MenuScreen;