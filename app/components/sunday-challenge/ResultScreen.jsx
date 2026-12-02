import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StatusBar, StyleSheet } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { Ionicons, FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, quizTranslations, getScoreMessage } from './config';

const ResultScreen = ({ 
  score, 
  totalQuestions, 
  nomEglise, 
  theme, 
  onReplay, 
  onGoBack, 
  lang 
}) => {
  const t = quizTranslations[lang];
  const percentage = Math.round((score / totalQuestions) * 100);
  const message = getScoreMessage(percentage, t);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      
      {/* Header gradient */}
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryDark]}
        style={styles.headerGradient}
      >
        <Animatable.View animation="bounceIn" style={styles.headerContent}>
          <View style={styles.trophyContainer}>
            <MaterialCommunityIcons name="trophy" size={50} color={COLORS.warning} />
          </View>
          <Text style={styles.title}>{t.quizComplete}</Text>
          
          {/* Badge langue */}
          <View style={styles.langBadge}>
            <Text style={styles.langText}>{lang === 'en' ? '🇬🇧' : '🇫🇷'}</Text>
          </View>
        </Animatable.View>
      </LinearGradient>

      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Score Card */}
        <Animatable.View animation="fadeInUp" delay={200} style={styles.scoreCard}>
          <View style={[styles.scoreCircle, { borderColor: message.color }]}>
            <Text style={[styles.scorePercentage, { color: message.color }]}>{percentage}%</Text>
            <Text style={styles.scoreLabel}>{score}/{totalQuestions}</Text>
          </View>
          <Text style={[styles.message, { color: message.color }]}>{message.text}</Text>
        </Animatable.View>

        {/* Quiz Info */}
        <Animatable.View animation="fadeInUp" delay={400} style={styles.infoCard}>
          <View style={styles.infoRow}>
            <FontAwesome5 name="church" size={16} color={COLORS.primary} />
            <Text style={styles.infoText}>{nomEglise}</Text>
          </View>
          <Text style={styles.themeText}>{theme}</Text>
        </Animatable.View>

        {/* Boutons */}
        <Animatable.View animation="fadeInUp" delay={600} style={styles.buttonsContainer}>
          <TouchableOpacity style={styles.replayButton} onPress={onReplay} activeOpacity={0.9}>
            <Ionicons name="refresh" size={22} color={COLORS.white} />
            <Text style={styles.replayText}>{t.replay}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.backButton} onPress={onGoBack} activeOpacity={0.9}>
            <Ionicons name="arrow-back" size={20} color={COLORS.primary} />
            <Text style={styles.backText}>{t.backToQuizzes}</Text>
          </TouchableOpacity>
        </Animatable.View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.grayLight,
  },
  headerGradient: {
    paddingTop: StatusBar.currentHeight || 50,
    paddingBottom: 30,
    alignItems: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    alignItems: 'center',
  },
  trophyContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  langBadge: {
    position: 'absolute',
    top: 0,
    right: -60,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  langText: {
    fontSize: 18,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    alignItems: 'center',
  },
  scoreCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    marginBottom: 16,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  scoreCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  scorePercentage: {
    fontSize: 36,
    fontWeight: 'bold',
  },
  scoreLabel: {
    fontSize: 16,
    color: COLORS.textMuted,
  },
  message: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  infoCard: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 18,
    marginBottom: 24,
    width: '100%',
    alignItems: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  infoText: {
    fontSize: 16,
    color: COLORS.textDark,
    fontWeight: '600',
  },
  themeText: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  buttonsContainer: {
    width: '100%',
    gap: 12,
  },
  replayButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.success,
    paddingVertical: 16,
    borderRadius: 14,
    gap: 10,
  },
  replayText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    paddingVertical: 16,
    borderRadius: 14,
    gap: 10,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  backText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ResultScreen;
