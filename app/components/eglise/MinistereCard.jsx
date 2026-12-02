import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GRADIENTS } from './config';
import { id } from 'date-fns/locale';

const MinistereCard = ({ item, index, type, navigation }) => {
  const colors = type === 'local' ? GRADIENTS.gray : GRADIENTS.warning;
  const icon = type === 'local' ? 'home' : 'globe';

  return (
    <Animatable.View
      animation="fadeInRight"
      duration={500}
      delay={index * 100}
    >
      <TouchableOpacity
        style={styles.ministereCard}
        onPress={() => navigation.navigate('Detail Ministere', {
          idMinistere: item.IdMinistere,
          nomMinistere: item.NomMinistere,
          idEglise: item.IdEglise,
        })}
        activeOpacity={0.9}
      >
        <LinearGradient
          colors={colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.ministereCardGradient}
        >
          <View style={styles.ministereIconContainer}>
            <Ionicons name={icon} size={24} color="rgba(255,255,255,0.3)" />
          </View>
          <Text style={styles.ministereName} numberOfLines={2}>{item.NomMinistere}</Text>
          <View style={styles.ministereFooter}>
            <Text style={styles.ministereAction}>Découvrir</Text>
            <Ionicons name="arrow-forward" size={16} color="#fff" />
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animatable.View>
  );
};

const styles = StyleSheet.create({
  ministereCard: {
    width: 160,
    height: 140,
    marginRight: 12,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  ministereCardGradient: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  ministereIconContainer: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  ministereName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
    marginTop: 8,
  },
  ministereFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ministereAction: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '500',
  },
});

export default MinistereCard;