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
import { COLORS, getRoleColor, getProfilePicture } from './config';

const LeaderCard = ({ item, index, navigation }) => {
  const roleColor = getRoleColor(item.role);
  const profilePicture = getProfilePicture(item.PP);

  const handlePress = () => {
    navigation.navigate('ModalStack', { 
      screen: 'Membre', 
      params: { idMembre: item.IdMembre } 
    });
  };

  return (
    <Animatable.View
      animation="fadeInUp"
      duration={500}
      delay={index * 100}
      style={styles.cardContainer}
    >
      <TouchableOpacity
        style={styles.card}
        onPress={handlePress}
        activeOpacity={0.9}
      >
        {/* Accent coloré */}
        <View style={[styles.cardAccent, { backgroundColor: roleColor }]} />
        
        {/* Photo de profil */}
        <View style={styles.avatarContainer}>
          <Image
            source={profilePicture}
            style={styles.avatar}
          />
          <View style={[styles.statusDot, { backgroundColor: roleColor }]} />
        </View>

        {/* Informations */}
        <View style={styles.infoContainer}>
          <Text style={styles.memberName} numberOfLines={1}>
            {item.NomMembre || 'Membre'}
          </Text>
          <View style={[styles.roleBadge, { backgroundColor: `${roleColor}15` }]}>
            <Text style={[styles.roleText, { color: roleColor }]} numberOfLines={1}>
              {item.role || 'Membre'}
            </Text>
          </View>
        </View>

        {/* Flèche */}
        <View style={styles.arrowContainer}>
          <Ionicons name="chevron-forward" size={18} color="#ccc" />
        </View>
      </TouchableOpacity>
    </Animatable.View>
  );
};

// Version carte compacte pour affichage en grille
export const LeaderCardCompact = ({ item, index, navigation }) => {
  const roleColor = getRoleColor(item.role);
  const profilePicture = getProfilePicture(item.PP);

  const handlePress = () => {
    navigation.navigate('ModalStack', { 
      screen: 'Membre', 
      params: { idMembre: item.IdMembre } 
    });
  };

  return (
    <Animatable.View
      animation="fadeInUp"
      duration={500}
      delay={index * 80}
      style={styles.compactCardContainer}
    >
      <TouchableOpacity
        style={styles.compactCard}
        onPress={handlePress}
        activeOpacity={0.9}
      >
        {/* Bandeau coloré en haut */}
        <View style={[styles.compactCardBanner, { backgroundColor: roleColor }]} />
        
        {/* Photo de profil */}
        <View style={styles.compactAvatarContainer}>
          <Image
            source={profilePicture}
            style={styles.compactAvatar}
          />
        </View>

        {/* Informations */}
        <Text style={styles.compactMemberName} numberOfLines={2}>
          {item.NomMembre || 'Membre'}
        </Text>
        
        <View style={[styles.compactRoleBadge, { backgroundColor: `${roleColor}15` }]}>
          <Text style={[styles.compactRoleText, { color: roleColor }]} numberOfLines={1}>
            {item.role || 'Membre'}
          </Text>
        </View>
      </TouchableOpacity>
    </Animatable.View>
  );
};

const styles = StyleSheet.create({
  // Style liste
  cardContainer: {
    marginBottom: 12,
    marginHorizontal: 16,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  cardAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  avatarContainer: {
    position: 'relative',
    marginLeft: 8,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#f0f0f0',
  },
  statusDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#fff',
  },
  infoContainer: {
    flex: 1,
    marginLeft: 14,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 6,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  roleText: {
    fontSize: 12,
    fontWeight: '600',
  },
  arrowContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Style grille compacte
  compactCardContainer: {
    width: '47%',
    marginBottom: 14,
  },
  compactCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  compactCardBanner: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
  },
  compactAvatarContainer: {
    marginBottom: 12,
    marginTop: 8,
  },
  compactAvatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#f0f0f0',
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  compactMemberName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 8,
    height: 36,
  },
  compactRoleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  compactRoleText: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default LeaderCard;