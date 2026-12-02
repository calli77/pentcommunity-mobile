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
import { GRADIENTS, formatDate, formatTime } from './config';

const ProgrammeCard = ({ item, index, navigation }) => {
  const date = formatDate(item.DateProgramme);
  const isDistrict = item.Type === 'District';

  const gradientColors = isDistrict ? GRADIENTS.purple : GRADIENTS.primary;

  return (
    <Animatable.View
      animation="fadeInUp"
      duration={500}
      delay={index * 80}
    >
      <TouchableOpacity
        style={styles.programmeCard}
        onPress={() => navigation.navigate('Detail Programme', { idProgramme: item.IdProgramme })}
        activeOpacity={0.9}
      >
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.programmeCardGradient}
        >
          {/* Badge type */}
          {isDistrict && (
            <View style={styles.districtBadge}>
              <Ionicons name="globe" size={10} color="#fff" />
              <Text style={styles.districtBadgeText}>District</Text>
            </View>
          )}

          {/* Date */}
          <View style={styles.dateContainer}>
            <Text style={styles.dateDay}>{date.day}</Text>
            <Text style={styles.dateMonth}>{date.month}</Text>
          </View>

          {/* Info */}
          <View style={styles.programmeInfo}>
            <Text style={styles.programmeType} numberOfLines={1}>{item.NomType}</Text>
            <View style={styles.programmeTimeRow}>
              <Ionicons name="time-outline" size={12} color="rgba(255,255,255,0.8)" />
              <Text style={styles.programmeTime}>
                {formatTime(item.Debut)} - {formatTime(item.Fin)}
              </Text>
            </View>
          </View>

          {/* Arrow */}
          <View style={styles.programmeArrow}>
            <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.6)" />
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animatable.View>
  );
};

const styles = StyleSheet.create({
  programmeCard: {
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  programmeCardGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  districtBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 4,
  },
  districtBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  dateContainer: {
    width: 56,
    height: 56,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  dateDay: {
    fontSize: 22,
    fontWeight: '800',
    color: '#fff',
  },
  dateMonth: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
    textTransform: 'uppercase',
  },
  programmeInfo: {
    flex: 1,
  },
  programmeType: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  programmeTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  programmeTime: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
  },
  programmeArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default ProgrammeCard;