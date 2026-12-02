import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, GRADIENTS, getItemImage, getItemName, getItemScore, getItemTime, formatTimeCompact } from './config';

// Image par défaut pour les assemblées
const defaultAssemblyImage = require("../../../assets/culte.png");

const { width } = Dimensions.get('window');

const Podium = ({ data, onPress, type, t }) => {
  // Gérer le cas où il n'y a pas de données
  if (!data || data.length === 0) return null;

  // Fonction pour obtenir la couleur du gradient selon la position RÉELLE
  const getGradientByPosition = (position) => {
    const pos = parseInt(position, 10);
    switch (pos) {
      case 1:
        return GRADIENTS.goldBar;
      case 2:
        return GRADIENTS.silverBar;
      case 3:
        return GRADIENTS.bronzeBar;
      default:
        return GRADIENTS.bronzeBar;
    }
  };

  // Fonction pour obtenir la taille selon la position RÉELLE
  const getSizeByPosition = (position) => {
    const pos = parseInt(position, 10);
    switch (pos) {
      case 1:
        return { height: 130, imageSize: 90 };
      case 2:
        return { height: 100, imageSize: 70 };
      case 3:
        return { height: 80, imageSize: 65 };
      default:
        return { height: 70, imageSize: 60 };
    }
  };

  // Fonction pour obtenir l'image
  const getImage = (item) => {
    const image = getItemImage(item, type);
    if (image === null) {
      return defaultAssemblyImage;
    }
    return image;
  };

  // Fonction pour obtenir la bordure selon la position
  const getBorderColor = (position) => {
    const pos = parseInt(position, 10);
    switch (pos) {
      case 1:
        return '#FFD700'; // Or
      case 2:
        return '#C0C0C0'; // Argent
      case 3:
        return '#CD7F32'; // Bronze
      default:
        return 'rgba(255,255,255,0.3)';
    }
  };

  // Composant pour un item du podium
  const PodiumItem = ({ item, index, totalItems }) => {
    const position = parseInt(item.Position, 10);
    const { height, imageSize } = getSizeByPosition(position);
    const gradientColors = getGradientByPosition(position);
    const borderColor = getBorderColor(position);

    // Temps formaté
    const time = getItemTime(item, type);
    const formattedTime = formatTimeCompact(time, t);

    // Calcul de la largeur selon le nombre d'items
    const itemWidth = totalItems === 1 ? width * 0.5 : 
                      totalItems === 2 ? (width - 60) / 2 : 
                      (width - 80) / 3;

    return (
      <TouchableOpacity
        style={[styles.podiumItem, { width: itemWidth }]}
        onPress={() => onPress?.(item)}
        activeOpacity={0.8}
      >
        <Animatable.View
          animation="bounceIn"
          delay={index * 200}
          style={styles.profile}
        >
          {/* Image avec bordure colorée selon la position */}
          <View style={[
            styles.imageContainer, 
            { 
              width: imageSize, 
              height: imageSize,
              borderColor: borderColor,
            }
          ]}>
            <Image source={getImage(item)} style={styles.image} />
          </View>

          {/* Nom - multilignes */}
          <Text style={styles.name}>
            {getItemName(item, type)}
          </Text>

          {/* Score */}
          <Text style={styles.score}>
            {getItemScore(item, type)} {t.points}
          </Text>

          {/* Temps */}
          {formattedTime && (
            <View style={styles.timeContainer}>
              <Ionicons name="timer-outline" size={10} color={COLORS.blue} />
              <Text style={styles.timeText}>{formattedTime}</Text>
            </View>
          )}
        </Animatable.View>
        
        {/* Barre du podium avec couleur selon position RÉELLE */}
        <LinearGradient
          colors={gradientColors}
          style={[styles.bar, { height: height }]}
        >
          <Text style={styles.rank}>{item.Position}</Text>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  // Organiser les données pour l'affichage du podium
  const organizePodiumData = () => {
    if (data.length === 1) {
      // Un seul participant - centré
      return [data[0]];
    } else if (data.length === 2) {
      // Deux participants - vérifier les positions
      const first = data[0];
      const second = data[1];
      
      // Si même position, les mettre côte à côte
      if (first.Position === second.Position) {
        return [first, second];
      }
      // Sinon, ordre: 2ème, 1er
      return [second, first];
    } else {
      // Trois participants ou plus
      // Ordre visuel: 2ème, 1er, 3ème
      // Mais on doit respecter les positions réelles (pour les égalités)
      
      // Trouver qui est à quelle position
      const pos1 = data.filter(d => parseInt(d.Position, 10) === 1);
      const pos2 = data.filter(d => parseInt(d.Position, 10) === 2);
      const pos3 = data.filter(d => parseInt(d.Position, 10) === 3);

      // Si tous sont 1er (triple égalité)
      if (pos1.length === 3) {
        return [data[0], data[1], data[2]];
      }

      // Si deux sont 1er
      if (pos1.length === 2) {
        const third = pos3[0] || data[2];
        return [pos1[0], pos1[1], third];
      }

      // Si deux sont 2ème (1er seul, deux 2ème)
      if (pos2.length === 2 && pos1.length === 1) {
        return [pos2[0], pos1[0], pos2[1]];
      }

      // Cas normal: 1er, 2ème, 3ème distincts
      // Ordre visuel: 2ème à gauche, 1er au centre, 3ème à droite
      const first = pos1[0] || data[0];
      const second = pos2[0] || data[1];
      const third = pos3[0] || data[2];
      
      return [second, first, third];
    }
  };

  const podiumData = organizePodiumData();

  return (
    <View style={styles.container}>
      {podiumData.map((item, index) => (
        <PodiumItem
          key={item.IdMembre || item.IdEglise}
          item={item}
          index={index}
          totalItems={podiumData.length}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 30,
  },
  podiumItem: {
    alignItems: 'center',
    marginHorizontal: 6,
  },
  profile: {
    alignItems: 'center',
    marginBottom: 10,
    position: 'relative',
  },
  imageContainer: {
    borderRadius: 100,
    borderWidth: 3,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  positionBadge: {
    position: 'absolute',
    bottom: 55,
    right: -5,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#0f0c29',
  },
  positionBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
  },
  name: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  score: {
    color: COLORS.whiteLight,
    fontSize: 11,
    marginTop: 4,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    backgroundColor: 'rgba(67, 118, 171, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    gap: 3,
  },
  timeText: {
    color: COLORS.blue,
    fontSize: 10,
    fontWeight: '600',
  },
  bar: {
    width: '90%',
    maxWidth: 80,
    minWidth: 60,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 10,
  },
  rank: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: '800',
  },
});

export default Podium;