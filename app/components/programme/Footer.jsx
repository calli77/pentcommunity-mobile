import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const Footer = ({ currentStep, steps, loading, onPrevious, onNext }) => {
  return (
    <View style={styles.footer}>
      {currentStep > 0 && (
        <TouchableOpacity
          style={styles.prevButton}
          onPress={onPrevious}
        >
          <Ionicons name="arrow-back" size={20} color="#4376ab" />
          <Text style={styles.prevButtonText}>Précédent</Text>
        </TouchableOpacity>
      )}
      
      <TouchableOpacity
        style={[styles.nextButton, currentStep === 0 && { flex: 1 }]}
        onPress={onNext}
        disabled={loading}
      >
        <LinearGradient
          colors={loading ? ['#ccc', '#ccc'] : ['#4376ab', '#357abd']}
          style={styles.nextButtonGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Text style={styles.nextButtonText}>
            {loading ? 'Chargement...' : currentStep < steps.length - 1 ? 'Suivant' : 'Créer le programme'}
          </Text>
          {!loading && (
            <Ionicons 
              name={currentStep < steps.length - 1 ? 'arrow-forward' : 'checkmark'} 
              size={20} 
              color="#fff" 
            />
          )}
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  footer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    gap: 12,
  },
  prevButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    gap: 8,
  },
  prevButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#4376ab',
  },
  nextButton: {
    flex: 2,
    borderRadius: 12,
    overflow: 'hidden',
  },
  nextButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
  },
  nextButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
});

export default Footer;