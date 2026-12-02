import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Audio } from 'expo-av';

const AudioContext = createContext();

export const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error('useAudio must be used within an AudioProvider');
  }
  return context;
};

export const AudioProvider = ({ children }) => {
  const [currentEtude, setCurrentEtude] = useState(null);
  const [playlist, setPlaylist] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  
  const soundRef = useRef(null);

  // Setup audio mode au montage
  useEffect(() => {
    setupAudio();
    return () => {
      if (soundRef.current) {
        soundRef.current.unloadAsync();
      }
    };
  }, []);

  const setupAudio = async () => {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });
    } catch (error) {
      console.error('Error setting up audio:', error);
    }
  };

  const onPlaybackStatusUpdate = (status) => {
    if (status.isLoaded) {
      setPosition(status.positionMillis);
      setDuration(status.durationMillis || 0);
      setIsPlaying(status.isPlaying);
      
      if (status.isBuffering) {
        setIsLoading(true);
      } else {
        setIsLoading(false);
      }
      
      // Auto next quand la piste se termine
      if (status.didJustFinish && !status.isLooping) {
        handleAutoNext();
      }
    }
  };

  const handleAutoNext = async () => {
    if (playlist.length === 0) return;
    const newIndex = currentIndex < playlist.length - 1 ? currentIndex + 1 : 0;
    await loadAndPlayIndex(newIndex);
  };

  // Charger et jouer un audio
  const playEtude = async (etude, etudePlaylist = [], index = 0) => {
    try {
      // Si c'est la même étude et que le son existe, toggle play/pause
      if (currentEtude?.IdÉtude === etude.IdÉtude && soundRef.current) {
        await togglePlayPause();
        return;
      }

      setIsLoading(true);

      // Arrêter et décharger l'audio précédent
      if (soundRef.current) {
        try {
          await soundRef.current.stopAsync();
          await soundRef.current.unloadAsync();
        } catch (e) {
          console.log('Error unloading previous sound:', e);
        }
        soundRef.current = null;
      }

      // Mettre à jour l'état AVANT de charger
      setCurrentEtude(etude);
      setPlaylist(etudePlaylist);
      setCurrentIndex(index);
      setPosition(0);
      setDuration(0);
      setIsPlaying(false);

      // Charger le nouvel audio
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: etude.Lien },
        { 
          shouldPlay: true, 
          rate: playbackSpeed, 
          shouldCorrectPitch: true,
          progressUpdateIntervalMillis: 500,
        },
        onPlaybackStatusUpdate
      );

      soundRef.current = newSound;
      setIsLoading(false);
      
    } catch (error) {
      console.error('Error loading audio:', error);
      setIsLoading(false);
    }
  };

  // Play / Pause
  const togglePlayPause = async () => {
    if (!soundRef.current) return;

    try {
      const status = await soundRef.current.getStatusAsync();
      if (status.isLoaded) {
        if (status.isPlaying) {
          await soundRef.current.pauseAsync();
        } else {
          await soundRef.current.playAsync();
        }
      }
    } catch (error) {
      console.error('Error toggling play/pause:', error);
    }
  };

  // Seek
  const seekTo = async (positionMillis) => {
    if (!soundRef.current) return;

    try {
      await soundRef.current.setPositionAsync(positionMillis);
    } catch (error) {
      console.error('Error seeking:', error);
    }
  };

  // Reculer de 15 secondes
  const rewind = async () => {
    const newPosition = Math.max(0, position - 15000);
    await seekTo(newPosition);
  };

  // Avancer de 15 secondes
  const forward = async () => {
    const newPosition = Math.min(duration, position + 15000);
    await seekTo(newPosition);
  };

  // Piste précédente
  const playPrevious = async () => {
    if (playlist.length === 0) return;

    // Si plus de 3 secondes, restart la piste actuelle
    if (position > 3000) {
      await seekTo(0);
      return;
    }

    const newIndex = currentIndex > 0 ? currentIndex - 1 : playlist.length - 1;
    await loadAndPlayIndex(newIndex);
  };

  // Piste suivante
  const playNext = async () => {
    if (playlist.length === 0) return;

    const newIndex = currentIndex < playlist.length - 1 ? currentIndex + 1 : 0;
    await loadAndPlayIndex(newIndex);
  };

  // Charger et jouer par index
  const loadAndPlayIndex = async (index) => {
    if (index < 0 || index >= playlist.length) return;
    
    const etude = playlist[index];
    
    try {
      setIsLoading(true);

      // Arrêter et décharger l'audio précédent
      if (soundRef.current) {
        try {
          await soundRef.current.stopAsync();
          await soundRef.current.unloadAsync();
        } catch (e) {
          console.log('Error unloading:', e);
        }
        soundRef.current = null;
      }

      setCurrentEtude(etude);
      setCurrentIndex(index);
      setPosition(0);
      setDuration(0);
      setIsPlaying(false);

      // Charger le nouvel audio
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: etude.Lien },
        { 
          shouldPlay: true, 
          rate: playbackSpeed, 
          shouldCorrectPitch: true,
          progressUpdateIntervalMillis: 500,
        },
        onPlaybackStatusUpdate
      );

      soundRef.current = newSound;
      setIsLoading(false);
      
    } catch (error) {
      console.error('Error loading audio:', error);
      setIsLoading(false);
    }
  };

  // Changer la vitesse
  const changeSpeed = async () => {
    const speeds = [0.75, 1.0, 1.25, 1.5, 2.0];
    const currentSpeedIndex = speeds.indexOf(playbackSpeed);
    const nextIndex = (currentSpeedIndex + 1) % speeds.length;
    const newSpeed = speeds[nextIndex];

    setPlaybackSpeed(newSpeed);

    if (soundRef.current) {
      try {
        await soundRef.current.setRateAsync(newSpeed, true);
      } catch (error) {
        console.error('Error changing speed:', error);
      }
    }
  };

  // Arrêter et fermer le player
  const stopAndClose = async () => {
    try {
      if (soundRef.current) {
        await soundRef.current.stopAsync();
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }
      setCurrentEtude(null);
      setPlaylist([]);
      setCurrentIndex(0);
      setIsPlaying(false);
      setPosition(0);
      setDuration(0);
    } catch (error) {
      console.error('Error stopping audio:', error);
    }
  };

  const value = {
    // State
    currentEtude,
    playlist,
    currentIndex,
    isPlaying,
    isLoading,
    position,
    duration,
    playbackSpeed,
    
    // Actions
    playEtude,
    togglePlayPause,
    seekTo,
    rewind,
    forward,
    playPrevious,
    playNext,
    changeSpeed,
    stopAndClose,
  };

  return (
    <AudioContext.Provider value={value}>
      {children}
    </AudioContext.Provider>
  );
};

export default AudioContext;
