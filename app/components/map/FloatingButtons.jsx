import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { COLORS } from './config';

const FloatingButtons = ({
  onOpenFilters,
  onZoomToUser,
  onResetView,
  hasActiveFilters,
  filtersCount,
}) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.button, styles.filterButton]}
        onPress={onOpenFilters}
      >
        <Ionicons name="filter" size={22} color={COLORS.white} />
        {hasActiveFilters && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{filtersCount}</Text>
          </View>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={onZoomToUser}
      >
        <MaterialIcons name="my-location" size={24} color={COLORS.white} />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={onResetView}
      >
        <Ionicons name="globe-outline" size={24} color={COLORS.white} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 80,
    right: 16,
  },
  button: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 6,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 5,
  },
  filterButton: {
    backgroundColor: COLORS.orange,
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: 'bold',
  },
});

export default FloatingButtons;
