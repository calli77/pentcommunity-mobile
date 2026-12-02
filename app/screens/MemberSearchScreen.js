import { API_URL } from '../config/api';
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, Image, StyleSheet, ActivityIndicator } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

const MemberSearchScreen = ({ navigation }) => {
  const [query, setQuery] = useState('');
  const [members, setMembers] = useState([]);
  const [filteredMembers, setFilteredMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchMembers = async () => {
    try {
      const response = await axios.get(`${API_URL}/Api/membrelist.php`);
      setMembers(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching members:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleSearch = (text) => {
    setQuery(text);
    if (text.trim() === '') {
      setFilteredMembers([]);
    } else {
      const filteredData = members.filter((item) => 
        item.Pseudo.toLowerCase().includes(text.toLowerCase()) ||
        item.PrenomMembre.toLowerCase().includes(text.toLowerCase()) ||
        item.Statut.toLowerCase().includes(text.toLowerCase()) ||
        item.NomMembre.toLowerCase().includes(text.toLowerCase())
      );
      setFilteredMembers(filteredData);
    }
  };

  const handleMembrePress = (idMembre) => {
    navigation.navigate('ModalStack', { screen: 'Membre', params: { idMembre } });
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchMembers();
    setRefreshing(false);
  };

  const renderMemberItem = ({ item, index }) => (
    <Animatable.View
      animation="fadeInUp"
      delay={index * 50}
      duration={500}
    >
      <TouchableOpacity 
        onPress={() => handleMembrePress(item.IdMembre)} 
        activeOpacity={0.7}
        style={[
          styles.itemContainer,
          item.Position == 1 && styles.goldContainer
        ]}
      >
        <View style={styles.memberInfoContainer}>
          <Image
            source={
              item.PP
                ? { uri: `${API_URL}/PhotoProfil/${item.PP}` }
                : { uri: `${API_URL}/PhotoProfil/user.png` }
            }
            style={styles.profilePic}
          />
          <View style={styles.textContainer}>
            <Text style={styles.nameText}>
              {item.Statut} {item.PrenomMembre}
            </Text>
            <Text style={styles.pseudoText}>{item.Pseudo}</Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={24} color="#4376ab" />
      </TouchableOpacity>
    </Animatable.View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4376ab" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Recherche de Membre</Text>
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#4376ab" style={styles.searchIcon} />
        <TextInput
          style={styles.searchBar}
          placeholder="Rechercher un membre..."
          placeholderTextColor="#888"
          value={query}
          onChangeText={handleSearch}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => handleSearch('')}>
            <Ionicons name="close-circle" size={20} color="#888" />
          </TouchableOpacity>
        )}
      </View>
      <FlatList
        style={styles.flatList}
        data={filteredMembers}
        renderItem={renderMemberItem}
        keyExtractor={(item) => item.IdMembre.toString()}
        showsVerticalScrollIndicator={false}
        onRefresh={onRefresh}
        refreshing={refreshing}
        ListEmptyComponent={
          query.length > 0 ? (
            <Text style={styles.emptyText}>Aucun membre trouvé</Text>
          ) : null
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f2f2',
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f2f2f2',
  },
  title: {
    fontSize: 28,
    color: '#333',
    textAlign: 'center',
    marginBottom: 24,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 20,
    height: 50,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchBar: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    color: '#333',
  },
  flatList: {
    flex: 1,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  goldContainer: {
    backgroundColor: '#fff7e6',
    borderWidth: 1,
    borderColor: 'gold',
  },
  memberInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  profilePic: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginRight: 16,
  },
  textContainer: {
    flex: 1,
  },
  nameText: {
    fontSize: 18,
    color: '#333',
    marginBottom: 4,
  },
  pseudoText: {
    fontSize: 14,
    color: '#4376ab',
  },
  emptyText: {
    textAlign: 'center',
    color: '#888',
    fontSize: 16,
    marginTop: 32,
  },
});

export default MemberSearchScreen;