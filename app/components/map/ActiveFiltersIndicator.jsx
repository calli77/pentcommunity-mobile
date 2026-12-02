import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from './config';

const ActiveFiltersIndicator = ({ filterLabels, count, onClear }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        {filterLabels} • {count} assemblée{count > 1 ? 's' : ''}
      </Text>
      <TouchableOpacity onPress={onClear} style={styles.clearButton}>
        <Ionicons name="close" size={16} color={COLORS.primary} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 160 : 150,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  text: {
    fontSize: 13,
    color: COLORS.gray[800],
    marginRight: 8,
  },
  clearButton: {
    padding: 2,
  },
});

export default ActiveFiltersIndicator;
