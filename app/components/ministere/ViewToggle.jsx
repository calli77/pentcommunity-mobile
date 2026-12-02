import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from './config';

const ViewToggle = ({ viewMode, setViewMode }) => {
  return (
    <Animatable.View animation="fadeIn" delay={300} style={styles.container}>
      <TouchableOpacity
        style={[styles.toggleButton, viewMode === 'list' && styles.toggleButtonActive]}
        onPress={() => setViewMode('list')}
      >
        <Ionicons 
          name="list" 
          size={20} 
          color={viewMode === 'list' ? '#fff' : COLORS.textLight} 
        />
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.toggleButton, viewMode === 'grid' && styles.toggleButtonActive]}
        onPress={() => setViewMode('grid')}
      >
        <Ionicons 
          name="grid" 
          size={20} 
          color={viewMode === 'grid' ? '#fff' : COLORS.textLight} 
        />
      </TouchableOpacity>
    </Animatable.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignSelf: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  toggleButton: {
    width: 40,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleButtonActive: {
    backgroundColor: COLORS.primary,
  },
});

export default ViewToggle;