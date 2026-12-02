import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import { COLORS, getItemImage, getItemName, getItemScore, getItemTime, formatTime } from './config';

// Image par défaut pour les assemblées
const defaultAssemblyImage = require("../../../assets/culte.png");

const RankingItem = React.memo(({ item, index, onPress, type, isCurrentUser, t }) => {
  const getImage = () => {
    const image = getItemImage(item, type);
    if (image === null) {
      return defaultAssemblyImage;
    }
    return image;
  };

  const time = getItemTime(item, type);
  const formattedTime = formatTime(time, t);

  return (
    <Animatable.View animation="fadeInUp" delay={index * 50}>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => onPress?.(item)}
        style={[
          styles.container,
          isCurrentUser && styles.containerHighlight,
        ]}
      >
        {/* Numéro de position */}
        <View style={styles.rankNumber}>
          <Text style={styles.rankNumberText}>{item.Position}</Text>
        </View>
        
        {/* Photo */}
        <Image source={getImage()} style={styles.image} />
        
        {/* Infos */}
        <View style={styles.info}>
          <Text style={styles.name}>
            {getItemName(item, type)}
          </Text>
          {isCurrentUser && (
            <View style={styles.youBadge}>
              <Text style={styles.youBadgeText}>{t.you}</Text>
            </View>
          )}
        </View>
        
        {/* Score et Temps */}
        <View style={styles.statsContainer}>
          {/* Score */}
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreText}>{getItemScore(item, type)}</Text>
            <Text style={styles.scoreLabel}>{t.points}</Text>
          </View>
          
          {/* Temps */}
          {formattedTime && (
            <View style={styles.timeContainer}>
              <Ionicons name="timer-outline" size={12} color={COLORS.blue} />
              <Text style={styles.timeText}>{formattedTime}</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Animatable.View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBg,
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
  },
  containerHighlight: {
    backgroundColor: 'rgba(248,87,166,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(248,87,166,0.3)',
  },
  rankNumber: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.buttonBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  rankNumberText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
  image: {
    width: 46,
    height: 46,
    borderRadius: 23,
    marginRight: 12,
  },
  info: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  name: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  youBadge: {
    backgroundColor: COLORS.pink,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginLeft: 8,
    marginRight: 8,
  },
  youBadgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
  },
  statsContainer: {
    alignItems: 'flex-end',
    minWidth: 70,
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  scoreText: {
    color: COLORS.gold,
    fontSize: 18,
    fontWeight: '700',
  },
  scoreLabel: {
    color: COLORS.whiteFaint,
    fontSize: 10,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    backgroundColor: 'rgba(67, 118, 171, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 4,
  },
  timeText: {
    color: COLORS.blue,
    fontSize: 11,
    fontWeight: '600',
  },
});

export default RankingItem;