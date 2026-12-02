import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Image, Animated, StyleSheet } from 'react-native';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { COLORS, formatDate } from './config';

const QuizCard = ({ quiz, index, onPress, t }) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      delay: index * 80,
      useNativeDriver: true,
      tension: 50,
      friction: 8,
    }).start();
  }, []);
  // console.log(quiz);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: scaleAnim,
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      <TouchableOpacity
        style={styles.card}
        onPress={onPress}
        activeOpacity={0.95}
      >
        {/* Accent line */}
        <View style={styles.accent} />

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.churchInfo}>
            {quiz.logo ? (
              <Image source={{ uri: quiz.logo }} style={styles.logo} resizeMode="cover" />
            ) : (
              <View style={styles.logoPlaceholder}>
                <FontAwesome5 name="church" size={20} color={COLORS.primary} />
              </View>
            )}
            <View style={styles.churchDetails}>
              <Text style={styles.churchName} numberOfLines={1}>{quiz.nomEglise}</Text>
              <View style={styles.dateContainer}>
                <Ionicons name="calendar" size={12} color={COLORS.warning} />
                <Text style={styles.dateText}>{formatDate(quiz.dateCulte)}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Theme */}
        <View style={styles.themeSection}>
          <Text style={styles.themeLabel}>{t.themeLabel}</Text>
          <Text style={styles.themeText} numberOfLines={2}>{quiz.theme}</Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Ionicons name="help-circle" size={16} color={COLORS.primary} />
              <Text style={styles.statText}>{quiz.nombreQuestions || 10} {t.questions}</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.playBtn} onPress={onPress}>
            <Text style={styles.playBtnText}>{t.play}</Text>
            <Ionicons name="play" size={18} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  accent: {
    height: 4,
    backgroundColor: COLORS.primary,
  },
  header: {
    padding: 16,
    paddingBottom: 12,
  },
  churchInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: COLORS.grayLight,
  },
  logoPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#e8f0f7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  churchDetails: {
    flex: 1,
    marginLeft: 12,
  },
  churchName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 4,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dateText: {
    fontSize: 13,
    color: COLORS.textMuted,
    textTransform: 'capitalize',
  },
  themeSection: {
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  themeLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  themeText: {
    fontSize: 14,
    color: COLORS.textDark,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.grayLight,
    borderTopWidth: 1,
    borderTopColor: COLORS.grayMedium,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 14,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  playBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 6,
  },
  playBtnText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
  },
});

export default QuizCard;
