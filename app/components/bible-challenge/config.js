import { API_URL } from '../../config/api';
import { Easing } from 'react-native';

// ==================== COULEURS ====================
export const COLORS = {
  // Gradient principal
  gradientStart: '#0f0c29',
  gradientMiddle: '#302b63',
  gradientEnd: '#24243e',
  
  // Accents
  gold: '#FFD700',
  orange: '#FF8C00',
  coral: '#FF6347',
  pink: '#f857a6',
  pinkLight: '#ff5858',
  
  // Rangs
  silver: '#C0C0C0',
  bronze: '#CD7F32',
  fire: '#FF6347',
  blue: '#4376ab',
  green: '#43e97b',
  gray: '#6b7c93',
  grayDark: '#4a5568',
  
  // Texte
  white: '#fff',
  whiteMuted: 'rgba(255,255,255,0.7)',
  whiteLight: 'rgba(255,255,255,0.6)',
  whiteLighter: 'rgba(255,255,255,0.5)',
  whiteFaint: 'rgba(255,255,255,0.4)',
  
  // Backgrounds
  cardBg: 'rgba(255,255,255,0.06)',
  cardBorder: 'rgba(255,255,255,0.1)',
  buttonBg: 'rgba(255,255,255,0.1)',
};

// ==================== GRADIENTS ====================
export const GRADIENTS = {
  background: [COLORS.gradientStart, COLORS.gradientMiddle, COLORS.gradientEnd],
  logo: [COLORS.gold, COLORS.orange, COLORS.coral],
  playButton: [COLORS.pink, COLORS.pinkLight],
  disabledButton: [COLORS.gray, COLORS.grayDark],
  // Podium
  goldBar: [COLORS.gold, COLORS.orange],
  silverBar: [COLORS.silver, '#A8A8A8'],
  bronzeBar: [COLORS.bronze, '#8B4513'],
};

// ==================== ANIMATIONS ====================
export const ANIMATIONS = {
  pulseGlow: {
    0: { scale: 1, opacity: 0.8 },
    0.5: { scale: 1.15, opacity: 1 },
    1: { scale: 1, opacity: 0.8 },
  },
};

// ==================== TRADUCTIONS ====================
export const translations = {
  fr: {
    // Header commun
    ranking: 'Classement',
    
    // ===== HOME =====
    // Titre
    subtitle: '⚔️ Affronte d\'autres membres • Teste tes connaissances ⚔️',
    
    // Rang
    yourRanking: 'Ton classement',
    notRanked: 'Non classé',
    participateToAppear: 'Participe pour apparaître !',
    champion: 'Tu es le Champion !',
    secondPlace: 'Excellent ! 2ème place !',
    thirdPlace: 'Bravo ! Sur le podium !',
    topTen: 'Tu es dans le Top 10 !',
    topTwenty: 'Continue comme ça !',
    ranked: 'Tu progresses bien !',
    pointsThisWeek: 'points cette semaine',
    
    // Non connecté
    notConnected: 'Non connecté',
    connectToParticipate: 'Connecte-toi pour participer au challenge',
    
    // Langue
    chooseLanguage: '🌍 Langue des questions',
    french: 'Français',
    english: 'English',
    
    // Bouton jouer
    connectToPlay: 'Connecte-toi pour jouer',
    alreadyPlayed: 'Déjà joué cette semaine ✓',
    startChallenge: 'COMMENCER LE DÉFI',
    questionsInfo: '⏱ 20 questions • 25 secondes chacune',
    
    // Stats
    questions: 'Questions',
    perQuestion: 'Par question',
    perWeek: 'Par semaine',
    
    // Positions
    first: '1er',
    second: '2ème',
    third: '3ème',
    position: 'ème',
    
    // ===== RANKING =====
    // Tabs
    individual: 'Individuel',
    assemblies: 'Assemblées',
    
    // Podium & Liste
    points: 'pts',
    you: 'Vous',
    time: 'temps',
    
    // Unités de temps
    hours: 'h',
    minutes: 'min',
    seconds: 's',
    
    // Empty
    noRanking: 'Aucun classement disponible',
    pullToRefresh: 'Tirez pour actualiser',
    
    // Classement masqué
    hiddenRankingTitle: 'Suspense ! 🤫',
    hiddenRankingMessage: 'Le classement sera révélé bientôt !',
    hiddenRankingSubtitle: 'Rendez-vous en fin de semaine pour découvrir les résultats',
    stayTuned: 'Restez connectés !',
  },
  en: {
    // Header commun
    ranking: 'Ranking',
    
    // ===== HOME =====
    // Titre
    subtitle: '⚔️ Challenge other members • Test your knowledge ⚔️',
    
    // Rang
    yourRanking: 'Your ranking',
    notRanked: 'Not ranked',
    participateToAppear: 'Participate to appear!',
    champion: 'You are the Champion!',
    secondPlace: 'Excellent! 2nd place!',
    thirdPlace: 'Great! On the podium!',
    topTen: 'You\'re in the Top 10!',
    topTwenty: 'Keep it up!',
    ranked: 'You\'re progressing well!',
    pointsThisWeek: 'points this week',
    
    // Non connecté
    notConnected: 'Not connected',
    connectToParticipate: 'Sign in to participate in the challenge',
    
    // Langue
    chooseLanguage: '🌍 Question language',
    french: 'Français',
    english: 'English',
    
    // Bouton jouer
    connectToPlay: 'Sign in to play',
    alreadyPlayed: 'Already played this week ✓',
    startChallenge: 'START THE CHALLENGE',
    questionsInfo: '⏱ 20 questions • 25 seconds each',
    
    // Stats
    questions: 'Questions',
    perQuestion: 'Per question',
    perWeek: 'Per week',
    
    // Positions
    first: '1st',
    second: '2nd',
    third: '3rd',
    position: 'th',
    
    // ===== RANKING =====
    // Tabs
    individual: 'Individual',
    assemblies: 'Assemblies',
    
    // Podium & Liste
    points: 'pts',
    you: 'You',
    time: 'time',
    
    // Unités de temps
    hours: 'h',
    minutes: 'min',
    seconds: 's',
    
    // Empty
    noRanking: 'No ranking available',
    pullToRefresh: 'Pull to refresh',
    
    // Classement masqué
    hiddenRankingTitle: 'Suspense! 🤫',
    hiddenRankingMessage: 'Ranking will be revealed soon!',
    hiddenRankingSubtitle: 'Check back at the end of the week for results',
    stayTuned: 'Stay tuned!',
  },
};

// ==================== HELPERS ====================

// Formater le temps en secondes vers un format lisible
export const formatTime = (totalSeconds, t) => {
  if (!totalSeconds || totalSeconds === 0) return null;
  
  const seconds = parseInt(totalSeconds, 10);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  // Format selon la durée
  if (hours > 0) {
    if (secs > 0) {
      return `${hours}${t.hours} ${minutes}${t.minutes} ${secs}${t.seconds}`;
    }
    return `${hours}${t.hours} ${minutes}${t.minutes}`;
  } else if (minutes > 0) {
    if (secs > 0) {
      return `${minutes}${t.minutes} ${secs}${t.seconds}`;
    }
    return `${minutes}${t.minutes}`;
  } else {
    return `${secs}${t.seconds}`;
  }
};

// Format compact pour le podium (plus court)
export const formatTimeCompact = (totalSeconds, t) => {
  if (!totalSeconds || totalSeconds === 0) return null;
  
  const seconds = parseInt(totalSeconds, 10);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours}${t.hours}${minutes.toString().padStart(2, '0')}`;
  } else if (minutes > 0) {
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  } else {
    return `${secs}${t.seconds}`;
  }
};

export const getRankInfo = (rank, t) => {
  if (!rank) {
    return { 
      emoji: '🎯', 
      accentColor: COLORS.gray,
      label: t.notRanked, 
      sublabel: t.participateToAppear,
    };
  }
  if (rank == 1) {
    return { 
      emoji: '🥇', 
      accentColor: COLORS.gold,
      label: t.first, 
      sublabel: t.champion,
    };
  }
  if (rank == 2) {
    return { 
      emoji: '🥈', 
      accentColor: COLORS.silver,
      label: t.second, 
      sublabel: t.secondPlace,
    };
  }
  if (rank == 3) {
    return { 
      emoji: '🥉', 
      accentColor: COLORS.bronze,
      label: t.third, 
      sublabel: t.thirdPlace,
    };
  }
  if (rank <= 10) {
    return { 
      emoji: '🔥', 
      accentColor: COLORS.fire,
      label: `${rank}${t.position}`, 
      sublabel: t.topTen,
    };
  }
  if (rank <= 20) {
    return { 
      emoji: '⭐', 
      accentColor: COLORS.blue,
      label: `${rank}${t.position}`, 
      sublabel: t.topTwenty,
    };
  }
  return { 
    emoji: '💪', 
    accentColor: COLORS.green,
    label: `${rank}${t.position}`, 
    sublabel: t.ranked,
  };
};

// Helper pour obtenir l'image selon le type
export const getItemImage = (item, type) => {
  if (type === 'individual') {
    return item.PP
      ? { uri: `${API_URL}/PhotoProfil/${item.PP}` }
      : { uri: `${API_URL}/PhotoProfil/user.png` };
  } else {
    return item.logo
      ? { uri: item.logo }
      : null;
  }
};

// Helper pour obtenir le nom selon le type
export const getItemName = (item, type) => {
  return type === 'individual' ? item.Pseudo : item.NomEglise;
};

// Helper pour obtenir le score selon le type
export const getItemScore = (item, type) => {
  return type === 'individual' ? item.Score : item.TotalScore;
};

// Helper pour obtenir le temps selon le type
export const getItemTime = (item, type) => {
  return type === 'individual' ? item.TempsTotal : item.TempsTotalAssemblee;
};

// Helper pour vérifier si le classement est masqué
export const isRankingHidden = (data) => {
  return data && !Array.isArray(data) && data.hidden === true;
};
