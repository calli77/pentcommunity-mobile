import { API_URL } from '../../config/api';
// Configuration et utilitaires pour EtudeScreen et PlayerScreen

export const COLORS = {
  primary: '#4376ab',
  primaryDark: '#357abd',
  primaryDarker: '#2c5f8f',
  success: '#27ae60',
  warning: '#e67e22',
  purple: '#9b59b6',
  background: '#f2f2f2',
  cardBg: '#fff',
  white: '#fff',
  text: '#333',
  textLight: '#666',
  textMuted: '#999',
  border: '#e0e0e0',
  playerBg: '#1a1a2e',
  playerAccent: '#4376ab',
};

export const GRADIENTS = {
  primary: [COLORS.primary, COLORS.primaryDark],
  header: [COLORS.primary, COLORS.primaryDark, COLORS.primaryDarker],
  player: ['#1a1a2e', '#16213e', '#0f3460'],
  playerOverlay: ['transparent', 'rgba(0,0,0,0.8)'],
};

export const formatDuration = (millis) => {
  if (!millis || millis === 0) return '0:00';
  const totalSeconds = Math.floor(millis / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

export const formatDate = (dateString) => {
  if (!dateString) return '';
  const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
  
  // Handle different date formats
  let date;
  if (dateString.includes('-')) {
    const [year, month, day] = dateString.split('-');
    date = new Date(year, parseInt(month) - 1, day);
  } else if (dateString.includes('/')) {
    const [day, month, year] = dateString.split('/');
    date = new Date(year, parseInt(month) - 1, day);
  } else {
    date = new Date(dateString);
  }
  
  if (isNaN(date.getTime())) return dateString;
  
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
};

export const getDefaultImage = () => {
  return `${API_URL}/ImageEtudes/predication_default.jpg`;
};

export const truncateText = (text, maxLength = 100) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
};