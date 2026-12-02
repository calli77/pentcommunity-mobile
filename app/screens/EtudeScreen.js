import { API_URL } from '../config/api';
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
  Text,
} from 'react-native';
import axios from 'axios';

// Components
import Header from '../components/etude/Header';
import EtudeCard from '../components/etude/EtudeCard';
import MiniPlayer from '../components/etude/MiniPlayer';

// Context
import { useAudio } from '../context/AudioContext';

// Config
import { COLORS } from '../components/etude/config';

const EtudeScreen = ({ navigation }) => {
  const [etudes, setEtudes] = useState([]);
  const [filteredEtudes, setFilteredEtudes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [sortOrder, setSortOrder] = useState('desc');

  // Audio Context
  const { 
    currentEtude, 
    isPlaying, 
    position, 
    duration,
    playEtude,
    togglePlayPause, 
    stopAndClose 
  } = useAudio();

  // Stats calculées
  const totalDuration = etudes.reduce((acc, e) => acc + (parseInt(e.Duree) || 0), 0);
  const eglisesCount = [...new Set(etudes.map(e => e.IdEglise).filter(Boolean))].length;

  useEffect(() => {
    fetchEtudes();
  }, []);

  useEffect(() => {
    filterEtudes();
  }, [searchQuery, etudes, activeCategory, sortOrder]);

  const fetchEtudes = async () => {
    try {
      const response = await axios.get(`${API_URL}/Api/etude.php`);
      setEtudes(response.data || []);
      setFilteredEtudes(response.data || []);
    } catch (error) {
      console.error('Erreur lors de la récupération des études:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const filterEtudes = () => {
    let filtered = [...etudes];

    // Filtrer par recherche
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(etude => 
        etude.Theme?.toLowerCase().includes(query) ||
        etude.NomEglise?.toLowerCase().includes(query) ||
        etude.NomMinistere?.toLowerCase().includes(query) ||
        etude.Description?.toLowerCase().includes(query)
      );
    }

    // Filtrer par catégorie
    switch (activeCategory) {
      case 'recent':
        filtered = filtered.sort((a, b) => {
          const dateA = new Date(a.DateÉtude || 0);
          const dateB = new Date(b.DateÉtude || 0);
          return dateB - dateA;
        }).slice(0, 10);
        break;
      case 'popular':
        break;
      case 'saved':
        break;
      default:
        filtered = filtered.sort((a, b) => {
          const dateA = new Date(a.DateÉtude || 0);
          const dateB = new Date(b.DateÉtude || 0);
          return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
        });
        break;
    }

    setFilteredEtudes(filtered);
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchEtudes();
  }, []);

  const handleSortPress = () => {
    setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc');
  };

  const handleEtudePress = (etude) => {
    const currentIndex = filteredEtudes.findIndex(e => e.IdÉtude === etude.IdÉtude);
    
    // Lancer l'audio via le context
    playEtude(etude, filteredEtudes, currentIndex >= 0 ? currentIndex : 0);
    
    // Naviguer vers le player
    navigation.navigate('ModalStack', {
      screen: 'Player',
    });
  };

  const handleMiniPlayerPress = () => {
    navigation.navigate('ModalStack', {
      screen: 'Player',
    });
  };

  const renderEtude = ({ item, index }) => (
    <EtudeCard
      item={item}
      index={index}
      onPress={handleEtudePress}
      isPlaying={isPlaying}
      currentEtudeId={currentEtude?.IdÉtude}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>🎧</Text>
      <Text style={styles.emptyTitle}>Aucune prédication trouvée</Text>
      <Text style={styles.emptySubtitle}>
        {searchQuery ? 'Essayez une autre recherche' : 'Les prédications apparaîtront ici'}
      </Text>
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor="transparent"
          translucent
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Chargement des prédications...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent
      />
      
      <FlatList
        data={filteredEtudes}
        renderItem={renderEtude}
        keyExtractor={(item) => item.IdÉtude?.toString() || Math.random().toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.listContent,
          currentEtude && { paddingBottom: 100 }
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
        ListHeaderComponent={
          <Header
            etudes={etudes}
            etudesCount={etudes.length}
            totalDuration={totalDuration}
            eglisesCount={eglisesCount}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            activeCategory={activeCategory}
            setActiveCategory={setActiveCategory}
            sortOrder={sortOrder}
            onSortPress={handleSortPress}
            onEtudePress={handleEtudePress}
            navigation={navigation}
          />
        }
        ListEmptyComponent={renderEmptyState}
      />

      {/* Mini Player */}
      <MiniPlayer
        currentEtude={currentEtude}
        isPlaying={isPlaying}
        position={position}
        duration={duration}
        onPlayPause={togglePlayPause}
        onPress={handleMiniPlayerPress}
        onClose={stopAndClose}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: StatusBar.currentHeight || 0,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: COLORS.textLight,
  },
  listContent: {
    paddingBottom: 20,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
});

export default EtudeScreen;