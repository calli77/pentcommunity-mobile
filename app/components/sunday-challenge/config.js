// ==================== COULEURS APP ====================
export const COLORS = {
  primary: '#4376ab',
  primaryDark: '#357abd',
  primaryDarker: '#00224e',
  warning: '#fe9b44',
  warningDark: '#e18009',
  
  white: '#ffffff',
  grayLight: '#f5f5f5',
  grayMedium: '#e0e0e0',
  textDark: '#1a1a2e',
  textMuted: '#666666',
  success: '#43e97b',
  error: '#e94560',
};

// ==================== TRADUCTIONS HOME ====================
export const homeTranslations = {
  fr: {
    title: 'Sunday Quiz',
    subtitle: 'Révise le message du dimanche',
    unlimitedAttempts: 'Essais illimités',
    quiz: 'Quiz',
    assemblies: 'Assemblées',
    perQuestion: 'Par question',
    all: 'Tous',
    play: 'Jouer',
    questions: 'questions',
    noQuizForAssembly: 'Aucun quiz pour cette assemblée',
    noQuizAvailable: 'Aucun quiz disponible',
    tryOtherAssembly: 'Essaie de sélectionner une autre assemblée',
    quizAfterService: 'Les quiz apparaîtront après chaque culte dominical',
    seeAllQuiz: 'Voir tous les quiz',
    loading: 'Chargement des quiz...',
    themeLabel: 'Thème du message',
    chooseLanguage: 'Langue des questions',
  },
  en: {
    title: 'Sunday Quiz',
    subtitle: 'Review the Sunday message',
    unlimitedAttempts: 'Unlimited attempts',
    quiz: 'Quiz',
    assemblies: 'Assemblies',
    perQuestion: 'Per question',
    all: 'All',
    play: 'Play',
    questions: 'questions',
    noQuizForAssembly: 'No quiz for this assembly',
    noQuizAvailable: 'No quiz available',
    tryOtherAssembly: 'Try selecting another assembly',
    quizAfterService: 'Quizzes will appear after each Sunday service',
    seeAllQuiz: 'See all quizzes',
    loading: 'Loading quizzes...',
    themeLabel: 'Message theme',
    chooseLanguage: 'Question language',
  },
};

// ==================== TRADUCTIONS QUIZ ====================
export const quizTranslations = {
  fr: {
    loading: 'Chargement du quiz...',
    questionOf: 'Question {current} sur {total}',
    timeUp: 'Temps écoulé !',
    quizComplete: 'Quiz terminé !',
    perfect: 'Parfait ! 🎉',
    excellent: 'Excellent ! 👏',
    wellDone: 'Bien joué ! 👍',
    notBad: 'Pas mal ! 💪',
    keepGoing: 'Continue ! 📖',
    replay: 'Rejouer',
    backToQuizzes: 'Retour aux quiz',
    noQuestions: 'Aucune question disponible',
    loadingError: 'Erreur de chargement',
  },
  en: {
    loading: 'Loading quiz...',
    questionOf: 'Question {current} of {total}',
    timeUp: 'Time\'s up!',
    quizComplete: 'Quiz complete!',
    perfect: 'Perfect! 🎉',
    excellent: 'Excellent! 👏',
    wellDone: 'Well done! 👍',
    notBad: 'Not bad! 💪',
    keepGoing: 'Keep going! 📖',
    replay: 'Play again',
    backToQuizzes: 'Back to quizzes',
    noQuestions: 'No questions available',
    loadingError: 'Loading error',
  },
};

// ==================== HELPERS ====================
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  const options = { day: 'numeric', month: 'short', year: 'numeric' };
  return date.toLocaleDateString('fr-FR', options);
};

export const getScoreMessage = (percentage, t) => {
  if (percentage === 100) return { text: t.perfect, color: COLORS.success };
  if (percentage >= 80) return { text: t.excellent, color: COLORS.primary };
  if (percentage >= 60) return { text: t.wellDone, color: COLORS.primary };
  if (percentage >= 40) return { text: t.notBad, color: COLORS.warning };
  return { text: t.keepGoing, color: COLORS.error };
};
