import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, GRADIENTS } from './config';

const Header = ({ 
  eglise, 
  programmesCount, 
  ministeresCount, 
  user,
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
          
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.headerButton}
              onPress={onRefresh}
            >
              <Ionicons name="refresh" size={22} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Logo et nom de l'église */}
        <Animatable.View animation="fadeIn" duration={800} style={styles.churchInfo}>
          <View style={styles.logoContainer}>
            {eglise?.logo ? (
              <Image
                source={{ uri: eglise.logo }}
                style={styles.churchLogo}
              />
            ) : (
              <LinearGradient
                colors={['#fff', '#f0f0f0']}
                style={styles.logoPlaceholder}
              >
                <Ionicons name="home" size={40} color={COLORS.primary} />
              </LinearGradient>
            )}
          </View>
          
          <Animatable.Text 
            animation="fadeInUp" 
            delay={200} 
            style={styles.churchName}
          >
            {eglise?.NomEglise || 'Église'}
          </Animatable.Text>
          
          <Animatable.View animation="fadeInUp" delay={300} style={styles.statsRow}>
            <View style={styles.statBadge}>
              <Ionicons name="calendar" size={14} color="#fff" />
              <Text style={styles.statText}>{programmesCount} programmes</Text>
            </View>
            <View style={styles.statBadge}>
              <Ionicons name="people" size={14} color="#fff" />
              <Text style={styles.statText}>{ministeresCount} ministères</Text>
            </View>
          </Animatable.View>
        </Animatable.View>

        {/* Quick Actions */}
        <QuickActions 
          eglise={eglise} 
          user={user} 
          navigation={navigation} 
        />
      </LinearGradient>
    </View>
  );
};

const QuickActions = ({ eglise, user, navigation }) => (
  <Animatable.View animation="fadeInUp" delay={400} style={styles.quickActions}>
    <TouchableOpacity
      style={styles.quickActionBtn}
      onPress={() => navigation.navigate('Leader', { idEglise: eglise.IdEglise })}
    >
      <View style={styles.quickActionIcon}>
        <Ionicons name="people" size={22} color={COLORS.primary} />
      </View>
      <Text style={styles.quickActionText}>Leaders</Text>
    </TouchableOpacity>

    {/* <TouchableOpacity
      style={styles.quickActionBtn}
      onPress={() => navigation.navigate('Agenda', {
        idEglise: eglise.IdEglise,
        NomEglise: eglise.NomEglise,
        logo: eglise.logo
      })}
    >
      <View style={styles.quickActionIcon}>
        <Ionicons name="calendar" size={22} color={COLORS.primary} />
      </View>
      <Text style={styles.quickActionText}>Agenda</Text>
    </TouchableOpacity> */}

    {(user?.Droit > 0 && user?.IdEglise == eglise?.IdEglise) || user?.Droit > 3 && (
      <TouchableOpacity
        style={styles.quickActionBtn}
        onPress={() => navigation.navigate('Ajouter', {
          eglise: eglise,
          idMembre: user.IdMembre
        })}
      >
        <View style={[styles.quickActionIcon, { backgroundColor: '#d7e7fc' }]}>
          <Ionicons name="add" size={22} color={COLORS.primaryDarker} />
        </View>
        <Text style={styles.quickActionText}>Ajouter</Text>
      </TouchableOpacity>
    )}
  </Animatable.View>
);

const styles = StyleSheet.create({
  headerContainer: {
    marginBottom: 20,
  },
  headerGradient: {
    paddingTop: 10,
    paddingBottom: 25,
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
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  churchInfo: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  logoContainer: {
    marginBottom: 16,
  },
  churchLogo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: '#fff',
  },
  logoPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  churchName: {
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
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  statText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 20,
    marginTop: 24,
    gap: 20,
  },
  quickActionBtn: {
    alignItems: 'center',
  },
  quickActionIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  quickActionText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
});

export default Header;