import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Marker } from 'react-native-maps';
import { FontAwesome5 } from '@expo/vector-icons';
import { COLORS } from './config';

const ChurchMarker = ({ eglise, isSelected, onPress }) => {
  return (
    <Marker
      coordinate={{
        latitude: parseFloat(eglise.latitude),
        longitude: parseFloat(eglise.longitude),
      }}
      onPress={() => onPress(eglise)}
    >
      <View style={[
        styles.marker,
        isSelected && styles.markerSelected
      ]}>
        <FontAwesome5 name="church" size={18} color={COLORS.white} />
      </View>
    </Marker>
  );
};

const styles = StyleSheet.create({
  marker: {
    backgroundColor: COLORS.primary,
    padding: 10,
    borderWidth: 3,
    borderColor: COLORS.white,
    borderRadius: 25,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  markerSelected: {
    backgroundColor: COLORS.accent,
    transform: [{ scale: 1.2 }],
  },
});

export default ChurchMarker;
