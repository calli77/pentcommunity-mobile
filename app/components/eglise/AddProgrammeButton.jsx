import React from 'react';
import {
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GRADIENTS } from './config';

const AddProgrammeButton = ({ eglise, user, navigation }) => {
  if (!user?.Droit || user.Droit <= 0) return null;

  return (
    <Animatable.View animation="fadeInUp" delay={500} style={styles.bottomAction}>
      <TouchableOpacity
        style={styles.addProgrammeBtn}
        onPress={() => navigation.navigate('Ajouter', {
          eglise: eglise,
          idMembre: user.IdMembre
        })}
      >
        <LinearGradient
          colors={GRADIENTS.darkBlue}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.addProgrammeBtnGradient}
        >
          <Ionicons name="add-circle" size={22} color="#fff" />
          <Text style={styles.addProgrammeBtnText}>Créer un nouveau programme</Text>
        </LinearGradient>
      </TouchableOpacity>
    </Animatable.View>
  );
};

const styles = StyleSheet.create({
  bottomAction: {
    paddingHorizontal: 16,
    marginTop: 8,
  },
  addProgrammeBtn: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#00224e',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  addProgrammeBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 10,
  },
  addProgrammeBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
  },
});

export default AddProgrammeButton;