import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Animatable from 'react-native-animatable';

const AnnoncesStep = ({
  fields,
  setFields,
  ministere,
  visibleDateProgramme,
  heureDebut,
  heureFin,
  countFilledFields,
  lienConnexion,
}) => {
  return (
    <Animatable.View animation="fadeInUp" duration={500}>
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={[styles.sectionIcon, { backgroundColor: '#e74c3c15' }]}>
            <Ionicons name="megaphone" size={20} color="#e74c3c" />
          </View>
          <Text style={styles.sectionTitle}>Annonces spéciales</Text>
        </View>
        
        <TextInput
          style={styles.textArea}
          placeholder="Renseignez les annonces du programme..."
          placeholderTextColor="#999"
          multiline
          numberOfLines={6}
          value={fields.annonce}
          onChangeText={(text) => setFields({ ...fields, annonce: text })}
          textAlignVertical="top"
        />
        
        <Text style={styles.textAreaHint}>
          <Ionicons name="information-circle" size={14} color="#999" /> 
          {' '}Ces annonces seront affichées sur le programme
        </Text>
      </View>

      {/* Résumé */}
      <View style={styles.summaryCard}>
        <LinearGradient
          colors={['#4376ab', '#357abd']}
          style={styles.summaryGradient}
        >
          <Text style={styles.summaryTitle}>📋 Résumé du programme</Text>
          
          <View style={styles.summaryRow}>
            <Ionicons name="business" size={18} color="rgba(255,255,255,0.8)" />
            <Text style={styles.summaryText}>
              {ministere === 'District' ? 'Programme du District' : 'Programme de l\'Assemblée locale'}
            </Text>
          </View>
          
          <View style={styles.summaryRow}>
            <Ionicons name="calendar" size={18} color="rgba(255,255,255,0.8)" />
            <Text style={styles.summaryText}>
              {visibleDateProgramme || 'Date non définie'}
            </Text>
          </View>
          
          <View style={styles.summaryRow}>
            <Ionicons name="time" size={18} color="rgba(255,255,255,0.8)" />
            <Text style={styles.summaryText}>
              {heureDebut && heureFin ? `${heureDebut} - ${heureFin}` : 'Horaires non définis'}
            </Text>
          </View>
          
          <View style={styles.summaryRow}>
            <Ionicons name="people" size={18} color="rgba(255,255,255,0.8)" />
            <Text style={styles.summaryText}>
              {countFilledFields().filled} intervenants assignés
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <Ionicons name="videocam" size={18} color="rgba(255,255,255,0.8)" />
            <Text style={styles.summaryText}>
              {lienConnexion ? 'Lien de connexion ajouté ✓' : 'Pas de lien de connexion'}
            </Text>
          </View>
        </LinearGradient>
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
  textArea: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: '#333',
    minHeight: 120,
    borderWidth: 1,
    borderColor: '#eee',
  },
  textAreaHint: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
  },
  summaryCard: {
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 8,
  },
  summaryGradient: {
    padding: 20,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  summaryText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
  },
});

export default AnnoncesStep;