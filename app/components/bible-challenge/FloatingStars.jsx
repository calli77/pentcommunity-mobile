import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { COLORS } from './config';

const FloatingStar = ({ delay = 0, left, size, top }) => {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animate = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(animatedValue, {
            toValue: 1,
            duration: 2500 + Math.random() * 1500,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
            delay: delay,
          }),
          Animated.timing(animatedValue, {
            toValue: 0,
            duration: 2500 + Math.random() * 1500,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();
    };
    animate();
  }, []);

  const translateY = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -20],
  });

  const opacity = animatedValue.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.2, 0.8, 0.2],
  });

  return (
    <Animated.View
      style={[
        styles.floatingStar,
        {
          left: left,
          top: top,
          transform: [{ translateY }],
          opacity,
        },
      ]}
    >
      <FontAwesome5 name="star" size={size} color={COLORS.gold} />
    </Animated.View>
  );
};

// Composant qui regroupe toutes les étoiles décoratives
export const FloatingStars = () => {
  return (
    <>
      <FloatingStar delay={0} left="8%" top={80} size={10} />
      <FloatingStar delay={400} left="20%" top={60} size={8} />
      <FloatingStar delay={800} left="78%" top={70} size={12} />
      <FloatingStar delay={1200} left="88%" top={120} size={8} />
      <FloatingStar delay={600} left="45%" top={50} size={6} />
      <FloatingStar delay={1000} left="65%" top={100} size={10} />
    </>
  );
};

const styles = StyleSheet.create({
  floatingStar: {
    position: 'absolute',
    zIndex: 1,
  },
});

export default FloatingStar;
