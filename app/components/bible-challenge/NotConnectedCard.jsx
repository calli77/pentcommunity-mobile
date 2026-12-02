import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { COLORS } from './config';

const NotConnectedCard = ({ t }) => {
  return (
    <Animatable.View animation="fadeInUp" delay={500} style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.emoji}>👤</Text>
        <Text style={styles.text}>{t.notConnected}</Text>
        <Text style={styles.subtext}>{t.connectToParticipate}</Text>
      </View>
    </Animatable.View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginTop: 20,
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    borderRadius: 16,
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    padding: 20,
    alignItems: 'center',
  },
  emoji: {
    fontSize: 40,
    marginBottom: 8,
  },
  text: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '600',
  },
  subtext: {
    color: COLORS.whiteLighter,
    fontSize: 13,
    marginTop: 4,
    textAlign: 'center',
  },
});

export default NotConnectedCard;
