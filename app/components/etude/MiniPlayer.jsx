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
import { COLORS, getDefaultImage } from './config';

const MiniPlayer = ({ 
  currentEtude, 
  isPlaying, 
  position,
  duration,
  onPlayPause, 
  onPress,
  onClose 
}) => {
  if (!currentEtude) return null;

  const imageUri = currentEtude.Image 
    ? `${API_URL}/ImageEtudes/${currentEtude.Image}` 
    : getDefaultImage();

  const progress = duration > 0 ? (position / duration) * 100 : 0;

  return (
    <Animatable.View 
      animation="slideInUp" 
      duration={300}
      style={styles.container}
    >
      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={[styles.progressBar, { width: `${progress}%` }]} />
      </View>

      <TouchableOpacity 
        style={styles.content}
        onPress={onPress}
        activeOpacity={0.95}
      >
        {/* Image */}
        <Image
          source={{ uri: imageUri }}
          style={styles.image}
        />

        {/* Info */}
        <View style={styles.info}>
          <Text style={styles.theme} numberOfLines={1}>{currentEtude.Theme}</Text>
          <Text style={styles.meta} numberOfLines={1}>
            {currentEtude.NomEglise || currentEtude.NomMinistere || 'Prédication'}
          </Text>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity
            style={styles.playButton}
            onPress={onPlayPause}
          >
            <Ionicons 
              name={isPlaying ? "pause" : "play"} 
              size={24} 
              color="#fff" 
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.closeButton}
            onPress={onClose}
          >
            <Ionicons name="close" size={20} color={COLORS.textMuted} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animatable.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 10,
    overflow: 'hidden',
  },
  progressContainer: {
    height: 3,
    backgroundColor: '#e0e0e0',
  },
  progressBar: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    paddingBottom: 16,
  },
  image: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#e0e0e0',
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  theme: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  meta: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  playButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default MiniPlayer;