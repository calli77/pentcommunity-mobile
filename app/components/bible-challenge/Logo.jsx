import React from 'react';
import { View, StyleSheet } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GRADIENTS, ANIMATIONS, COLORS } from './config';

const Logo = () => {
  return (
    <View style={styles.logoContainer}>
      <Animatable.View
        animation={ANIMATIONS.pulseGlow}
        iterationCount="infinite"
        duration={2500}
        style={styles.logoGlow}
      >
        <LinearGradient
          colors={GRADIENTS.logo}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.logoCircle}
        >
          <FontAwesome5 name="bible" size={44} color={COLORS.white} />
        </LinearGradient>
      </Animatable.View>
    </View>
  );
};

const styles = StyleSheet.create({
  logoContainer: {
    alignItems: 'center',
    marginTop: 8,
  },
  logoGlow: {
    padding: 8,
  },
  logoCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 15,
  },
});

export default Logo;
