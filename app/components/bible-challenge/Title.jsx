import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { COLORS } from './config';

const Title = ({ t }) => {
  return (
    <View style={styles.titleContainer}>
      <Animatable.Text animation="fadeInDown" delay={100} style={styles.title}>
        BIBLE
      </Animatable.Text>
      
      <Animatable.View animation="fadeIn" delay={300} style={styles.challengeContainer}>
        <View style={styles.challengeLine} />
        <Text style={styles.titleChallenge}>CHALLENGE</Text>
        <View style={styles.challengeLine} />
      </Animatable.View>
      
      <Animatable.Text animation="fadeIn" delay={400} style={styles.subtitle}>
        {t.subtitle}
      </Animatable.Text>
    </View>
  );
};

const styles = StyleSheet.create({
  titleContainer: {
    alignItems: 'center',
    marginTop: 12,
  },
  title: {
    fontSize: 52,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: 10,
    textShadowColor: 'rgba(248,87,166,0.6)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 15,
  },
  challengeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  challengeLine: {
    width: 30,
    height: 2,
    backgroundColor: COLORS.gold,
    marginHorizontal: 12,
  },
  titleChallenge: {
    fontSize: 28,
    fontWeight: '300',
    color: COLORS.gold,
    letterSpacing: 8,
  },
  subtitle: {
    color: COLORS.whiteLight,
    fontSize: 12,
    marginTop: 12,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
});

export default Title;
