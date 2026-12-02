import { API_URL } from '../config/api';
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  StatusBar,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';


// Components
import Header from '../components/eglise/Header';
import ProgrammeCard from '../components/eglise/ProgrammeCard';
import MinistereCard from '../components/eglise/MinistereCard';
import SectionHeader from '../components/eglise/SectionHeader';
import FilterTabs from '../components/eglise/FilterTabs';
import EmptyState from '../components/eglise/EmptyState';
import AddProgrammeButton from '../components/eglise/AddProgrammeButton';

// Config
import { COLORS, getFilteredProgrammes } from '../components/eglise/config';

const EgliseScreen = ({ route, navigation }) => {
  const [programmes, setProgrammes] = useState([]);
  const [ministeresL, setMinistereL] = useState([]);
  const [ministeresD, setMinistereD] = useState([]);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('tous');
  const scrollRef = useRef(null);

  const eglise = route.params?.eglise;

  useEffect(() => {
    fetchUserData();
  }, []);

  useEffect(() => {
    if (eglise?.IdEglise) {
      fetchChurchData();
    }
  }, [eglise?.IdEglise]);

  const fetchUserData = async () => {
    try {
      const userJson = await AsyncStorage.getItem('user');
      let userData = JSON.parse(userJson);

      if (!userData) return;

      if (Array.isArray(userData)) {
        userData = userData[0];
      }

      const majUser = await axios.get(
        `${API_URL}/Api/membre.php?idMembre=${userData.IdMembre}`
      );

      await AsyncStorage.setItem('user', JSON.stringify(majUser.data[0]));
      setUser(Array.isArray(majUser.data) ? majUser.data[0] : majUser.data);
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const fetchChurchData = async () => {
    if (!eglise?.IdEglise) {
      Alert.alert(
        'Erreur',
        'Aucune église sélectionnée.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
      return;
    }

    setIsLoading(true);
    const idEglise = eglise.IdEglise;

    try {
      const [programmesRes, ministereLRes, ministereDRes] = await Promise.all([
        axios.get(`${API_URL}/Api/programme.php?idEglise=${idEglise}`),
        axios.get(`${API_URL}/Api/ministerelist.php?type=locaux&idEglise=${idEglise}`),
        axios.get(`${API_URL}/Api/ministerelist.php?type=district&idEglise=${idEglise}`)
      ]);

      setProgrammes(programmesRes.data || []);
      setMinistereL(ministereLRes.data || []);
      setMinistereD(ministereDRes.data || []);
    } catch (error) {
      console.error('Erreur lors de la récupération des données:', error);
      Alert.alert('Erreur', 'Impossible de charger les données');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchChurchData();
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    );
  }

  const filteredProgrammes = getFilteredProgrammes(programmes, activeTab);
  
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
      >
        {/* Header */}
        <Header
          eglise={eglise}
          programmesCount={programmes.length}
          ministeresCount={ministeresL.length + ministeresD.length}
          user={user}
          navigation={navigation}
          onRefresh={onRefresh}
        />

        {/* Section Programmes */}
        <View style={styles.section}>
          <SectionHeader 
            title="Programmes à venir" 
            icon="calendar" 
            count={programmes.length}
            delay={100}
          />

          <FilterTabs 
            activeTab={activeTab} 
            setActiveTab={setActiveTab} 
          />

          {filteredProgrammes.length > 0 ? (
            <View style={styles.programmesList}>
              {filteredProgrammes.slice(0, 6).map((item, index) => (
                <ProgrammeCard 
                  key={item.IdProgramme} 
                  item={item} 
                  index={index}
                  navigation={navigation}
                />
              ))}
              
              {filteredProgrammes.length > 6 && (
                <TouchableOpacity style={styles.showMoreBtn}>
                  <Text style={styles.showMoreText}>
                    Voir les {filteredProgrammes.length - 6} autres programmes
                  </Text>
                  <Ionicons name="chevron-down" size={16} color={COLORS.primary} />
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <EmptyState message="Aucun programme à venir" icon="calendar-outline" />
          )}
        </View>

        {/* Section Ministères Locaux */}
        <View style={styles.section}>
          <SectionHeader 
            title="Ministères locaux" 
            icon="home" 
            count={ministeresL.length}
            delay={200}
          />

          {ministeresL.length > 0 ? (
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={ministeresL}
              renderItem={({ item, index }) => (
                <MinistereCard 
                  item={item} 
                  index={index} 
                  type="local"
                  navigation={navigation}
                />
              )}
              keyExtractor={item => item.IdMinistere.toString()}
              contentContainerStyle={styles.ministeresListContainer}
            />
          ) : (
            <EmptyState message="Aucun ministère local" icon="people-outline" />
          )}
        </View>

        {/* Section Ministères District */}
        <View style={styles.section}>
          <SectionHeader 
            title="Ministères du district" 
            icon="globe" 
            count={ministeresD.length}
            delay={300}
          />

          {ministeresD.length > 0 ? (
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={ministeresD}
              renderItem={({ item, index }) => (
                <MinistereCard 
                  item={item} 
                  index={index} 
                  type="district"
                  navigation={navigation}
                />
              )}
              keyExtractor={item => item.IdMinistere.toString()}
              contentContainerStyle={styles.ministeresListContainer}
            />
          ) : (
            <EmptyState message="Aucun ministère de district" icon="globe-outline" />
          )}
        </View>


        {/* Bouton Ajouter Programme */}
       {((user?.Droit > 0 && user?.IdEglise == eglise?.IdEglise) || user?.Droit > 3) && ( 
          <AddProgrammeButton 
            eglise={eglise} 
            user={user} 
            navigation={navigation} 
          />
        )}

        <View style={{ height: 30 }} />
      </ScrollView>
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
    backgroundColor: COLORS.background,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: COLORS.primary,
    fontWeight: '500',
  },
  section: {
    marginBottom: 24,
  },
  programmesList: {
    paddingHorizontal: 16,
  },
  ministeresListContainer: {
    paddingHorizontal: 16,
  },
  showMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 6,
  },
  showMoreText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },
});

export default EgliseScreen;