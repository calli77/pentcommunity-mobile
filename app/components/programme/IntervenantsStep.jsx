import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import { SECTIONS_CONFIG, getFieldLabel, getFieldIcon } from './config';

const IntervenantsStep = ({
  typeProgramme,
  showAdvancedFields,
  fields,
  membres,
  setShowMemberPicker,
  countFilledFields,
}) => {
  const { total, filled } = countFilledFields();
  const isSainteCene = parseInt(typeProgramme) === 3;

  const getMemberName = (id) => {
    const membre = membres.find(m => m.IdMembre === id);
    return membre ? `${membre.Statut} ${membre.PrenomMembre} ${membre.NomMembre}` : '';
  };

  return (
    <Animatable.View animation="fadeInUp" duration={500}>
      {/* Barre de progression */}
      <View style={styles.progressCard}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressTitle}>Intervenants assignés</Text>
          <Text style={styles.progressCount}>{filled}/{total}</Text>
        </View>
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBarFill, { width: `${(filled/total)*100}%` }]} />
        </View>
      </View>

      {/* Sections par catégorie */}
      {Object.entries(SECTIONS_CONFIG).map(([sectionKey, section]) => {
        if (section.conditionalDisplay && !showAdvancedFields.sainte_cene) {
          return null;
        }
        
        const visibleFields = section.fields.filter(f => showAdvancedFields[f]);
        if (visibleFields.length === 0) return null;

        return (
          <View key={sectionKey} style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={[styles.sectionIcon, { backgroundColor: `${section.color}15` }]}>
                <Ionicons name={section.icon} size={20} color={section.color} />
              </View>
              <Text style={styles.sectionTitle}>{section.title}</Text>
            </View>

            {visibleFields.map((fieldKey) => (
              <TouchableOpacity
                key={fieldKey}
                style={styles.fieldButton}
                onPress={() => setShowMemberPicker(fieldKey)}
              >
                <View style={styles.fieldLeft}>
                  <View style={[styles.fieldIcon, { backgroundColor: `${section.color}10` }]}>
                    <Ionicons name={getFieldIcon(fieldKey)} size={16} color={section.color} />
                  </View>
                  <View>
                    <Text style={styles.fieldLabel}>{getFieldLabel(fieldKey, isSainteCene)}</Text>
                    {fields[fieldKey] ? (
                      <Text style={styles.fieldValue}>{getMemberName(fields[fieldKey])}</Text>
                    ) : (
                      <Text style={styles.fieldPlaceholder}>Sélectionner un membre</Text>
                    )}
                  </View>
                </View>
                {fields[fieldKey] ? (
                  <View style={styles.fieldCheck}>
                    <Ionicons name="checkmark-circle" size={22} color="#27ae60" />
                  </View>
                ) : (
                  <Ionicons name="add-circle-outline" size={22} color="#ccc" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        );
      })}
    </Animatable.View>
  );
};

const styles = StyleSheet.create({
  progressCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  progressTitle: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  progressCount: {
    fontSize: 14,
    color: '#4376ab',
    fontWeight: '700',
  },
  progressBarBg: {
    height: 6,
    backgroundColor: '#eee',
    borderRadius: 3,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#4376ab',
    borderRadius: 3,
  },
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
  fieldButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  fieldLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  fieldIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  fieldValue: {
    fontSize: 13,
    color: '#4376ab',
    marginTop: 2,
  },
  fieldPlaceholder: {
    fontSize: 13,
    color: '#999',
    marginTop: 2,
  },
  fieldCheck: {
    marginLeft: 8,
  },
});

export default IntervenantsStep;