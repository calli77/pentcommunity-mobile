import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  SafeAreaView,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getTypeIcon } from './config';

const TypePickerModal = ({
  visible,
  typeList,
  typeProgramme,
  onTypeChange,
  onClose,
}) => {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Type de programme</Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close-circle" size={32} color="#999" />
          </TouchableOpacity>
        </View>

        <FlatList
          data={typeList}
          keyExtractor={(item) => item.IdType}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.typeItem,
                typeProgramme === item.IdType && styles.typeItemSelected
              ]}
              onPress={() => onTypeChange(item.IdType)}
            >
              <View style={styles.typeIcon}>
                <Ionicons 
                  name={getTypeIcon(item.IdType)} 
                  size={24} 
                  color={typeProgramme === item.IdType ? '#fff' : '#4376ab'} 
                />
              </View>
              <Text style={[
                styles.typeText,
                typeProgramme === item.IdType && styles.typeTextSelected
              ]}>
                {item.NomType}
              </Text>
              {typeProgramme === item.IdType && (
                <Ionicons name="checkmark-circle" size={24} color="#4376ab" />
              )}
            </TouchableOpacity>
          )}
        />
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  typeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  typeItemSelected: {
    backgroundColor: '#4376ab10',
  },
  typeIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#4376ab15',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  typeText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  typeTextSelected: {
    color: '#4376ab',
    fontWeight: '600',
  },
});

export default TypePickerModal;