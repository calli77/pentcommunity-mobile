import { API_URL } from '../../config/api';
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, formatDate, getDefaultImage, truncateText } from './config';

const EtudeCard = ({ item, index, onPress, isPlaying, currentEtudeId }) => {
  const isCurrentlyPlaying = isPlaying && currentEtudeId === item.IdÉtude;
  const imageUri = item.Image 
    ? `${API_URL}/ImageEtudes/${item.Image}` 
    : getDefaultImage();

  const formatTotalDuration = (seconds) => {
    if (!seconds || seconds === 0) return '0h';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return minutes > 0 ? `${hours}h${minutes}` : `${hours}h`;
    }
    return `${minutes}min`;
  };

  return (
    <Animatable.View
      animation="fadeInUp"
      duration={500}
      delay={index * 80}
      style={styles.cardContainer}
    >
      <TouchableOpacity
        style={[styles.card, isCurrentlyPlaying && styles.cardPlaying]}
        onPress={() => onPress(item)}
        activeOpacity={0.9}
      >
        {/* Image */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: imageUri }}
            style={styles.image}
          />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.7)']}
            style={styles.imageOverlay}
          />
          
          {/* Play Button Overlay */}
          <View style={styles.playButtonContainer}>
            <View style={[styles.playButton, isCurrentlyPlaying && styles.playButtonActive]}>
              <Ionicons 
                name={isCurrentlyPlaying ? "pause" : "play"} 
                size={24} 
                color="#fff" 
              />
            </View>
          </View>

          {/* Duration Badge */}
          {item.Duree && (
            <View style={styles.durationBadge}>
              <Ionicons name="time-outline" size={12} color="#fff" />
              <Text style={styles.durationText}>{formatTotalDuration(item.Duree)}</Text>
            </View>
          )}
        </View>

        {/* Content */}
        <View style={styles.content}>
          <Text style={styles.theme} numberOfLines={2}>{item.Theme}</Text>
          
          {item.Description && (
            <Text style={styles.description} numberOfLines={2}>
              {truncateText(item.Description, 80)}
            </Text>
          )}
          
          <View style={styles.metaContainer}>
            <View style={styles.metaRow}>
              <Ionicons name="calendar-outline" size={14} color={COLORS.textMuted} />
              <Text style={styles.metaText}>{formatDate(item.DateÉtude)}</Text>
            </View>
            
            {item.NomEglise && (
              <View style={styles.metaRow}>
                <Ionicons name="home-outline" size={14} color={COLORS.textMuted} />
                <Text style={styles.metaText} numberOfLines={1}>{item.NomEglise}</Text>
              </View>
            )}
          </View>

          {item.NomMinistere && (
            <View style={styles.ministereBadge}>
              <Text style={styles.ministereText}>{item.NomMinistere}</Text>
            </View>
          )}
        </View>

        {/* Playing Indicator */}
        {isCurrentlyPlaying && (
          <View style={styles.playingIndicator}>
            <Animatable.View 
              animation="pulse" 
              iterationCount="infinite" 
              style={styles.playingDot} 
            />
          </View>
        )}
      </TouchableOpacity>
    </Animatable.View>
  );
};

// Version compacte pour liste horizontale "Récents" ou "Populaires"
export const EtudeCardCompact = ({ item, index, onPress }) => {
  const imageUri = item.Image 
    ? `${API_URL}/PhotoProfil/${item.Image}` 
    : getDefaultImage();

  return (
    <Animatable.View
      animation="fadeInRight"
      duration={500}
      delay={index * 100}
    >
      <TouchableOpacity
        style={styles.compactCard}
        onPress={() => onPress(item)}
        activeOpacity={0.9}
      >
        <Image
          source={{ uri: imageUri }}
          style={styles.compactImage}
        />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.8)']}
          style={styles.compactOverlay}
        />
        <View style={styles.compactContent}>
          <Text style={styles.compactTheme} numberOfLines={2}>{item.Theme}</Text>
          <Text style={styles.compactDate}>{formatDate(item.DateÉtude)}</Text>
        </View>
        <View style={styles.compactPlayButton}>
          <Ionicons name="play" size={16} color="#fff" />
        </View>
      </TouchableOpacity>
    </Animatable.View>
  );
};

const styles = StyleSheet.create({
  // Card standard
  cardContainer: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  cardPlaying: {
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  imageContainer: {
    height: 160,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    backgroundColor: '#e0e0e0',
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
  },
  playButtonContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(74, 144, 226, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  playButtonActive: {
    backgroundColor: COLORS.success,
  },
  durationBadge: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  durationText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  content: {
    padding: 16,
  },
  theme: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
    lineHeight: 22,
  },
  description: {
    fontSize: 13,
    color: COLORS.textLight,
    marginBottom: 12,
    lineHeight: 18,
  },
  metaContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  ministereBadge: {
    alignSelf: 'flex-start',
    backgroundColor: `${COLORS.primary}15`,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  ministereText: {
    fontSize: 11,
    color: COLORS.primary,
    fontWeight: '600',
  },
  playingIndicator: {
    position: 'absolute',
    top: 12,
    left: 12,
  },
  playingDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.success,
  },

  // Card compacte
  compactCard: {
    width: 150,
    height: 180,
    borderRadius: 12,
    overflow: 'hidden',
    marginRight: 12,
    position: 'relative',
  },
  compactImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#e0e0e0',
  },
  compactOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
  },
  compactContent: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
  },
  compactTheme: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  compactDate: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.7)',
  },
  compactPlayButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(74, 144, 226, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default EtudeCard;