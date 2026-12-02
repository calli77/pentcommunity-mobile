import React from 'react';
import { TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const FilterChip = ({ filter, isActive, onPress }) => (
  <TouchableOpacity
    style={[
      styles.filterChip,
      isActive && { backgroundColor: filter.color, borderColor: filter.color },
    ]}
    onPress={onPress}
    activeOpacity={0.7}
  >
    <Text style={styles.filterEmoji}>{filter.emoji}</Text>
    <Text style={[
      styles.filterLabel,
      isActive && styles.filterLabelActive,
    ]}>
      {filter.label}
    </Text>
    {isActive && (
      <View style={styles.filterCheck}>
        <Ionicons name="checkmark" size={12} color="#fff" />
      </View>
    )}
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 25,
    backgroundColor: '#f5f5f5',
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  filterEmoji: {
    fontSize: 20,
    marginRight: 8,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  filterLabelActive: {
    color: '#fff',
  },
  filterCheck: {
    marginLeft: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default FilterChip;
