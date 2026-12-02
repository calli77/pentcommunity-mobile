import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, GRADIENTS } from './config';

const PlayButton = ({ user, canPlay, onPress, t }) => {
  const isDisabled = !user || !canPlay;
  
  const getButtonContent = () => {
    if (!user) {
      return {
        icon: 'log-in-outline',
        text: t.connectToPlay,
      };
    }
    if (!canPlay) {
      return {
        icon: 'checkmark-circle',
        text: t.alreadyPlayed,
      };
    }
    return {
      icon: 'flash',
      text: t.startChallenge,
    };
  };

  const content = getButtonContent();

  return (
    <Animatable.View animation="bounceIn" delay={900} style={styles.container}>
      <TouchableOpacity
        style={styles.button}
        onPress={onPress}
        activeOpacity={0.9}
        disabled={isDisabled}
      >
        <LinearGradient
          colors={isDisabled ? GRADIENTS.disabledButton : GRADIENTS.playButton}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradient}
        >
          <Ionicons name={content.icon} size={26} color={COLORS.white} />
          <Text style={styles.text}>{content.text}</Text>
        </LinearGradient>
      </TouchableOpacity>

      {canPlay && user && (
        <Animatable.Text 
          animation="fadeIn" 
          delay={1100}
          style={styles.hint}
        >
          {t.questionsInfo}
        </Animatable.Text>
      )}
    </Animatable.View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginTop: 24,
    paddingHorizontal: 24,
  },
  button: {
    width: '100%',
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: COLORS.pink,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  gradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 24,
  },
  text: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 10,
    letterSpacing: 1,
  },
  hint: {
    color: COLORS.whiteFaint,
    fontSize: 12,
    marginTop: 12,
  },
});

export default PlayButton;
