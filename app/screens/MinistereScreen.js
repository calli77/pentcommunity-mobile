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
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Components
import Header from '../components/ministere/Header';
import LeaderCard, { LeaderCardCompact } from '../components/ministere/LeaderCard';
import ViewToggle from '../components/ministere/ViewToggle';
import DetailsButton from '../components/ministere/DetailsButton';
import EmptyState from '../components/ministere/EmptyState';

// Config
import { COLORS } from '../components/ministere/config';
import { id } from 'date-fns/locale';

const MinistereScreen = ({ route, navigation }) => {
  const [leaders, setLeaders] = useState([]);
  const [user, setUser] = useState(null);
  const [isMember, setIsMember] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // 'list' ou 'grid'

  const { idMinistere, nomMinistere,idEglise } = route.params;

  useEffect(() => {
    loadInitialData();
  }, [idMinistere]);

  useEffect(() => {
    if (user) {
      verifMember();
    }
  }, [user]);

  const loadInitialData = async () => {
    setIsLoading(true);
    await Promise.all([
      fetchLeaders(),
      loadUserData()
    ]);
    setIsLoading(false);
  };

  const fetchLeaders = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/Api/leaderMinistere.php?idMinistere=${idMinistere}`
      );
      setLeaders(response.data || []);
    } catch (error) {
      console.error('Erreur lors de la récupération des leaders:', error);
      setLeaders([]);
    }
  };
  const loadUserData = async () => {
    try {
      const userJson = await AsyncStorage.getItem('user');
      if (userJson) {
        const userData = JSON.parse(userJson);
        setUser(Array.isArray(userData) ? userData[0] : userData);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des données utilisateur:', error);
    }
  };

  const verifMember = async () => {
    if (!user?.IdMembre) return;

    try {
      const response = await axios.get(
        `${API_URL}/Api/membreMinistere.php?idMinistere=${idMinistere}&idMembre=${user.IdMembre}`
      );
      setIsMember(response.data !== 0 && response.data !== '0');
    } catch (error) {
      console.error('Erreur lors de la vérification du membre:', error);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchLeaders();
    setRefreshing(false);
  }, [idMinistere]);

  const handleEditMembers = () => {
    navigation.navigate('Analyse', { idMinistere });
  };
  const renderLeaderList = ({ item, index }) => (
    <LeaderCard 
      item={item} 
      index={index} 
      navigation={navigation} 
    />
  );

  const renderLeaderGrid = ({ item, index }) => (
    <LeaderCardCompact 
      item={item} 
      index={index} 
      navigation={navigation} 
    />
  );

  console.log(user)
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      
      <FlatList
        data={leaders}
        renderItem={viewMode === 'list' ? renderLeaderList : renderLeaderGrid}
        keyExtractor={(item, index) => item.IdMembre?.toString() || index.toString()}
        numColumns={viewMode === 'grid' ? 2 : 1}
        key={viewMode} // Force re-render when viewMode changes
        columnWrapperStyle={viewMode === 'grid' ? styles.gridRow : undefined}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
        ListHeaderComponent={
          <>
            <Header
              nomMinistere={nomMinistere}
              leadersCount={leaders.length}
              navigation={navigation}
              onRefresh={onRefresh}
            />
            <ViewToggle 
              viewMode={viewMode} 
              setViewMode={setViewMode} 
            />
          </>
        }
        ListFooterComponent={
          user && (user.Droit == 4 || leaders.some(leader => leader.IdMembre === user.IdMembre) || (["Pasteur", "Ancien"].includes(user.Statut) && user.IdEglise == idEglise )) ? (
            <DetailsButton
              user={user}
              isMember={isMember}
              onPress={handleEditMembers}
            />
          ) : null
        }
        
        ListEmptyComponent={<EmptyState />}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    marginTop: StatusBar.currentHeight || 0,

  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingBottom: 20,
  },
  gridRow: {
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
});

export default MinistereScreen;