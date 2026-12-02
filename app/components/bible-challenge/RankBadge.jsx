import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, GRADIENTS, getRankInfo, formatTime } from './config';

const RankBadge = ({ rank, score, time, isHidden, t }) => {
  const rankInfo = getRankInfo(rank, t);
  const isTop3 = rank && rank <= 3;
  const formattedTime = formatTime(time, t);

  // ==================== ÉTAT MASQUÉ ====================
  if (isHidden) {
    return (
      <Animatable.View 
        animation="fadeInUp" 
        delay={500} 
        style={styles.rankBadgeContainer}
      >
        <View style={styles.rankBadge}>
          {/* Ligne d'accent dorée */}
          <LinearGradient
            colors={GRADIENTS.logo}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.accentLineGradient}
          />
          
          <View style={styles.rankBadgeInner}>
            {/* Icône mystère animée */}
            <Animatable.View
              animation="pulse"
              iterationCount="infinite"
              duration={2000}
              style={styles.emojiContainer}
            >
              <View style={styles.mysteryIconContainer}>
                <FontAwesome5 name="eye-slash" size={28} color={COLORS.gold} />
              </View>
            </Animatable.View>
            
            {/* Infos masquées */}
            <View style={styles.rankTextContainer}>
              <Text style={styles.rankLabel}>{t.yourRanking}</Text>
              
              <View style={styles.hiddenRow}>
                <Text style={styles.hiddenTitle}>{t.hiddenRankingTitle}</Text>
              </View>
              
              {/* Trophées mystère */}
              <View style={styles.mysteryTrophies}>
                <View style={styles.miniTrophy}>
                  <Text style={styles.questionMark}>?</Text>
                  <FontAwesome5 name="trophy" size={14} color={COLORS.gold} />
                </View>
                <View style={styles.miniTrophy}>
                  <Text style={styles.questionMark}>?</Text>
                  <FontAwesome5 name="trophy" size={14} color={COLORS.silver} />
                </View>
                <View style={styles.miniTrophy}>
                  <Text style={styles.questionMark}>?</Text>
                  <FontAwesome5 name="trophy" size={14} color={COLORS.bronze} />
                </View>
              </View>
              
              <Text style={styles.hiddenSubtitle}>{t.hiddenRankingMessage}</Text>
            </View>
          </View>
        </View>
      </Animatable.View>
    );
  }

  // ==================== ÉTAT NORMAL ====================
  return (
    <Animatable.View 
      animation="fadeInUp" 
      delay={500} 
      style={styles.rankBadgeContainer}
    >
      {/* Carte principale avec fond sombre uniforme */}
      <View style={styles.rankBadge}>
        {/* Ligne d'accent colorée en haut */}
        <View style={[styles.accentLine, { backgroundColor: rankInfo.accentColor }]} />
        
        <View style={styles.rankBadgeInner}>
          {/* Emoji avec animation pour top 3 */}
          <Animatable.View
            animation={isTop3 ? "pulse" : undefined}
            iterationCount="infinite"
            duration={1500}
            style={styles.emojiContainer}
          >
            <Text style={styles.rankEmoji}>{rankInfo.emoji}</Text>
          </Animatable.View>
          
          {/* Infos */}
          <View style={styles.rankTextContainer}>
            <Text style={styles.rankLabel}>{t.yourRanking}</Text>
            <View style={styles.rankPositionRow}>
              <Text style={[styles.rankPosition, { color: rankInfo.accentColor }]}>
                {rankInfo.label}
              </Text>
              {rank && score !== null && (
                <View style={[styles.scorePill, { backgroundColor: `${rankInfo.accentColor}20` }]}>
                  <Text style={[styles.scorePillText, { color: rankInfo.accentColor }]}>
                    {score} pts
                  </Text>
                </View>
              )}
            </View>
            
            {/* Temps cumulé */}
            {formattedTime && (
              <View style={styles.timeRow}>
                <Ionicons name="timer-outline" size={14} color={COLORS.blue} />
                <Text style={styles.timeText}>{formattedTime}</Text>
              </View>
            )}
            
            <Text style={styles.rankMotivation}>{rankInfo.sublabel}</Text>
          </View>
        </View>
      </View>
    </Animatable.View>
  );
};

const styles = StyleSheet.create({
  rankBadgeContainer: {
    alignItems: 'center',
    marginTop: 20,
    paddingHorizontal: 24,
  },
  rankBadge: {
    width: '100%',
    borderRadius: 16,
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    overflow: 'hidden',
  },
  accentLine: {
    height: 4,
    width: '100%',
  },
  accentLineGradient: {
    height: 4,
    width: '100%',
  },
  rankBadgeInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  emojiContainer: {
    marginRight: 16,
  },
  rankEmoji: {
    fontSize: 48,
  },
  rankTextContainer: {
    flex: 1,
  },
  rankLabel: {
    color: COLORS.whiteLighter,
    fontSize: 12,
    marginBottom: 4,
  },
  rankPositionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  rankPosition: {
    fontSize: 28,
    fontWeight: '800',
  },
  scorePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  scorePillText: {
    fontSize: 14,
    fontWeight: '700',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    backgroundColor: 'rgba(67, 118, 171, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    alignSelf: 'flex-start',
    gap: 6,
  },
  timeText: {
    color: COLORS.blue,
    fontSize: 13,
    fontWeight: '600',
  },
  rankMotivation: {
    color: COLORS.whiteLight,
    fontSize: 13,
    marginTop: 8,
  },

  // ==================== STYLES ÉTAT MASQUÉ ====================
  mysteryIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 215, 0, 0.3)',
  },
  hiddenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  hiddenTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.gold,
  },
  mysteryTrophies: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  miniTrophy: {
    width: 36,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    position: 'relative',
  },
  questionMark: {
    position: 'absolute',
    top: 2,
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.whiteFaint,
  },
  hiddenSubtitle: {
    color: COLORS.whiteLight,
    fontSize: 13,
    lineHeight: 18,
  },
});

export default RankBadge;