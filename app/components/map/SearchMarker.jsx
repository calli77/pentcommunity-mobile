import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Marker } from 'react-native-maps';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS } from './config';

const SearchMarker = ({ coordinate }) => {
  if (!coordinate) return null;

  return (
    <Marker coordinate={coordinate}>
      <View style={styles.marker}>
        <MaterialIcons name="place" size={24} color={COLORS.white} />
      </View>
    </Marker>
  );
};

const styles = StyleSheet.create({
  marker: {
    backgroundColor: COLORS.accent,
    padding: 8,
    borderWidth: 3,
    borderColor: COLORS.white,
    borderRadius: 20,
  },
});

export default SearchMarker;
