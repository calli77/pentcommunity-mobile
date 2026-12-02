import { API_URL } from '../config/api';
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  AppState,
  SafeAreaView,
  StatusBar,
  Dimensions,
  Platform,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import axios from "axios";

const { width } = Dimensions.get('window');

// ==================== TRADUCTIONS ====================
const translations = {
  fr: {
    loading: 'Chargement des questions...',
    cheatingAlert: 'Aie... Tu as quitté l\'application, le quiz est maintenant fini pour cette semaine.',
    quizComplete: 'Quiz terminé !',
    yourScore: 'Votre score',
    outOf: 'sur',
    backToHome: 'Retour',
  },
  en: {
    loading: 'Loading questions...',
    cheatingAlert: 'Oops... You left the app, the quiz is now finished for this week.',
    quizComplete: 'Quiz complete!',
    yourScore: 'Your score',
    outOf: 'out of',
    backToHome: 'Back',
  },
};

let score = 0;

const QuizzScreen = ({ route, navigation }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState(null);
  const [timer, setTimer] = useState(25);
  const [disable, setDisable] = useState(false);
  const [timeUp, setTimeUp] = useState(false);
  const [appStateVisible, setAppStateVisible] = useState(AppState.currentState);
  const [isLoading, setIsLoading] = useState(true);

  // Récupérer la langue depuis les params (défaut: français)
  const lang = route.params?.lang || 'fr';
  const t = translations[lang];

  useEffect(() => {
    const handleAppStateChange = (nextAppState) => {
      if (appStateVisible.match(/inactive|background/) && nextAppState === 'active') {
        setTimeout(() => {
          if (appStateVisible === 'background') {
            // console.log('L\'utilisateur est revenu dans l\'application');
            alert(t.cheatingAlert);
            navigation.goBack();
          }
        }, 1500);
      }
      setAppStateVisible(nextAppState);
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription.remove();
    };
  }, [appStateVisible, t]);

  // Chargement des questions depuis l'API avec le paramètre de langue
  useEffect(() => {
    // console.log('IdMembre:', route.params.idMembre);
    // console.log('Langue sélectionnée:', lang);
    
    const fetchData = async () => {
      try {
        // Appel API avec le paramètre de langue
        const response = await fetch(`${API_URL}/Api/questions.php?lang=${lang}`);
        const data = await response.json();
        
        await axios.post(`${API_URL}/Api/antiTriche.php`, {
          idMembre: route.params.idMembre
        });
        
        setQuestions(data);
        setIsLoading(false);
        // console.log(`Quiz généré avec ${data.length} questions en ${lang === 'en' ? 'anglais' : 'français'}`);
      } catch (error) {
        console.error('Erreur lors de la récupération des données:', error);
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // Gestion du chronomètre
  useEffect(() => {
    if (isLoading || questions.length === 0) return;

    if (timer === 0) {
      setTimeUp(true);
      handleAnswer(null);
    }

    const interval = setInterval(() => {
      setTimer((prevTimer) => (prevTimer > 0 ? prevTimer - 1 : prevTimer));
    }, 1000);

    return () => clearInterval(interval);
  }, [timer, isLoading, questions.length]);

  const handleSendResult = async () => {
    try {
      await axios.post(`${API_URL}/Api/sendResult.php`, {
        idMembre: route.params.idMembre,
      });
    } catch (error) {
      console.error('Erreur lors de l\'envoi du résultat:', error);
    }
  };


  const handleSendTimer = async () => {
    temps = 25 - timer;
    try {
      await axios.post(`${API_URL}/Api/sendTiming.php`, {
        idMembre: route.params.idMembre,
        temps: 25 - timer
      });
    } catch (error) {
      console.error('Erreur lors de l\'envoi du temps:', error);
    }
  };


  const handleAnswer = (optionIndex) => {
    setSelectedOptionIndex(optionIndex);
    setDisable(true);
    handleSendTimer();

    setTimeout(() => {
      if (optionIndex !== null && optionIndex === questions[currentQuestionIndex].answer) {
        score += 1;
        handleSendResult();
      }
      const nextQuestionIndex = currentQuestionIndex + 1;
      if (nextQuestionIndex < questions.length) {
        setCurrentQuestionIndex(nextQuestionIndex);
        setTimer(25);
        setTimeUp(false);
      } else {
        // console.log(`Quiz terminé! Score final: ${score}/${questions.length}`);
        score = 0;
        navigation.goBack();
      }
      setDisable(false);
      setSelectedOptionIndex(null);
    }, 2000);
  };

  const getTimerColor = () => {
    if (timer > 15) return '#43e97b';
    if (timer > 7) return '#FFD700';
    return '#ff5858';
  };

  const getOptionStyle = (index) => {
    if (selectedOptionIndex === null && !timeUp) {
      return styles.option;
    }
    
    if (index === questions[currentQuestionIndex].answer) {
      return [styles.option, styles.optionCorrect];
    }
    
    if (selectedOptionIndex === index && index !== questions[currentQuestionIndex].answer) {
      return [styles.option, styles.optionIncorrect];
    }
    
    return [styles.option, styles.optionDisabled];
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0f0c29" />
        <LinearGradient colors={['#0f0c29', '#302b63', '#24243e']} style={styles.gradient}>
          <View style={styles.loadingContainer}>
            <Animatable.Text animation="pulse" iterationCount="infinite" style={styles.loadingEmoji}>
              📖
            </Animatable.Text>
            <Text style={styles.loadingText}>{t.loading}</Text>
          </View>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f0c29" />
      
      <LinearGradient colors={['#0f0c29', '#302b63', '#24243e']} style={styles.gradient}>
        {/* Header avec progression */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.closeButton} onPress={() => navigation.goBack()}>
            <Ionicons name="close" size={24} color="#fff" />
          </TouchableOpacity>
          
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <Animatable.View 
                animation="slideInLeft"
                style={[
                  styles.progressFill, 
                  { width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }
                ]} 
              />
            </View>
            <Text style={styles.progressText}>
              {currentQuestionIndex + 1}/{questions.length}
            </Text>
          </View>

          <View style={styles.langBadge}>
            <Text style={styles.langText}>{lang === 'en' ? '🇬🇧' : '🇫🇷'}</Text>
          </View>
        </View>

        {/* Timer */}
        <Animatable.View 
          animation={timer <= 5 ? 'pulse' : undefined}
          iterationCount="infinite"
          style={styles.timerContainer}
        >
          <View style={[styles.timerCircle, { borderColor: getTimerColor() }]}>
            <Text style={[styles.timerText, { color: getTimerColor() }]}>{timer}</Text>
          </View>
        </Animatable.View>

        {/* Question */}
        <Animatable.View 
          key={currentQuestionIndex}
          animation="fadeIn"
          style={styles.questionContainer}
        >
          <Text style={styles.questionText}>
            {questions.length > 0 ? questions[currentQuestionIndex].question : ''}
          </Text>
        </Animatable.View>

        {/* Options */}
        <View style={styles.optionsContainer}>
          {questions.length > 0 && questions[currentQuestionIndex].options.map((option, index) => (
            <Animatable.View
              key={index}
              animation="fadeInUp"
              delay={index * 100}
            >
              <TouchableOpacity
                style={getOptionStyle(index)}
                onPress={() => handleAnswer(index)}
                disabled={disable}
                activeOpacity={0.8}
              >
                <View style={styles.optionLetter}>
                  <Text style={styles.optionLetterText}>
                    {String.fromCharCode(65 + index)}
                  </Text>
                </View>
                <Text style={styles.optionText}>{option}</Text>
                
                {/* Icône de résultat */}
                {(selectedOptionIndex !== null || timeUp) && index === questions[currentQuestionIndex].answer && (
                  <Ionicons name="checkmark-circle" size={24} color="#43e97b" style={styles.resultIcon} />
                )}
                {selectedOptionIndex === index && index !== questions[currentQuestionIndex].answer && (
                  <Ionicons name="close-circle" size={24} color="#ff5858" style={styles.resultIcon} />
                )}
              </TouchableOpacity>
            </Animatable.View>
          ))}
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0c29',
  },
  gradient: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },

  // Loading
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingEmoji: {
    fontSize: 64,
    marginBottom: 20,
  },
  loadingText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 16,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressContainer: {
    flex: 1,
    marginHorizontal: 16,
  },
  progressBar: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#f857a6',
    borderRadius: 3,
  },
  progressText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
  },
  langBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  langText: {
    fontSize: 20,
  },

  // Timer
  timerContainer: {
    alignItems: 'center',
    marginVertical: 16,
  },
  timerCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 4,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerText: {
    fontSize: 28,
    fontWeight: '700',
  },

  // Question
  questionContainer: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  questionText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 28,
  },

  // Options
  optionsContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionCorrect: {
    backgroundColor: 'rgba(67,233,123,0.15)',
    borderColor: '#43e97b',
  },
  optionIncorrect: {
    backgroundColor: 'rgba(255,88,88,0.15)',
    borderColor: '#ff5858',
  },
  optionDisabled: {
    opacity: 0.5,
  },
  optionLetter: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  optionLetterText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  optionText: {
    color: '#fff',
    fontSize: 15,
    flex: 1,
    lineHeight: 22,
  },
  resultIcon: {
    marginLeft: 8,
  },
});

export default QuizzScreen;