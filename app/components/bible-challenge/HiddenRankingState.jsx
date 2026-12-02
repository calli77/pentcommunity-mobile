import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, GRADIENTS } from './config';

const HiddenRankingState = ({ t }) => {
  return (
    <View style={styles.container}>
      {/* Icône animée */}
      <Animatable.View 
        animation="pulse" 
        iterationCount="infinite" 
        duration={2000}
        style={styles.iconContainer}
      >
        <LinearGradient
          colors={GRADIENTS.logo}
          style={styles.iconGradient}
        >
          <FontAwesome5 name="eye-slash" size={40} color={COLORS.white} />
        </LinearGradient>
      </Animatable.View>

      {/* Titre */}
      <Animatable.Text 
        animation="fadeInUp" 
        delay={200}
        style={styles.title}
      >
        {t.hiddenRankingTitle}
      </Animatable.Text>

      {/* Message principal */}
      <Animatable.Text 
        animation="fadeInUp" 
        delay={400}
        style={styles.message}
      >
        {t.hiddenRankingMessage}
      </Animatable.Text>

      {/* Sous-titre */}
      <Animatable.Text 
        animation="fadeInUp" 
        delay={600}
        style={styles.subtitle}
      >
        {t.hiddenRankingSubtitle}
      </Animatable.Text>

      {/* Decoration - trophées mystère */}
      <Animatable.View 
        animation="fadeInUp" 
        delay={800}
        style={styles.trophiesContainer}
      >
        <View style={styles.trophyBox}>
          <Text style={styles.trophyQuestion}>?</Text>
          <FontAwesome5 name="trophy" size={24} color={COLORS.gold} />
        </View>
        <View style={styles.trophyBox}>
          <Text style={styles.trophyQuestion}>?</Text>
          <FontAwesome5 name="trophy" size={24} color={COLORS.silver} />
        </View>
        <View style={styles.trophyBox}>
          <Text style={styles.trophyQuestion}>?</Text>
          <FontAwesome5 name="trophy" size={24} color={COLORS.bronze} />
        </View>
      </Animatable.View>

      {/* Badge "Stay tuned" */}
      <Animatable.View 
        animation="bounceIn" 
        delay={1000}
        style={styles.stayTunedBadge}
      >
        <Ionicons name="notifications" size={16} color={COLORS.pink} />
        <Text style={styles.stayTunedText}>{t.stayTuned}</Text>
      </Animatable.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  iconContainer: {
    marginBottom: 24,
  },
  iconGradient: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.gold,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.white,
    textAlign: 'center',
    marginBottom: 12,
  },
  message: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gold,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.whiteMuted,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  trophiesContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 32,
  },
  trophyBox: {
    width: 60,
    height: 70,
    backgroundColor: COLORS.cardBg,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    position: 'relative',
  },
  trophyQuestion: {
    position: 'absolute',
    top: 8,
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.whiteFaint,
  },
  stayTunedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(248,87,166,0.15)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(248,87,166,0.3)',
    gap: 8,
  },
  stayTunedText: {
    color: COLORS.pink,
    fontSize: 14,
    fontWeight: '700',
  },
});

export default HiddenRankingState;
