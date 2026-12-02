import { API_URL } from '../../config/api';
// Configuration et utilitaires pour MinistereScreen

export const COLORS = {
  primary: '#4376ab',
  primaryDark: '#357abd',
  primaryDarker: '#2c5f8f',
  success: '#27ae60',
  successDark: '#219a52',
  warning: '#e67e22',
  warningDark: '#d35400',
  purple: '#9b59b6',
  purpleDark: '#8e44ad',
  background: '#f2f2f2',
  white: '#fff',
  text: '#333',
  textLight: '#666',
  textMuted: '#999',
  border: '#e0e0e0',
};

export const GRADIENTS = {
  primary: [COLORS.primary, COLORS.primaryDark],
  header: [COLORS.primary, COLORS.primaryDark, COLORS.primaryDarker],
  success: [COLORS.success, COLORS.successDark],
  warning: [COLORS.warning, COLORS.warningDark],
  purple: [COLORS.purple, COLORS.purpleDark],
};

// Couleurs pour les rôles
export const ROLE_COLORS = {
  'Président': '#4376ab',
  'Assistant': '#357abd',
  'Secrétaire': '#27ae60',
  'Trésorier': '#e67e22',
  'Responsable': '#9b59b6',
  'Organisateur': '#cbd719ff',
  'default': '#4376ab',
};

export const getRoleColor = (role) => {
  if (!role) return ROLE_COLORS.default;
  
  for (const [key, color] of Object.entries(ROLE_COLORS)) {
    if (role.toLowerCase().includes(key.toLowerCase())) {
      return color;
    }
  }
  return ROLE_COLORS.default;
};

export const getProfilePicture = (pp) => {
  if (pp && pp !== '' && pp !== 'null') {
    return { uri: `${API_URL}/PhotoProfil/${pp}` };
  }
  return { uri: `${API_URL}/PhotoProfil/user.png` };
};

export const getInitials = (name) => {
  if (!name) return '?';
  return name
    .split(' ')
    .map(n => n.charAt(0))
    .join('')
    .substring(0, 2)
    .toUpperCase();
};