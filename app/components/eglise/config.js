// Configuration et utilitaires pour EgliseScreen

export const COLORS = {
  primary: '#4376ab',
  primaryDark: '#357abd',
  primaryDarker: '#00224e',
  success: '#27ae60',
  successDark: '#219a52',
  warning: '#fe9b44',
  warningDark: '#e18009',
  purple: '#9b59b6',
  purpleDark: '#8e44ad',
  background: '#f2f2f2',
  white: '#fff',
  clearGray: '#E5E7EB',
  gray: "#D1D5DB",
  preniumGray : "#9CA3AF",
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
  gray: [COLORS.gray, COLORS.preniumGray],
  darkBlue: [COLORS.primaryDarker, COLORS.primary],
};

export const FILTER_TABS = [
  { key: 'tous', label: 'Tous', icon: 'apps' },
  { key: 'assemblee', label: 'Assemblée', icon: 'home' },
  { key: 'district', label: 'District', icon: 'globe' },
];

export const MONTHS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];

export const formatDate = (dateString) => {
  if (!dateString) return { day: '', month: '', year: '' };
  const [year, month, day] = dateString.split('-');
  return { 
    day: parseInt(day), 
    month: MONTHS[parseInt(month) - 1], 
    year 
  };
};

export const formatTime = (timeString) => {
  if (!timeString) return '';
  return timeString.substring(0, 5);
};

export const getFilteredProgrammes = (programmes, activeTab) => {
  if (activeTab === 'tous') return programmes;
  if (activeTab === 'assemblee') return programmes.filter(p => p.Type === 'Assemblée' || !p.Type);
  if (activeTab === 'district') return programmes.filter(p => p.Type === 'District');
  return programmes;
};