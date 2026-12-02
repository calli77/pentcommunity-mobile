import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from './config';

const EmptyState = ({ t }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>🏆</Text>
      <Text style={styles.text}>{t.noRanking}</Text>
      <Text style={styles.subtext}>{t.pullToRefresh}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  text: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  subtext: {
    color: COLORS.whiteLighter,
    fontSize: 13,
    marginTop: 4,
  },
});

export default EmptyState;
