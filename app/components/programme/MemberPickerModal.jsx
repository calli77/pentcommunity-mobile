import { API_URL } from '../../config/api';
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  SafeAreaView,
  TextInput,
  FlatList,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getFieldLabel } from './config';

const MemberPickerModal = ({
  visible,
  fieldKey,
  membres,
  fields,
  setFields,
  searchMember,
  setSearchMember,
  onClose,
  typeProgramme,
}) => {
  const filteredMembres = membres.filter(m => 
    `${m.PrenomMembre} ${m.NomMembre}`.toLowerCase().includes(searchMember.toLowerCase()) ||
    m.Statut?.toLowerCase().includes(searchMember.toLowerCase())
  );

  const isSainteCene = parseInt(typeProgramme) === 3;

  // Composant Avatar avec photo ou initiales
  const MemberAvatar = ({ membre }) => {
    if (membre.PP && membre.PP.trim() !== '') {
      return (
        <Image
          source={{ uri: `${API_URL}/PhotoProfil/${membre.PP}` }}
          style={styles.memberAvatarImage}
        />
      );
    }
    
    return (
      <View style={styles.memberAvatar}>
        <Text style={styles.memberAvatarText}>
          {membre.PrenomMembre?.charAt(0)}{membre.NomMembre?.charAt(0)}
        </Text>
      </View>
    );
  };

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
            {fieldKey && getFieldLabel(fieldKey, isSainteCene)}
          </Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close-circle" size={32} color="#999" />
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#999" />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher un membre..."
            placeholderTextColor="#999"
            value={searchMember}
            onChangeText={setSearchMember}
          />
          {searchMember.length > 0 && (
            <TouchableOpacity onPress={() => setSearchMember('')}>
              <Ionicons name="close-circle" size={20} color="#999" />
            </TouchableOpacity>
          )}
        </View>

        <FlatList
          data={filteredMembres}
          keyExtractor={(item) => item.IdMembre}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.memberItem,
                fields[fieldKey] === item.IdMembre && styles.memberItemSelected
              ]}
              onPress={() => {
                setFields({ ...fields, [fieldKey]: item.IdMembre });
                onClose();
                setSearchMember('');
              }}
            >
              <MemberAvatar membre={item} />
              <View style={styles.memberInfo}>
                <Text style={styles.memberName}>
                  {item.PrenomMembre} {item.NomMembre}
                </Text>
                <Text style={styles.memberStatus}>{item.Statut}</Text>
              </View>
              {fields[fieldKey] === item.IdMembre && (
                <Ionicons name="checkmark-circle" size={24} color="#4376ab" />
              )}
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.emptyList}>
              <Ionicons name="people-outline" size={48} color="#ccc" />
              <Text style={styles.emptyText}>Aucun membre trouvé</Text>
            </View>
          }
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    margin: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#333',
  },
  memberItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  memberItemSelected: {
    backgroundColor: '#4376ab10',
  },
  memberAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#4376ab',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  memberAvatarImage: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
  },
  memberAvatarText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  memberStatus: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  emptyList: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 15,
    color: '#999',
    marginTop: 12,
  },
});

export default MemberPickerModal;