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
import { COLORS, GRADIENTS } from './config';

const Header = ({ 
  nomMinistere, 
  leadersCount,
  navigation, 
  onRefresh 
}) => {
  return (
    <View style={styles.headerContainer}>
      <LinearGradient
        colors={GRADIENTS.header}
        style={styles.headerGradient}
      >
        {/* Navigation */}
        <View style={styles.headerNav}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Icône et nom du ministère */}
        <Animatable.View animation="fadeIn" duration={800} style={styles.ministereInfo}>
          <View style={styles.iconContainer}>
            <Ionicons name="people" size={40} color={COLORS.primary} />
          </View>
          
          <Animatable.Text 
            animation="fadeInUp" 
            delay={200} 
            style={styles.ministereName}
            numberOfLines={2}
          >
            {nomMinistere || 'Ministère'}
          </Animatable.Text>
          
          <Animatable.View animation="fadeInUp" delay={300} style={styles.statsRow}>
            <View style={styles.statBadge}>
              <Ionicons name="people" size={14} color="#fff" />
              <Text style={styles.statText}>{leadersCount} leaders</Text>
            </View>
          </Animatable.View>
        </Animatable.View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    marginBottom: 20,
  },
  headerGradient: {
    paddingTop: 10,
    paddingBottom: 30,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ministereInfo: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  ministereName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8,
  },
  statText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default Header;