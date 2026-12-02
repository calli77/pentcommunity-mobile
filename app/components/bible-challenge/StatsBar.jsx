import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from './config';

const StatItem = ({ icon, iconType = 'ionicons', iconColor, bgColor, number, label }) => {
  const IconComponent = iconType === 'material' ? MaterialCommunityIcons : Ionicons;
  
  return (
    <View style={styles.statItem}>
      <View style={[styles.statIconBg, { backgroundColor: bgColor }]}>
        <IconComponent name={icon} size={20} color={iconColor} />
      </View>
      <Text style={styles.statNumber}>{number}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
};

const StatsBar = ({ t }) => {
  return (
    <Animatable.View animation="fadeInUp" delay={1000} style={styles.container}>
      <StatItem
        icon="book-open-page-variant"
        iconType="material"
        iconColor={COLORS.blue}
        bgColor="rgba(74,144,226,0.2)"
        number="20"
        label={t.questions}
      />
      
      <View style={styles.divider} />
      
      <StatItem
        icon="timer-outline"
        iconColor="#e94560"
        bgColor="rgba(233,69,96,0.2)"
        number="25s"
        label={t.perQuestion}
      />
      
      <View style={styles.divider} />
      
      <StatItem
        icon="refresh"
        iconColor={COLORS.green}
        bgColor="rgba(67,233,123,0.2)"
        number="1x"
        label={t.perWeek}
      />
    </Animatable.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30,
    marginHorizontal: 24,
    paddingVertical: 16,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statIconBg: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  statNumber: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '700',
  },
  statLabel: {
    color: COLORS.whiteFaint,
    fontSize: 10,
    marginTop: 2,
  },
  divider: {
    width: 1,
    height: 50,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
});

export default StatsBar;
