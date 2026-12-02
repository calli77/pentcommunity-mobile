import { API_URL } from '../config/api';
import React, { useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  StatusBar,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useFocusEffect } from '@react-navigation/native';

// Components
import { FloatingStars } from '../components/bible-challenge/FloatingStars';
import Header from '../components/bible-challenge/Header';
import Logo from '../components/bible-challenge/Logo';
import Title from '../components/bible-challenge/Title';
import RankBadge from '../components/bible-challenge/RankBadge';
import NotConnectedCard from '../components/bible-challenge/NotConnectedCard';
import LanguageSelector from '../components/bible-challenge/LanguageSelector';
import PlayButton from '../components/bible-challenge/PlayButton';
import StatsBar from '../components/bible-challenge/StatsBar';

// Config
import { GRADIENTS, translations, isRankingHidden } from '../components/bible-challenge/config';

const BibleChallengeHome = ({ navigation }) => {
  const [user, setUser] = useState(null);
  const [userRank, setUserRank] = useState(null);
  const [userScore, setUserScore] = useState(null);
  const [userTime, setUserTime] = useState(null);
  const [rankingHidden, setRankingHidden] = useState(false); // Nouveau state
  const [selectedLang, setSelectedLang] = useState('fr');
  const [canPlay, setCanPlay] = useState(true);

  // Récupérer les traductions selon la langue sélectionnée
  const t = translations[selectedLang];

  const fetchUserData = async () => {
    try {
      // Récupérer la langue sauvegardée
      const savedLang = await AsyncStorage.getItem("challengeLang");
      if (savedLang && (savedLang === 'fr' || savedLang === 'en')) {
        setSelectedLang(savedLang);
      }

      const userJson = await AsyncStorage.getItem("user");
      if (userJson) {
        const userData = JSON.parse(userJson);
        
        // Récupérer les données à jour depuis l'API
        const response = await axios.get(
          `${API_URL}/Api/membre.php?idMembre=${userData.IdMembre}`
        );
        const freshUserData = response.data[0];
        await AsyncStorage.setItem("user", JSON.stringify(freshUserData));
        setUser(freshUserData);
        
        // Vérification QE avec comparaison non stricte
        const hasPlayed = freshUserData.QE == 1;
        setCanPlay(!hasPlayed);

        // Récupérer le classement de l'utilisateur
        const rankingResponse = await fetch(`${API_URL}/Api/classementBibleChallenge.php`);
        const rankingData = await rankingResponse.json();
        
        // Vérifier si le classement est masqué
        if (isRankingHidden(rankingData)) {
          setRankingHidden(true);
          setUserRank(null);
          setUserScore(null);
          setUserTime(null);
        } else {
          setRankingHidden(false);
          
          // Trouver le rang de l'utilisateur
          const userRanking = rankingData.find(item => item.IdMembre === freshUserData.IdMembre);
          if (userRanking) {
            setUserRank(userRanking.Position);
            setUserScore(userRanking.Score);
            setUserTime(userRanking.TempsTotal);
          } else {
            setUserRank(null);
            setUserScore(null);
            setUserTime(null);
          }
        }
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    }
  };

  // Sauvegarder la langue quand elle change
  const handleLangChange = async (lang) => {
    setSelectedLang(lang);
    await AsyncStorage.setItem("challengeLang", lang);
  };

  useFocusEffect(
    useCallback(() => {
      fetchUserData();
    }, [])
  );

  const handlePlay = () => {
    
    if (!user) {
      navigation.navigate('Login');
      return;
    }
    
    if (!canPlay) {
      return;
    }

    navigation.navigate('StackWithoutHeadbar', {
      screen: 'Quizz',
      params: { 
        idMembre: user.IdMembre,
        lang: selectedLang 
      }
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f0c29" />
      
      <LinearGradient colors={GRADIENTS.background} style={styles.gradient}>
        {/* Étoiles flottantes décoratives */}
        <FloatingStars />

        {/* Header fixe */}
        <Header navigation={navigation} t={t} />

        {/* Contenu scrollable */}
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Logo animé */}
          <Logo />

          {/* Titre */}
          <Title t={t} />

          {/* Badge de rang (si connecté) */}
          {user && (
            <RankBadge 
              rank={userRank} 
              score={userScore}
              time={userTime}
              isHidden={rankingHidden}
              t={t}
            />
          )}

          {/* Message si non connecté */}
          {!user && <NotConnectedCard t={t} />}

          {/* Sélecteur de langue */}
          <LanguageSelector
            selectedLang={selectedLang}
            onSelect={handleLangChange}
            t={t}
          />

          {/* Bouton Jouer */}
          <PlayButton
            user={user}
            canPlay={canPlay}
            onPress={handlePlay}
            t={t}
          />

          {/* Stats */}
          <StatsBar t={t} />

          {/* Espacement en bas */}
          <View style={{ height: 40 }} />
        </ScrollView>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 10,
    paddingBottom: 20,
  },
});

export default BibleChallengeHome;