import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { COLORS } from './config';

const StatsContainer = ({ count }) => {
  return (
    <View style={styles.container}>
      <View style={styles.item}>
        <FontAwesome5 name="church" size={16} color={COLORS.primary} />
        <Text style={styles.number}>{count}</Text>
        <Text style={styles.label}>assemblées</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 160 : 150,
    right: 16,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 12,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  item: {
    alignItems: 'center',
  },
  number: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginTop: 4,
  },
  label: {
    fontSize: 10,
    color: COLORS.gray[700],
  },
});

export default StatsContainer;
