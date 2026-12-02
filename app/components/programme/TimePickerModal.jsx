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
import { generateTimeSlots } from './config';

const TimePickerModal = ({
  visible,
  timeType,
  heureDebut,
  heureFin,
  setHeureDebut,
  setHeureFin,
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
          <Text style={styles.modalTitle}>
            {timeType === 'debut' ? 'Heure de début' : 'Heure de fin'}
          </Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close-circle" size={32} color="#999" />
          </TouchableOpacity>
        </View>

        <FlatList
          data={generateTimeSlots()}
          keyExtractor={(item) => item}
          numColumns={4}
          renderItem={({ item }) => {
            const isSelected = timeType === 'debut' ? heureDebut === item : heureFin === item;
            return (
              <TouchableOpacity
                style={[styles.timeSlot, isSelected && styles.timeSlotSelected]}
                onPress={() => {
                  if (timeType === 'debut') {
                    setHeureDebut(item);
                  } else {
                    setHeureFin(item);
                  }
                  onClose();
                }}
              >
                <Text style={[styles.timeSlotText, isSelected && styles.timeSlotTextSelected]}>
                  {item}
                </Text>
              </TouchableOpacity>
            );
          }}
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
  timeSlot: {
    flex: 1,
    margin: 4,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
  },
  timeSlotSelected: {
    backgroundColor: '#4376ab',
  },
  timeSlotText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  timeSlotTextSelected: {
    color: '#fff',
  },
});

export default TimePickerModal;