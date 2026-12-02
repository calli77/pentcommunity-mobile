import { API_URL } from '../config/api';
import React, { useState, useCallback } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  StatusBar,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';

// Components
import RankingHeader from '../components/bible-challenge/RankingHeader';
import TabBar from '../components/bible-challenge/TabBar';
import Podium from '../components/bible-challenge/Podium';
import RankingItem from '../components/bible-challenge/RankingItem';
import EmptyState from '../components/bible-challenge/EmptyState';
import HiddenRankingState from '../components/bible-challenge/HiddenRankingState';

// Config
import { GRADIENTS, translations, isRankingHidden } from '../components/bible-challenge/config';

const BibleChallengeScreen = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState('individual');
  const [individualRanking, setIndividualRanking] = useState([]);
  const [assemblyRanking, setAssemblyRanking] = useState([]);
  const [individualHidden, setIndividualHidden] = useState(false);
  const [assemblyHidden, setAssemblyHidden] = useState(false);
  const [user, setUser] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedLang, setSelectedLang] = useState('fr');

  // Récupérer les traductions selon la langue sélectionnée
  const t = translations[selectedLang];

  const fetchUser = async () => {
    try {
      const userJson = await AsyncStorage.getItem("user");
      if (userJson) {
        const userData = JSON.parse(userJson);
        setUser(userData);
      }
      
      // Récupérer la langue sauvegardée (partagée avec BibleChallengeHome)
      const savedLang = await AsyncStorage.getItem("challengeLang");
      if (savedLang && (savedLang === 'fr' || savedLang === 'en')) {
        setSelectedLang(savedLang);
      }
    } catch (error) {
      console.error("Error fetching user:", error);
    }
  };

  const fetchRankings = async () => {
    try {
      const [individualRes, assemblyRes] = await Promise.all([
        fetch(`${API_URL}/Api/classementBibleChallenge.php`),
        fetch(`${API_URL}/Api/classementAssemblee.php`)
      ]);
      
      const individualData = await individualRes.json();
      const assemblyData = await assemblyRes.json();
      
      // Vérifier si les classements sont masqués
      if (isRankingHidden(individualData)) {
        setIndividualHidden(true);
        setIndividualRanking([]);
      } else {
        setIndividualHidden(false);
        setIndividualRanking(Array.isArray(individualData) ? individualData : []);
      }
      
      if (isRankingHidden(assemblyData)) {
        setAssemblyHidden(true);
        setAssemblyRanking([]);
      } else {
        setAssemblyHidden(false);
        setAssemblyRanking(Array.isArray(assemblyData) ? assemblyData : []);
      }
    } catch (error) {
      console.error('Error fetching rankings:', error);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchRankings();
    setRefreshing(false);
  }, []);

  const handleLangChange = async (lang) => {
    setSelectedLang(lang);
    // Sauvegarder la langue pour la synchroniser avec BibleChallengeHome
    await AsyncStorage.setItem("challengeLang", lang);
  };

  useFocusEffect(
    useCallback(() => {
      fetchUser();
      fetchRankings();
    }, [])
  );

  const handleItemPress = (item) => {
    if (activeTab === 'individual' && item.IdMembre) {
      navigation.navigate("ModalStack", {
        screen: "Membre",
        params: { idMembre: item.IdMembre },
      });
    }
  };

  // Déterminer si l'onglet actif est masqué
  const isCurrentTabHidden = activeTab === 'individual' ? individualHidden : assemblyHidden;
  const currentData = activeTab === 'individual' ? individualRanking : assemblyRanking;
  const topThree = currentData.slice(0, 3);
  const restData = currentData.slice(3);

  const renderItem = ({ item, index }) => (
    <RankingItem
      item={item}
      index={index}
      onPress={handleItemPress}
      type={activeTab}
      isCurrentUser={activeTab === 'individual' && user && item.IdMembre === user.IdMembre}
      t={t}
    />
  );

  // Contenu à afficher selon l'état
  const renderContent = () => {
    // Si le classement est masqué
    if (isCurrentTabHidden) {
      return <HiddenRankingState t={t} />;
    }

    // Sinon afficher le classement normal
    return (
      <FlatList
        data={restData}
        keyExtractor={(item) => (item.IdMembre || item.IdEglise).toString()}
        renderItem={renderItem}
        ListHeaderComponent={
          topThree.length > 0 ? (
            <Podium
              data={topThree}
              onPress={handleItemPress}
              type={activeTab}
              t={t}
            />
          ) : null
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#fff"
            colors={['#f857a6']}
          />
        }
        ListEmptyComponent={<EmptyState t={t} />}
      />
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f0c29" />
      
      <LinearGradient colors={GRADIENTS.background} style={styles.gradient}>
        {/* Header */}
        <RankingHeader
          navigation={navigation}
          selectedLang={selectedLang}
          onLangChange={handleLangChange}
          t={t}
        />

        {/* Onglets */}
        <TabBar 
          activeTab={activeTab} 
          onTabPress={setActiveTab} 
          t={t} 
        />

        {/* Contenu (classement ou message masqué) */}
        {renderContent()}
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0c29',
  },
  gradient: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
});

export default BibleChallengeScreen;
