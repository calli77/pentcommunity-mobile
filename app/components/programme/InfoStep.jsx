import React from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Animatable from 'react-native-animatable';
import { getTypeIcon } from './config';

const InfoStep = ({
  ministere,
  setMinistere,
  typeProgramme,
  setShowTypePicker,
  typeList,
  visibleDateProgramme,
  setShowDatePicker,
  heureDebut,
  heureFin,
  setShowTimePicker,
  lienConnexion,
  setLienConnexion,
}) => {
  const getTypeName = () => {
    const type = typeList.find(t => t.IdType === typeProgramme);
    return type?.NomType || 'Sélectionner un type';
  };

  return (
    <Animatable.View animation="fadeInUp" duration={500}>
      {/* Niveau du programme */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={[styles.sectionIcon, { backgroundColor: '#e74c3c15' }]}>
            <Ionicons name="business" size={20} color="#e74c3c" />
          </View>
          <Text style={styles.sectionTitle}>Niveau du programme</Text>
        </View>
        
        <View style={styles.ministereToggle}>
          <TouchableOpacity
            style={[
              styles.ministereOption,
              ministere === 'assemblee' && styles.ministereOptionActive
            ]}
            onPress={() => setMinistere('assemblee')}
          >
            {ministere === 'assemblee' && (
              <LinearGradient
                colors={['#4376ab', '#357abd']}
                style={StyleSheet.absoluteFill}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              />
            )}
            <Ionicons 
              name="home" 
              size={20} 
              color={ministere === 'assemblee' ? '#fff' : '#666'} 
            />
            <Text style={[
              styles.ministereOptionText,
              ministere === 'assemblee' && styles.ministereOptionTextActive
            ]}>
              Assemblée locale
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.ministereOption,
              ministere === 'District' && styles.ministereOptionActive
            ]}
            onPress={() => setMinistere('District')}
          >
            {ministere === 'District' && (
              <LinearGradient
                colors={['#4376ab', '#357abd']}
                style={StyleSheet.absoluteFill}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              />
            )}
            <Ionicons 
              name="globe" 
              size={20} 
              color={ministere === 'District' ? '#fff' : '#666'} 
            />
            <Text style={[
              styles.ministereOptionText,
              ministere === 'District' && styles.ministereOptionTextActive
            ]}>
              District
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Type de programme */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={[styles.sectionIcon, { backgroundColor: '#4376ab15' }]}>
            <Ionicons name="layers" size={20} color="#4376ab" />
          </View>
          <Text style={styles.sectionTitle}>Type de programme</Text>
        </View>
        
        <TouchableOpacity 
          style={styles.selectButton}
          onPress={() => setShowTypePicker(true)}
        >
          <View style={styles.selectContent}>
            <Ionicons name={getTypeIcon(typeProgramme)} size={24} color="#4376ab" />
            <Text style={styles.selectText}>{getTypeName()}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>
      </View>

      {/* Date */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={[styles.sectionIcon, { backgroundColor: '#27ae6015' }]}>
            <Ionicons name="calendar" size={20} color="#27ae60" />
          </View>
          <Text style={styles.sectionTitle}>Date du programme</Text>
        </View>
        
        <TouchableOpacity 
          style={styles.selectButton}
          onPress={() => setShowDatePicker(true)}
        >
          <View style={styles.selectContent}>
            <Ionicons name="calendar-outline" size={24} color="#27ae60" />
            <Text style={[styles.selectText, !visibleDateProgramme && styles.placeholderText]}>
              {visibleDateProgramme || 'Choisir une date'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>
      </View>

      {/* Horaires */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={[styles.sectionIcon, { backgroundColor: '#9b59b615' }]}>
            <Ionicons name="time" size={20} color="#9b59b6" />
          </View>
          <Text style={styles.sectionTitle}>Horaires</Text>
        </View>
        
        <View style={styles.timeRow}>
          <TouchableOpacity 
            style={[styles.timeButton, { flex: 1, marginRight: 8 }]}
            onPress={() => setShowTimePicker('debut')}
          >
            <Text style={styles.timeLabel}>Début</Text>
            <Text style={[styles.timeValue, !heureDebut && styles.placeholderText]}>
              {heureDebut || '--:--'}
            </Text>
          </TouchableOpacity>
          
          <View style={styles.timeSeparator}>
            <Ionicons name="arrow-forward" size={20} color="#ccc" />
          </View>
          
          <TouchableOpacity 
            style={[styles.timeButton, { flex: 1, marginLeft: 8 }]}
            onPress={() => setShowTimePicker('fin')}
          >
            <Text style={styles.timeLabel}>Fin</Text>
            <Text style={[styles.timeValue, !heureFin && styles.placeholderText]}>
              {heureFin || '--:--'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Lien de connexion */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={[styles.sectionIcon, { backgroundColor: '#2980b915' }]}>
            <Ionicons name="videocam" size={20} color="#2980b9" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.sectionTitle}>Lien de connexion</Text>
            <Text style={styles.sectionSubtitle}>Pour suivre le culte en ligne</Text>
          </View>
        </View>
        
        <View style={styles.linkInputContainer}>
          <Ionicons name="link" size={20} color="#2980b9" style={{ marginRight: 10 }} />
          <TextInput
            style={styles.linkInput}
            placeholder="https://zoom.us/j/... ou lien YouTube"
            placeholderTextColor="#999"
            value={lienConnexion}
            onChangeText={setLienConnexion}
            keyboardType="url"
            autoCapitalize="none"
            autoCorrect={false}
          />
          {lienConnexion !== '' && (
            <TouchableOpacity onPress={() => setLienConnexion('')}>
              <Ionicons name="close-circle" size={20} color="#ccc" />
            </TouchableOpacity>
          )}
        </View>

        <Text style={styles.linkHint}>
          <Ionicons name="information-circle" size={13} color="#999" />
          {' '}Zoom, YouTube, Microsoft Teams, Google Meet...
        </Text>
      </View>
    </Animatable.View>
  );
};

const styles = StyleSheet.create({
  sectionCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#eee',
  },
  selectContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  selectText: {
    fontSize: 15,
    color: '#333',
    fontWeight: '500',
  },
  placeholderText: {
    color: '#999',
  },
  ministereToggle: {
    flexDirection: 'row',
    gap: 12,
  },
  ministereOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#eee',
    overflow: 'hidden',
  },
  ministereOptionActive: {
    borderColor: '#4376ab',
  },
  ministereOptionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  ministereOptionTextActive: {
    color: '#fff',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeButton: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#eee',
  },
  timeLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  timeValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  timeSeparator: {
    paddingHorizontal: 8,
  },
  linkInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#eee',
  },
  linkInput: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    padding: 0,
  },
  linkHint: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
  },
});

export default InfoStep;