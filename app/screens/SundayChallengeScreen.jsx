import { API_URL } from '../config/api';
import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  StatusBar,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as Animatable from 'react-native-animatable';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

// Components
import ResultScreen from '../components/sunday-challenge/ResultScreen';

// Config
import { COLORS, quizTranslations } from '../components/sunday-challenge/config';

const SundayChallengeScreen = ({ route, navigation }) => {
  const { nomEglise, theme, fichierQuestions, lang = 'fr', timestamp, nombreQuestions } = route.params;

  // Traductions
  const t = quizTranslations[lang];

  // États du quiz
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState(null);
  const [timer, setTimer] = useState(25);
  const [disable, setDisable] = useState(false);
  const [timeUp, setTimeUp] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);

  // Réinitialisation complète
  const resetQuiz = useCallback(() => {
    setCurrentQuestionIndex(0);
    setQuestions([]);
    setSelectedOptionIndex(null);
    setTimer(25);
    setDisable(false);
    setTimeUp(false);
    setIsLoading(true);
    setShowResult(false);
    setScore(0);
  }, []);

  // Charger quand les params changent
  useEffect(() => {
    resetQuiz();
    loadQuestions();
  }, [fichierQuestions, timestamp]);

  // Reset quand on quitte
  useFocusEffect(
    useCallback(() => {
      return () => resetQuiz();
    }, [resetQuiz])
  );

  // Charger les questions
  const loadQuestions = async () => {
    try {
      const response = await fetch(
        `${API_URL}/Api/SundayChallengeQuestions/${fichierQuestions}?lang=${lang}&nbquestions=${nombreQuestions}`
      );
      const data = await response.json();
      
      if (Array.isArray(data) && data.length > 0) {
        setQuestions(data);
        setIsLoading(false);
      } else {
        alert(t.noQuestions);
        navigation.goBack();
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert(t.loadingError);
      navigation.goBack();
    }
  };

  // Timer
  useEffect(() => {
    if (isLoading || questions.length === 0 || showResult || disable) return;

    if (timer === 0) {
      setTimeUp(true);
      handleAnswer(null);
      return;
    }

    const interval = setInterval(() => {
      setTimer((prev) => (prev > 0 ? prev - 1 : prev));
    }, 1000);

    return () => clearInterval(interval);
  }, [timer, isLoading, questions.length, showResult, disable]);

  // Répondre à une question
  const handleAnswer = (optionIndex) => {
    setSelectedOptionIndex(optionIndex);
    setDisable(true);
    
    const isCorrect = optionIndex !== null && optionIndex === questions[currentQuestionIndex].answer;
    
    setTimeout(() => {
      if (isCorrect) setScore((prev) => prev + 1);
      
      const nextIndex = currentQuestionIndex + 1;
      if (nextIndex < questions.length) {
        setCurrentQuestionIndex(nextIndex);
        setTimer(25);
        setTimeUp(false);
      } else {
        setShowResult(true);
      }
      setDisable(false);
      setSelectedOptionIndex(null);
    }, 1500);
  };

  // Rejouer
  const handleReplay = () => {
    resetQuiz();
    loadQuestions();
  };

  // Résultat
  if (showResult) {
    return (
      <ResultScreen
        score={score}
        totalQuestions={questions.length}
        nomEglise={nomEglise}
        theme={theme}
        onReplay={handleReplay}
        onGoBack={() => navigation.goBack()}
        lang={lang}
      />
    );
  }

  // Loading
  if (isLoading || questions.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
        <ActivityIndicator size="large" color={COLORS.warning} />
        <Text style={styles.loadingText}>{t.loading}</Text>
      </View>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
  const questionText = t.questionOf
    .replace('{current}', currentQuestionIndex + 1)
    .replace('{total}', questions.length);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

      {/* Header */}
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryDark]}
        style={styles.header}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.closeButton} onPress={() => navigation.goBack()}>
            <Ionicons name="close" size={24} color={COLORS.white} />
          </TouchableOpacity>
          
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle} numberOfLines={1}>{nomEglise}</Text>
            <Text style={styles.headerSubtitle}>{questionText}</Text>
          </View>

          <View style={styles.langBadge}>
            <Text style={styles.langText}>{lang === 'en' ? '🇬🇧' : '🇫🇷'}</Text>
          </View>

          <View style={[styles.timerContainer, timer <= 5 && styles.timerUrgent]}>
            <Ionicons name="time-outline" size={18} color={COLORS.white} />
            <Text style={styles.timerText}>{timer}s</Text>
          </View>
        </View>

        {/* Progress */}
        <View style={styles.progressContainer}>
          <Animatable.View 
            animation="slideInLeft"
            style={[styles.progressBar, { width: `${progress}%` }]} 
          />
        </View>
      </LinearGradient>

      {/* Question */}
      <Animatable.View
        key={currentQuestionIndex}
        animation="fadeIn"
        duration={300}
        style={styles.questionContainer}
      >
        <Text style={styles.questionText}>{currentQuestion.question}</Text>
      </Animatable.View>

      {/* Options */}
      <ScrollView 
        style={styles.optionsScrollView}
        contentContainerStyle={styles.optionsContainer}
        showsVerticalScrollIndicator={false}
      >
        {currentQuestion.options.map((option, index) => {
          const isSelected = selectedOptionIndex === index;
          const isCorrect = index === currentQuestion.answer;
          const showCorrect = disable && isCorrect;
          const showIncorrect = disable && isSelected && !isCorrect;

          return (
            <Animatable.View key={index} animation="fadeInUp" delay={index * 100}>
              <TouchableOpacity
                style={[
                  styles.option,
                  showCorrect && styles.optionCorrect,
                  showIncorrect && styles.optionIncorrect,
                  disable && !isSelected && !isCorrect && styles.optionDisabled,
                ]}
                onPress={() => !disable && handleAnswer(index)}
                disabled={disable}
                activeOpacity={0.8}
              >
                <View style={[
                  styles.optionLetter,
                  showCorrect && styles.letterCorrect,
                  showIncorrect && styles.letterIncorrect,
                ]}>
                  <Text style={[
                    styles.letterText,
                    (showCorrect || showIncorrect) && styles.letterTextActive
                  ]}>
                    {String.fromCharCode(65 + index)}
                  </Text>
                </View>
                
                <Text style={styles.optionText}>{option}</Text>
                
                {(showCorrect || showIncorrect) && (
                  <View style={styles.optionIconWrapper}>
                    <Ionicons 
                      name={showCorrect ? "checkmark-circle" : "close-circle"} 
                      size={24} 
                      color={showCorrect ? COLORS.success : COLORS.error} 
                    />
                  </View>
                )}
              </TouchableOpacity>
            </Animatable.View>
          );
        })}
      </ScrollView>

      {/* Time Up Banner */}
      {timeUp && (
        <Animatable.View animation="fadeInUp" style={styles.timeUpBanner}>
          <Ionicons name="time" size={20} color={COLORS.white} />
          <Text style={styles.timeUpText}>{t.timeUp}</Text>
        </Animatable.View>
      )}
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

  // Header
  header: {
    paddingTop: StatusBar.currentHeight || 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  closeButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerInfo: {
    flex: 1,
    marginHorizontal: 12,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  headerSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  langBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  langText: {
    fontSize: 18,
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  timerUrgent: {
    backgroundColor: COLORS.error,
  },
  timerText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.white,
  },

  // Progress
  progressContainer: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: COLORS.warning,
    borderRadius: 3,
  },

  // Question
  questionContainer: {
    backgroundColor: COLORS.white,
    margin: 16,
    padding: 24,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  questionText: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.textDark,
    textAlign: 'center',
    lineHeight: 26,
  },

  // Options
  optionsScrollView: {
    flex: 1,
  },
  optionsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'flex-start', // Changé de 'center' à 'flex-start' pour textes longs
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: COLORS.grayMedium,
    minHeight: 60, // Hauteur minimum
  },
  optionCorrect: {
    backgroundColor: '#e8f8ef',
    borderColor: COLORS.success,
  },
  optionIncorrect: {
    backgroundColor: '#fce8ec',
    borderColor: COLORS.error,
  },
  optionDisabled: {
    opacity: 0.5,
  },
  optionLetter: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#e8f0f7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    flexShrink: 0, // Ne pas rétrécir la lettre
  },
  letterCorrect: {
    backgroundColor: COLORS.success,
  },
  letterIncorrect: {
    backgroundColor: COLORS.error,
  },
  letterText: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: '700',
  },
  letterTextActive: {
    color: COLORS.white,
  },
  optionText: {
    color: COLORS.textDark,
    fontSize: 15,
    flex: 1,
    flexShrink: 1, // Permettre au texte de rétrécir
    flexWrap: 'wrap', // Permettre le retour à la ligne
    lineHeight: 22,
    paddingTop: 6, // Aligner avec le centre de la lettre
  },
  optionIconWrapper: {
    marginLeft: 10,
    flexShrink: 0,
    alignSelf: 'center',
  },

  // Time Up
  timeUpBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.error,
    paddingVertical: 14,
    gap: 8,
  },
  timeUpText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default SundayChallengeScreen;