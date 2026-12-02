import { API_URL } from '../../config/api';
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ScrollView,
  Animated,
  Image,
  Dimensions,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from './config';

const { width } = Dimensions.get('window');

// Composant barre audio animée
const AudioBar = ({ delay, height }) => {
  const animatedHeight = useRef(new Animated.Value(height)).current;

  useEffect(() => {
    const animate = () => {
      Animated.sequence([
        Animated.timing(animatedHeight, {
          toValue: Math.random() * 25 + 5,
          duration: 300 + Math.random() * 200,
          useNativeDriver: false,
        }),
        Animated.timing(animatedHeight, {
          toValue: Math.random() * 25 + 5,
          duration: 300 + Math.random() * 200,
          useNativeDriver: false,
        }),
      ]).start(() => animate());
    };

    const timeout = setTimeout(animate, delay);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <Animated.View
      style={[
        styles.audioBar,
        { height: animatedHeight }
      ]}
    />
  );
};

// Visualiseur audio décoratif
const AudioVisualizer = () => (
  <View style={styles.visualizerContainer}>
    {[...Array(12)].map((_, i) => (
      <AudioBar 
        key={i} 
        delay={i * 50} 
        height={Math.random() * 20 + 5}
      />
    ))}
  </View>
);

// Chip de catégorie
const CategoryChip = ({ label, icon, isActive, onPress }) => (
  <TouchableOpacity
    style={[styles.categoryChip, isActive && styles.categoryChipActive]}
    onPress={onPress}
    activeOpacity={0.8}
  >
    <Ionicons 
      name={icon} 
      size={16} 
      color={isActive ? '#fff' : COLORS.primary} 
    />
    <Text style={[styles.categoryChipText, isActive && styles.categoryChipTextActive]}>
      {label}
    </Text>
  </TouchableOpacity>
);

// Carte Featured
const FeaturedCard = ({ item, onPress }) => {
  if (!item) return null;
  
  return (
    <TouchableOpacity 
      style={styles.featuredCard}
      onPress={() => onPress(item)}
      activeOpacity={0.9}
    >
      <Image
        source={{ 
          uri: item.Image 
            ? `${API_URL}/ImageEtudes/${item.Image}`
            : `${API_URL}/ImageEtudes/predication_default.jpg`
        }}
        style={styles.featuredImage}
      />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.9)']}
        style={styles.featuredOverlay}
      />
      <View style={styles.featuredBadge}>
        <Ionicons name="star" size={10} color="#FFD700" />
        <Text style={styles.featuredBadgeText}>À la une</Text>
      </View>
      <View style={styles.featuredContent}>
        <Text style={styles.featuredTheme} numberOfLines={2}>{item.Theme}</Text>
        <View style={styles.featuredMeta}>
          <Ionicons name="play-circle" size={14} color="#fff" />
          <Text style={styles.featuredMetaText}>Écouter maintenant</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const Header = ({ 
  etudes = [],
  etudesCount,
  totalDuration,
  eglisesCount,
  searchQuery,
  setSearchQuery,
  activeCategory,
  setActiveCategory,
  sortOrder,
  onSortPress,
  onEtudePress,
  navigation 
}) => {

  // Formater la durée totale (en secondes -> heures et minutes)
  const formatTotalDuration = (seconds) => {
    if (!seconds || seconds === 0) return '0h';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return minutes > 0 ? `${hours}h${minutes}` : `${hours}h`;
    }
    return `${minutes}min`;
  };

  // Prendre la première étude comme featured
  const featuredEtude = etudes.length > 0 ? etudes[etudes.length - 1] : null;

  return (
    <View style={styles.container}>
      {/* Background avec motif */}
      <View style={styles.backgroundPattern}>
        <View style={styles.circle1} />
        <View style={styles.circle2} />
        <View style={styles.circle3} />
      </View>

      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={22} color={COLORS.text} />
        </TouchableOpacity>

        <View style={styles.titleContainer}>
          <AudioVisualizer />
          <Text style={styles.title}>Prédications</Text>
        </View>

        {/* <TouchableOpacity style={styles.menuButton}>
          <Ionicons name="options-outline" size={22} color={COLORS.text} />
        </TouchableOpacity> */}
      </View>

      {/* Stats Cards */}
      <Animatable.View animation="fadeInUp" delay={100} style={styles.statsCards}>
        <View style={styles.statCard}>
          <LinearGradient
            colors={['#667eea', '#764ba2']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.statCardGradient}
          >
            <Ionicons name="headset" size={24} color="#fff" />
            <Text style={styles.statNumber}>{etudesCount}</Text>
            <Text style={styles.statLabel}>Prédications</Text>
          </LinearGradient>
        </View>

        <View style={styles.statCard}>
          <LinearGradient
            colors={['#f093fb', '#f5576c']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.statCardGradient}
          >
            <Ionicons name="time" size={24} color="#fff" />
            <Text style={styles.statNumber}>{formatTotalDuration(totalDuration)}</Text>
            <Text style={styles.statLabel}>De contenu</Text>
          </LinearGradient>
        </View>

        <View style={styles.statCard}>
          <LinearGradient
            colors={['#4facfe', '#00f2fe']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.statCardGradient}
          >
            <Ionicons name="home" size={24} color="#fff" />
            <Text style={styles.statNumber}>{eglisesCount}</Text>
            <Text style={styles.statLabel}>Assemblées</Text>
          </LinearGradient>
        </View>
      </Animatable.View>

      {/* Barre de recherche moderne */}
      <Animatable.View animation="fadeInUp" delay={200} style={styles.searchSection}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher un thème..."
            placeholderTextColor={COLORS.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <View style={styles.clearButton}>
                <Ionicons name="close" size={16} color="#fff" />
              </View>
            </TouchableOpacity>
          )}
        </View>
      </Animatable.View>

      {/* Featured Card */}
      {featuredEtude && (
        <Animatable.View animation="fadeInUp" delay={400} style={styles.featuredSection}>
          <FeaturedCard item={featuredEtude} onPress={onEtudePress} />
        </Animatable.View>
      )}

      {/* Section title */}
      <Animatable.View animation="fadeInUp" delay={500} style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Toutes les prédications</Text>
        {/* <TouchableOpacity style={styles.sortButton} onPress={onSortPress}>
          <Ionicons 
            name={sortOrder === 'desc' ? 'arrow-down' : 'arrow-up'} 
            size={18} 
            color={COLORS.primary} 
          />
          <Text style={styles.sortButtonText}>
            {sortOrder === 'desc' ? 'Récent' : 'Ancien'}
          </Text>
        </TouchableOpacity> */}
      </Animatable.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.background,
    paddingBottom: 8,
  },
  backgroundPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 200,
    overflow: 'hidden',
  },
  circle1: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(74, 144, 226, 0.08)',
    top: -100,
    right: -50,
  },
  circle2: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(102, 126, 234, 0.06)',
    top: 50,
    left: -75,
  },
  circle3: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(240, 147, 251, 0.05)',
    top: 20,
    right: 100,
  },

  // Top Bar
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.text,
  },
  menuButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },

  // Audio Visualizer
  visualizerContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 30,
    gap: 2,
  },
  audioBar: {
    width: 3,
    backgroundColor: COLORS.primary,
    borderRadius: 2,
  },

  // Stats Cards
  statsCards: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  statCardGradient: {
    padding: 14,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '800',
    color: '#fff',
    marginTop: 6,
  },
  statLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 2,
    fontWeight: '500',
  },

  // Search
  searchSection: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.04)',
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
  },
  clearButton: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Featured
  featuredSection: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  featuredCard: {
    height: 180,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  featuredImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#ddd',
  },
  featuredOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '70%',
  },
  featuredBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 4,
  },
  featuredBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  featuredContent: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
  },
  featuredTheme: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  featuredMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  featuredMetaText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    fontWeight: '500',
  },

  // Section Header
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: `${COLORS.primary}15`,
    borderRadius: 20,
  },
  sortButtonText: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: '600',
  },
});

export default Header;