import { API_URL } from '../config/api';
import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  Animated,
  RefreshControl,
  FlatList,
  Text,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

// Components
import HomeHeader from '../components/sunday-challenge/HomeHeader';
import LanguageSelector from '../components/sunday-challenge/LanguageSelector';
import AssemblyFilter from '../components/sunday-challenge/AssemblyFilter';
import QuizCard from '../components/sunday-challenge/QuizCard';
import EmptyState from '../components/sunday-challenge/EmptyState';

// Config
import { COLORS, homeTranslations } from '../components/sunday-challenge/config';

const SundayChallengeHome = ({ navigation }) => {
  // États
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedAssembly, setSelectedAssembly] = useState(null);
  const [assemblies, setAssemblies] = useState([]);
  const [selectedLang, setSelectedLang] = useState('fr');

  // Animation
  const headerAnim = useRef(new Animated.Value(0)).current;

  // Traductions selon la langue
  const t = homeTranslations[selectedLang];

  // Chargement initial
  useEffect(() => {
    loadSavedLanguage();
    fetchQuizzes();
    Animated.timing(headerAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  // Charger la langue sauvegardée
  const loadSavedLanguage = async () => {
    try {
      const savedLang = await AsyncStorage.getItem("sundayChallengeLang");
      if (savedLang && (savedLang === 'fr' || savedLang === 'en')) {
        setSelectedLang(savedLang);
      }
    } catch (error) {
      console.error("Error loading language:", error);
    }
  };

  // Changer la langue
  const handleLangChange = async (lang) => {
    setSelectedLang(lang);
    await AsyncStorage.setItem("sundayChallengeLang", lang);
  };

  // Récupérer les quiz
  const fetchQuizzes = async () => {
    try {
      const response = await axios.get(`${API_URL}/Api/sundayChallengeList.php`);
      
      if (response.data.success) {
        setQuizzes(response.data.quizzes);
        
        // Extraire les assemblées uniques
        const uniqueAssemblies = [];
        const seen = new Set();
        response.data.quizzes.forEach(quiz => {
          if (!seen.has(quiz.idEglise)) {
            seen.add(quiz.idEglise);
            uniqueAssemblies.push({
              id: quiz.idEglise,
              name: quiz.nomEglise,
              logo: quiz.logo,
            });
          }
        });
        setAssemblies(uniqueAssemblies);
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des quiz:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Pull to refresh
  const onRefresh = () => {
    setRefreshing(true);
    fetchQuizzes();
  };

  // Naviguer vers un quiz
  const handleQuizPress = (quiz) => {
    navigation.navigate('SundayChallengeQuiz', {
      idSundayChallenge: quiz.id,
      nomEglise: quiz.nomEglise,
      theme: quiz.theme,
      fichierQuestions: quiz.fichierQuestions,
      nombreQuestions: quiz.nombreQuestions,
      lang: selectedLang,
      timestamp: Date.now(),
    });
  };

  // Filtrer et trier les quiz
  const filteredQuizzes = selectedAssembly
    ? quizzes.filter(q => q.idEglise === selectedAssembly)
    : quizzes;

  const sortedQuizzes = [...filteredQuizzes].sort(
    (a, b) => new Date(b.dateCulte) - new Date(a.dateCulte)
  );

  // Loading state
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.primaryDarker} />
        <ActivityIndicator size="large" color={COLORS.warning} />
        <Text style={styles.loadingText}>{t.loading}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primaryDarker} />

      {/* Header */}
      <HomeHeader
        quizzesCount={quizzes.length}
        assembliesCount={assemblies.length}
        headerAnim={headerAnim}
        onBack={() => navigation.goBack()}
        t={t}
      />

      {/* Sélecteur de langue */}
      <LanguageSelector
        selectedLang={selectedLang}
        onSelect={handleLangChange}
        t={t}
      />

      {/* Filtre par assemblée */}
      <AssemblyFilter
        assemblies={assemblies}
        selectedAssembly={selectedAssembly}
        onSelect={setSelectedAssembly}
        t={t}
      />

      {/* Liste des quiz */}
      <FlatList
        data={sortedQuizzes}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item, index }) => (
          <QuizCard
            quiz={item}
            index={index}
            onPress={() => handleQuizPress(item)}
            t={t}
          />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
            progressBackgroundColor={COLORS.white}
          />
        }
        ListEmptyComponent={
          <EmptyState
            selectedAssembly={selectedAssembly}
            onResetFilter={() => setSelectedAssembly(null)}
            t={t}
          />
        }
        ListFooterComponent={<View style={{ height: 100 }} />}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.grayLight,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: COLORS.white,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
});

export default SundayChallengeHome;