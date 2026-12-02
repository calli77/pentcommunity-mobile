import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import FilterChip from './FilterChip';
import { LANGUAGE_FILTERS, TYPE_FILTERS, DEFAULT_FILTERS } from './config';

const { height } = Dimensions.get('window');

const FiltersModal = ({ visible, onClose, filters, onFiltersChange }) => {
  const [tempFilters, setTempFilters] = useState(filters);

  useEffect(() => {
    setTempFilters(filters);
  }, [filters, visible]);

  const toggleLanguage = (langId) => {
    if (langId === 'all') {
      setTempFilters({ ...tempFilters, languages: ['all'] });
    } else {
      let newLanguages = [...tempFilters.languages].filter(l => l !== 'all');
      
      if (newLanguages.includes(langId)) {
        newLanguages = newLanguages.filter(l => l !== langId);
      } else {
        newLanguages.push(langId);
      }
      
      if (newLanguages.length === 0) {
        newLanguages = ['all'];
      }
      
      setTempFilters({ ...tempFilters, languages: newLanguages });
    }
  };

  const toggleType = (typeId) => {
    if (typeId === 'all_types') {
      setTempFilters({ ...tempFilters, types: ['all_types'] });
    } else {
      let newTypes = [...tempFilters.types].filter(t => t !== 'all_types');
      
      if (newTypes.includes(typeId)) {
        newTypes = newTypes.filter(t => t !== typeId);
      } else {
        newTypes.push(typeId);
      }
      
      if (newTypes.length === 0) {
        newTypes = ['all_types'];
      }
      
      setTempFilters({ ...tempFilters, types: newTypes });
    }
  };

  const applyFilters = () => {
    onFiltersChange(tempFilters);
    onClose();
  };

  const resetFilters = () => {
    setTempFilters(DEFAULT_FILTERS);
    onFiltersChange(DEFAULT_FILTERS);
    onClose();
  };

  const hasActiveFilters = !tempFilters.languages.includes('all');

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <TouchableOpacity style={styles.modalBackdrop} onPress={onClose} />
        
        <View style={styles.modalContent}>
          {/* Handle */}
          <View style={styles.modalHandle} />
          
          {/* Header */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filtrer les assemblées</Text>
            <TouchableOpacity onPress={onClose} style={styles.modalCloseButton}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Filtre par type */}
            <View style={styles.filterSection}>
              <View style={styles.filterSectionHeader}>
                <Ionicons name="business" size={20} color="#F59E0B" />
                <Text style={styles.filterSectionTitle}>Type d'assemblée</Text>
              </View>
              <Text style={styles.filterSectionSubtitle}>
                Sélectionne un ou plusieurs types
              </Text>
              
              <View style={styles.filterChipsContainer}>
                {TYPE_FILTERS.map((filter) => (
                  <FilterChip
                    key={filter.id}
                    filter={filter}
                    isActive={
                      filter.id === 'all_types' 
                        ? tempFilters.types.includes('all_types')
                        : tempFilters.types.includes(filter.id)
                    }
                    onPress={() => toggleType(filter.id)}
                  />
                ))}
              </View>
            </View>

            {/* Filtre par langue */}
            <View style={styles.filterSection}>
              <View style={styles.filterSectionHeader}>
                <Ionicons name="language" size={20} color="#4376ab" />
                <Text style={styles.filterSectionTitle}>Langue du culte</Text>
              </View>
              <Text style={styles.filterSectionSubtitle}>
                Sélectionne une ou plusieurs langues
              </Text>
              
              <View style={styles.filterChipsContainer}>
                {LANGUAGE_FILTERS.map((filter) => (
                  <FilterChip
                    key={filter.id}
                    filter={filter}
                    isActive={
                      filter.id === 'all' 
                        ? tempFilters.languages.includes('all')
                        : tempFilters.languages.includes(filter.id)
                    }
                    onPress={() => toggleLanguage(filter.id)}
                  />
                ))}
              </View>
            </View>

            {/* Info */}
            <View style={styles.filterInfo}>
              <Ionicons name="information-circle-outline" size={18} color="#666" />
              <Text style={styles.filterInfoText}>
                La recherche trouvera l'assemblée la plus proche correspondant à tes critères
              </Text>
            </View>
          </ScrollView>

          {/* Boutons d'action */}
          <View style={styles.modalActions}>
            <TouchableOpacity 
              style={styles.resetButton}
              onPress={resetFilters}
            >
              <Ionicons name="refresh" size={18} color="#666" />
              <Text style={styles.resetButtonText}>Réinitialiser</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.applyButton}
              onPress={applyFilters}
            >
              <Text style={styles.applyButtonText}>Appliquer</Text>
              {hasActiveFilters && (
                <View style={styles.filterBadge}>
                  <Text style={styles.filterBadgeText}>
                    {tempFilters.languages.length}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    maxHeight: height * 0.7,
  },
  modalHandle: {
    width: 40,
    height: 5,
    backgroundColor: '#ddd',
    borderRadius: 3,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  modalCloseButton: {
    padding: 4,
  },
  filterSection: {
    paddingVertical: 20,
  },
  filterSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  filterSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  filterSectionSubtitle: {
    fontSize: 13,
    color: '#666',
    marginBottom: 16,
  },
  filterChipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  filterInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    marginTop: 10,
  },
  filterInfoText: {
    flex: 1,
    fontSize: 13,
    color: '#666',
    marginLeft: 10,
    lineHeight: 18,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  resetButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: '#f5f5f5',
  },
  resetButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#666',
    marginLeft: 6,
  },
  applyButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: '#4376ab',
  },
  applyButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  filterBadge: {
    marginLeft: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  filterBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#fff',
  },
});

export default FiltersModal;
