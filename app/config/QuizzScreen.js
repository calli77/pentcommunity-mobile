import { API_URL } from './api';
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, AppState } from 'react-native';
import axios from "axios";

let score = 0;
const QuizzScreen = ({ route, navigation }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState(null);
  const [timer, setTimer] = useState(25);
  const [disable, setDisable] = useState(false);
  const [timeUp, setTimeUp] = useState(false);
  const [appStateVisible, setAppStateVisible] = useState(AppState.currentState);

  useEffect(() => {
    const handleAppStateChange = (nextAppState) => {
      if (appStateVisible.match(/inactive|background/) && nextAppState === 'active') {
        setTimeout(() => {
          if (appStateVisible === 'background') {
            console.log('L\'utilisateur est revenu dans l\'application');
            // Marquer l'utilisateur comme ayant triché ou réinitialiser le quiz
            alert('Aie... Tu as quitté l\'application, le quiz est maintenant finit pour cette semaine.');
            navigation.goBack();
          }
        }, 1500); // Délai de 1500ms pour éviter les faux positifs
      }
      setAppStateVisible(nextAppState);
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription.remove();
    };
  }, [appStateVisible]);

  // Chargement des questions depuis une API
  useEffect(() => {
    console.log(route.params.idMembre);
    const fetchData = async () => {
      try {
        const response = await fetch(`${API_URL}/Api/questions.php`);
        const data = await response.json();
        await axios.post(`${API_URL}/Api/antiTriche.php`, {
          idMembre: route.params.idMembre
        });
        setQuestions(data);
        console.log(`Quiz généré avec ${data.length} questions aléatoires`);
      } catch (error) {
        console.error('Erreur lors de la récupération des données:', error);
      }
    };

    fetchData();
  }, []);

  // Gestion du chronomètre pour chaque question
  useEffect(() => {
    if (timer === 0) {
      setTimeUp(true);
      handleAnswer(null); // Traiter la fin du temps comme une réponse incorrecte
    }

    const interval = setInterval(() => {
      setTimer((prevTimer) => (prevTimer > 0 ? prevTimer - 1 : prevTimer));
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  const handleSendResult = async () => {
    try {
      const response = await axios.post(`${API_URL}/Api/sendResult.php`, {
        idMembre: route.params.idMembre,
      });
      console.log('Résultat envoyé:', response.data);
    } catch (error) {
      console.error('Erreur lors de l\'envoi du résultat:', error);
    }
  };

  // Gestion de la réponse sélectionnée
  const handleAnswer = (optionIndex) => {
    setSelectedOptionIndex(optionIndex);
    setDisable(true); // Désactiver immédiatement après la sélection
    setTimeout(() => {
      if (optionIndex !== null && optionIndex === questions[currentQuestionIndex].answer) {
        score += 1;
        handleSendResult();
      }
      const nextQuestionIndex = currentQuestionIndex + 1;
      if (nextQuestionIndex < questions.length) {
        setCurrentQuestionIndex(nextQuestionIndex);
        setTimer(25); // Réinitialisation du chronomètre pour la prochaine question
        setTimeUp(false);
      } else {
        // Fin du quiz - afficher le score final
        console.log(`Quiz terminé! Score final: ${score}/${questions.length}`);
        score = 0;
        navigation.goBack();
      }
      setDisable(false); // Réactiver pour la prochaine question
      setSelectedOptionIndex(null);
    }, 3000); // Délai pour montrer la bonne réponse
  };

  return (
    <View style={styles.container}>
      <Text style={styles.question}>
        {questions.length > 0 ? questions[currentQuestionIndex].question : 'Chargement...'}
      </Text>
      <Text style={styles.timer}>{currentQuestionIndex + 1} / {questions.length}</Text>
      <Text style={styles.timer}>Temps restant : {timer}s</Text>
      {questions.length > 0 && questions[currentQuestionIndex].options.map((option, index) => (
        <TouchableOpacity
          key={index}
          style={[
            styles.option,
            selectedOptionIndex === null && !timeUp ? null : // Avant sélection et avant que le temps soit écoulé
            (index === questions[currentQuestionIndex].answer ? styles.correct : styles.incorrect) // Après sélection ou après que le temps soit écoulé
          ]}
          onPress={() => handleAnswer(index)}
          disabled={disable} // Désactiver les autres boutons après une sélection
        >
          <Text style={styles.optionText}>{option}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f2f2f2',
  },
  question: {
    fontSize: 24,
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  timer: {
    fontSize: 18,
    fontFamily : "MadimiOne",
    marginBottom: 10,
  },
  option: {
    backgroundColor: '#4376ab',
    padding: 10,
    marginVertical: 5,
    width: 300,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#DDD',
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionText: {
    color: '#fff',
    fontFamily : "MadimiOne",
    fontSize: 16,
  },
  correct: {
    backgroundColor: 'green',
  },
  incorrect: {
    backgroundColor: 'red',
  },
});

export default QuizzScreen;