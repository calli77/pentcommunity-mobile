import { API_URL } from '../config/api';
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  StatusBar,
  Dimensions,
  ActivityIndicator,
  Platform,
  Share,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Slider from '@react-native-community/slider';

// Context
import { useAudio } from '../context/AudioContext';

// Config
import { COLORS, GRADIENTS, formatDuration, formatDate, getDefaultImage } from '../components/etude/config';

const { width } = Dimensions.get('window');
const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 50 : StatusBar.currentHeight || 24;

const PlayerScreen = ({ navigation }) => {
  const {
    currentEtude,
    playlist,
    currentIndex,
    isPlaying,
    isLoading,
    position,
    duration,
    playbackSpeed,
    togglePlayPause,
    seekTo,
    rewind,
    forward,
    playPrevious,
    playNext,
    changeSpeed,
  } = useAudio();

  const [showDescription, setShowDescription] = useState(false);

  // Fonction de partage
  const handleShare = async () => {
    if (!currentEtude) return;

    const eglise = currentEtude.NomEglise || 'mon église';
    const theme = currentEtude.Theme || 'une prédication';
    
    const message = `🎧 J'écoute "${theme}" de ${eglise} sur PentCommunity !\n\n` +
      `Rejoins la communauté et découvre des prédications inspirantes.\n\n` +
      `📲 Télécharge l'app PentCommunity :\n` +
      `Android : https://play.google.com/store/apps/details?id=com.calli77.pentleader\n` +
      `iOS : https://apps.apple.com/fr/app/pentleader/id6495226084`;

    try {
      await Share.share({
        message: message,
        title: `${theme} - PentCommunity`,
      });
    } catch (error) {
      console.error('Erreur lors du partage:', error);
    }
  };

  // Si pas d'étude en cours, retourner à l'écran précédent
  if (!currentEtude) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" translucent />
        <LinearGradient colors={GRADIENTS.player} style={styles.gradient}>
          <View style={styles.emptyContainer}>
            <Ionicons name="musical-notes-outline" size={64} color="rgba(255,255,255,0.3)" />
            <Text style={styles.emptyText}>Aucune prédication en lecture</Text>
            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.backBtnText}>Retour</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </View>
    );
  }

  const imageUri = currentEtude?.Image 
    ? `${API_URL}/ImageEtudes/${currentEtude.Image}` 
    : getDefaultImage();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      <LinearGradient
        colors={GRADIENTS.player}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-down" size={28} color="#fff" />
          </TouchableOpacity>
          
          <Text style={styles.headerTitle}>En lecture</Text>
          
          <TouchableOpacity style={styles.headerButton} onPress={handleShare}>
            <Ionicons name="share-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Album Art */}
          <Animatable.View 
            animation="fadeIn" 
            duration={800}
            style={styles.artworkContainer}
          >
            <Image
              source={{ uri: imageUri }}
              style={styles.artwork}
            />
            {isLoading && (
              <View style={styles.bufferingOverlay}>
                <ActivityIndicator size="large" color="#fff" />
                <Text style={styles.bufferingText}>Chargement...</Text>
              </View>
            )}
          </Animatable.View>

          {/* Track Info */}
          <Animatable.View 
            animation="fadeInUp" 
            delay={200}
            style={styles.trackInfo}
          >
            <Text style={styles.trackTitle} numberOfLines={2}>
              {currentEtude?.Theme || 'Prédication'}
            </Text>
            
            <View style={styles.trackMeta}>
              {currentEtude?.NomEglise && (
                <Text style={styles.trackArtist}>{currentEtude.NomEglise}</Text>
              )}
              {currentEtude?.NomMinistere && (
                <Text style={styles.trackMinistere}>{currentEtude.NomMinistere}</Text>
              )}
              <Text style={styles.trackDate}>{formatDate(currentEtude?.DateÉtude)}</Text>
            </View>
          </Animatable.View>

          {/* Description Toggle */}
          {currentEtude?.Description && (
            <TouchableOpacity
              style={styles.descriptionToggle}
              onPress={() => setShowDescription(!showDescription)}
            >
              <Text style={styles.descriptionToggleText}>
                {showDescription ? 'Masquer la description' : 'Voir la description'}
              </Text>
              <Ionicons 
                name={showDescription ? "chevron-up" : "chevron-down"} 
                size={18} 
                color={COLORS.primary} 
              />
            </TouchableOpacity>
          )}

          {showDescription && currentEtude?.Description && (
            <Animatable.View animation="fadeIn" style={styles.descriptionContainer}>
              <Text style={styles.descriptionText}>{currentEtude.Description}</Text>
            </Animatable.View>
          )}

          {/* Progress Bar */}
          <Animatable.View 
            animation="fadeInUp" 
            delay={300}
            style={styles.progressContainer}
          >
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={duration || 1}
              value={position}
              onSlidingComplete={seekTo}
              minimumTrackTintColor={COLORS.primary}
              maximumTrackTintColor="rgba(255,255,255,0.3)"
              thumbTintColor={COLORS.primary}
              disabled={isLoading}
            />
            <View style={styles.timeContainer}>
              <Text style={styles.timeText}>{formatDuration(position)}</Text>
              <Text style={styles.timeText}>{formatDuration(duration)}</Text>
            </View>
          </Animatable.View>

          {/* Controls */}
          <Animatable.View 
            animation="fadeInUp" 
            delay={400}
            style={styles.controlsContainer}
          >
            {/* Speed Button */}
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={changeSpeed}
            >
              <Text style={styles.speedText}>{playbackSpeed}x</Text>
            </TouchableOpacity>

            {/* Main Controls */}
            <View style={styles.mainControls}>
              {/* Previous */}
              <TouchableOpacity
                style={styles.controlButton}
                onPress={playPrevious}
                disabled={isLoading}
              >
                <Ionicons name="play-skip-back" size={28} color="#fff" />
              </TouchableOpacity>

              {/* Rewind 15s */}
              <TouchableOpacity
                style={styles.controlButton}
                onPress={rewind}
                disabled={isLoading}
              >
                <Ionicons name="play-back" size={24} color="#fff" />
                <Text style={styles.seekText}>15</Text>
              </TouchableOpacity>

              {/* Play/Pause */}
              <TouchableOpacity
                style={styles.playButton}
                onPress={togglePlayPause}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator size="large" color="#fff" />
                ) : (
                  <Ionicons 
                    name={isPlaying ? "pause" : "play"} 
                    size={36} 
                    color="#fff" 
                  />
                )}
              </TouchableOpacity>

              {/* Forward 15s */}
              <TouchableOpacity
                style={styles.controlButton}
                onPress={forward}
                disabled={isLoading}
              >
                <Ionicons name="play-forward" size={24} color="#fff" />
                <Text style={styles.seekText}>15</Text>
              </TouchableOpacity>

              {/* Next */}
              <TouchableOpacity
                style={styles.controlButton}
                onPress={playNext}
                disabled={isLoading}
              >
                <Ionicons name="play-skip-forward" size={28} color="#fff" />
              </TouchableOpacity>
            </View>

            {/* Playlist Info */}
            {playlist.length > 1 && (
              <Text style={styles.playlistInfo}>
                {currentIndex + 1} / {playlist.length}
              </Text>
            )}
          </Animatable.View>
        </ScrollView>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  gradient: {
    flex: 1,
    paddingTop: STATUSBAR_HEIGHT,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyText: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 16,
    marginTop: 16,
    marginBottom: 24,
  },
  backBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: COLORS.primary,
    borderRadius: 25,
  },
  backBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    alignItems: 'center',
  },
  artworkContainer: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 30,
  },
  artwork: {
    width: width - 100,
    height: width - 100,
    borderRadius: 20,
    backgroundColor: '#333',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  bufferingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bufferingText: {
    color: '#fff',
    marginTop: 10,
    fontSize: 14,
  },
  trackInfo: {
    alignItems: 'center',
    marginBottom: 20,
    width: '100%',
  },
  trackTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 10,
    lineHeight: 28,
  },
  trackMeta: {
    alignItems: 'center',
  },
  trackArtist: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '500',
    marginBottom: 4,
  },
  trackMinistere: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '500',
    marginBottom: 4,
  },
  trackDate: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 4,
  },
  descriptionToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  descriptionToggleText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '500',
    marginRight: 6,
  },
  descriptionContainer: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    width: '100%',
  },
  descriptionText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 22,
  },
  progressContainer: {
    marginBottom: 30,
    width: '100%',
  },
  slider: {
    width: '100%',
    height: 40,
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -8,
    paddingHorizontal: 4,
  },
  timeText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
  },
  controlsContainer: {
    alignItems: 'center',
    width: '100%',
  },
  secondaryButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
    marginBottom: 24,
  },
  speedText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  mainControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  controlButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
  },
  seekText: {
    position: 'absolute',
    bottom: 6,
    fontSize: 9,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '700',
  },
  playButton: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  playlistInfo: {
    marginTop: 24,
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
  },
});

export default PlayerScreen;