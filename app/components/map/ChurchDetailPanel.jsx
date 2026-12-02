import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  Animated,
  StyleSheet,
  Dimensions,
  Linking,
} from 'react-native';
import { Ionicons, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, formatHeure, SCREEN_HEIGHT } from './config';

const ChurchDetailPanel = ({
  eglise,
  panelAnimation,
  panResponder,
  onClose,
  onCopyAddress,
  onCalculateRoute,
  routeDistance,
  routeDuration,
  userLocation,
  searchCoordinates,
}) => {
  if (!eglise) return null;

  return (
    <Animated.View
      style={[
        styles.panel,
        { transform: [{ translateY: panelAnimation }] }
      ]}
    >
      {/* Zone de drag */}
      <View
        {...panResponder.panHandlers}
        style={styles.dragHandle}
      >
        <View style={styles.handle} />
      </View>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={2}>{eglise.NomEglise}</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Ionicons name="close" size={24} color={COLORS.gray[800]} />
        </TouchableOpacity>
      </View>

      {/* Contenu scrollable */}
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
        bounces={true}
        nestedScrollEnabled={true}
      >
        {/* Bannière */}
        {eglise.Banniere && eglise.Banniere !== "NULL" && eglise.Banniere !== "" && (
          <View style={styles.bannerContainer}>
            <Image
              source={{ uri: eglise.Banniere }}
              style={styles.bannerImage}
              resizeMode="cover"
            />
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.3)']}
              style={styles.bannerGradient}
            />
          </View>
        )}

        {/* Adresse */}
        <View style={styles.row}>
          <View style={styles.iconContainer}>
            <Ionicons name="location" size={18} color={COLORS.white} />
          </View>
          <Text style={styles.rowText}>{eglise.Adresse}</Text>
          <TouchableOpacity onPress={onCopyAddress} style={styles.copyButton}>
            <Ionicons name="copy-outline" size={18} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        {/* Horaires culte */}
        <View style={styles.row}>
          <View style={[styles.iconContainer, { backgroundColor: COLORS.accent }]}>
            <Ionicons name="time" size={18} color={COLORS.white} />
          </View>
          <Text style={styles.rowText}>
            Culte : {formatHeure(eglise.DebutCulte)} - {formatHeure(eglise.FinCulte)}
          </Text>
        </View>

        {/* Langue */}
        <View style={styles.row}>
          <View style={[styles.iconContainer, { backgroundColor: COLORS.success }]}>
            <Ionicons name="language" size={18} color={COLORS.white} />
          </View>
          <Text style={styles.rowText}>
            Langue(s) : {eglise.LangueCulte || 'Non précisé'}
          </Text>
        </View>

        {/* District */}
        {eglise.IdDistrict && eglise.IdDistrict !== "NULL" && (
          <View style={styles.row}>
            <View style={[styles.iconContainer, { backgroundColor: COLORS.warning }]}>
              <Ionicons name="business" size={18} color={COLORS.white} />
            </View>
            <Text style={styles.rowText}>
              District : {eglise.NomDistrict}
            </Text>
          </View>
        )}

        {/* Réseaux sociaux */}
        {(eglise.Instagram || eglise.Tiktok) && (
          <View style={styles.socialContainer}>
            <Text style={styles.socialTitle}>Réseaux sociaux</Text>
            <View style={styles.socialButtons}>
              {eglise.Instagram && (
                <TouchableOpacity 
                  style={styles.socialButton} 
                  onPress={() => Linking.openURL(eglise.Instagram)}
                >
                  <Ionicons name="logo-instagram" size={22} color={COLORS.instagram} />
                </TouchableOpacity>
              )}
              {eglise.Tiktok && (
                <TouchableOpacity 
                  style={styles.socialButton} 
                  onPress={() => Linking.openURL(eglise.Tiktok)}
                >
                  <FontAwesome5 name="tiktok" size={20} color={COLORS.black} />
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        {/* Informations d'itinéraire */}
        {routeDistance && routeDuration && (
          <View style={styles.routeInfo}>
            <View style={styles.routeHeader}>
              <Ionicons name="navigate" size={20} color={COLORS.primary} />
              <Text style={styles.routeTitle}>Itinéraire</Text>
            </View>
            <View style={styles.routeDetails}>
              <View style={styles.routeDetail}>
                <MaterialIcons name="directions-car" size={18} color={COLORS.gray[700]} />
                <Text style={styles.routeText}>{routeDistance} km</Text>
              </View>
              <View style={styles.routeDetail}>
                <Ionicons name="timer-outline" size={18} color={COLORS.gray[700]} />
                <Text style={styles.routeText}>{routeDuration}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Bouton recalculer itinéraire */}
        {(userLocation || searchCoordinates) && (
          <TouchableOpacity 
            style={styles.recalculateButton}
            onPress={onCalculateRoute}
          >
            <Ionicons name="refresh" size={18} color={COLORS.white} />
            <Text style={styles.recalculateButtonText}>
              {routeDistance ? "Recalculer l'itinéraire" : "Calculer l'itinéraire"}
            </Text>
          </TouchableOpacity>
        )}

        {/* Espacement en bas */}
        <View style={{ height: 40 }} />
      </ScrollView>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  panel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 0,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 10,
    height: SCREEN_HEIGHT * 0.85,
  },
  dragHandle: {
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  handle: {
    width: 45,
    height: 5,
    backgroundColor: '#ddd',
    borderRadius: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray[300],
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.gray[800],
    flex: 1,
    marginRight: 10,
  },
  closeButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: COLORS.gray[200],
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  bannerContainer: {
    width: '100%',
    height: 180,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 15,
    backgroundColor: COLORS.gray[300],
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  bannerGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 6,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: COLORS.gray[100],
    borderRadius: 14,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  rowText: {
    fontSize: 14,
    color: COLORS.gray[800],
    flex: 1,
    lineHeight: 20,
  },
  copyButton: {
    padding: 8,
  },
  socialContainer: {
    marginTop: 15,
    padding: 15,
    backgroundColor: COLORS.gray[100],
    borderRadius: 14,
  },
  socialTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gray[700],
    marginBottom: 12,
  },
  socialButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  socialButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  routeInfo: {
    marginTop: 15,
    padding: 15,
    backgroundColor: '#eef6ff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#d0e4ff',
  },
  routeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  routeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    marginLeft: 8,
  },
  routeDetails: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  routeDetail: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  routeText: {
    fontSize: 15,
    color: COLORS.gray[800],
    marginLeft: 8,
    fontWeight: '500',
  },
  recalculateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 14,
    marginTop: 15,
    marginBottom: 100,
  },
  recalculateButtonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default ChurchDetailPanel;
