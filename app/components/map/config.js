import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get("window");

// ==================== DIMENSIONS ====================
export const SCREEN_WIDTH = width;
export const SCREEN_HEIGHT = height;
export const ASPECT_RATIO = width / height;
export const LATITUDE_DELTA = 0.02;
export const LONGITUDE_DELTA = LATITUDE_DELTA * ASPECT_RATIO;

// ==================== POSITIONS DU PANNEAU ====================
export const PANEL_TOP = height * 0.1;
export const PANEL_MIDDLE = height * 0.45;
export const PANEL_BOTTOM = height * 0.75;

// ==================== RÉGION INITIALE (France) ====================
export const INITIAL_REGION = {
  latitude: 48.8566,
  longitude: 2.3522,
  latitudeDelta: 15,
  longitudeDelta: 15,
};

// ==================== COULEURS ====================
export const COLORS = {
  primary: '#4376ab',
  primaryDark: '#357abd',
  primaryDarker: '#00224e',
  accent: '#e94560',
  success: '#43e97b',
  warning: '#FFD700',
  purple: '#6c5ce7',
  orange : "#e98306",
  white: '#fff',
  black: '#000',
  gray: {
    100: '#f8f8f8',
    200: '#f5f5f5',
    300: '#f0f0f0',
    400: '#e0e0e0',
    500: '#c9c9c9',
    600: '#999',
    700: '#666',
    800: '#333',
  },
  route: '#4376ab',
  instagram: '#E4405F',
};

// ==================== FILTRES DE LANGUE ====================
export const LANGUAGE_FILTERS = [
  { id: 'all', label: 'Toutes', emoji: '🌍', color: '#4376ab' },
  { id: 'fr', label: 'Français', emoji: '🇫🇷', color: '#00224e' },
  { id: 'en', label: 'English', emoji: '🇬🇧', color: '#C8102E' },
  { id: 'gh', label: 'Twi', emoji: '🇬🇭', color: '#006B3F' },
];

// ==================== FILTRES DE TYPE ====================
export const TYPE_FILTERS = [
  { id: 'all_types', label: 'Tous', emoji: '🏛️', color: '#4376ab' },
  { id: 'Internationale', label: 'Internationale', emoji: '🌍', color: '#e18009' },
  { id: 'Akan', label: 'Akan', emoji: '🇬🇭', color: '#10B981' },
];

// ==================== FILTRES PAR DÉFAUT ====================
export const DEFAULT_FILTERS = {
  languages: ['all'],
  types: ['all_types'],
};

// ==================== FONCTIONS UTILITAIRES ====================

/**
 * Formate une heure en retirant les secondes
 */
export const formatHeure = (heure) => {
  if (!heure || heure === "NULL") return "Non précisé";
  return heure.slice(0, -3);
};

/**
 * Vérifie si une église correspond aux filtres sélectionnés
 */
export const matchesFilters = (eglise, filters) => {
  // Vérifier le filtre LANGUE
  let matchLang = filters.languages.includes('all');
  if (!matchLang) {
    const langue = eglise.LangueCulte || '';
    for (const lang of filters.languages) {
      if (lang === 'fr' && langue.includes('🇫🇷')) { matchLang = true; break; }
      if (lang === 'en' && langue.includes('🇬🇧')) { matchLang = true; break; }
      if (lang === 'gh' && langue.includes('🇬🇭')) { matchLang = true; break; }
    }
  }

  // Vérifier le filtre TYPE
  let matchType = filters.types.includes('all_types');
  if (!matchType) {
    const type = eglise.TypeAssemblee || '';
    for (const t of filters.types) {
      if (t === type) { matchType = true; break; }
    }
  }

  // Doit correspondre aux DEUX filtres
  return matchLang && matchType;
};

/**
 * Vérifie si des filtres sont actifs (différents de "tous")
 */
export const hasActiveFilters = (filters) => {
  return !filters.languages.includes('all') || !filters.types.includes('all_types');
};

/**
 * Obtient les labels emoji des filtres actifs
 */
export const getActiveFilterLabels = (filters) => {
  const labels = [];
  
  // Ajouter les emojis des langues
  if (!filters.languages.includes('all')) {
    filters.languages.forEach(lang => {
      const filter = LANGUAGE_FILTERS.find(f => f.id === lang);
      if (filter) labels.push(filter.emoji);
    });
  }
  
  // Ajouter les emojis des types
  if (!filters.types.includes('all_types')) {
    filters.types.forEach(type => {
      const filter = TYPE_FILTERS.find(f => f.id === type);
      if (filter) labels.push(filter.emoji);
    });
  }
  
  return labels.length > 0 ? labels.join(' ') : null;
};

/**
 * Compte les églises filtrées avec coordonnées valides
 */
export const countFilteredEglises = (eglises, filters) => {
  return eglises.filter(e => 
    e.latitude && e.longitude && matchesFilters(e, filters)
  ).length;
};

/**
 * Vérifie si une église a des coordonnées valides
 */
export const hasValidCoordinates = (eglise) => {
  return eglise &&
    eglise.latitude &&
    eglise.longitude &&
    !isNaN(parseFloat(eglise.latitude)) &&
    !isNaN(parseFloat(eglise.longitude)) &&
    eglise.IdEglise;
};

// ==================== STYLE DE LA CARTE ====================
export const mapStyle = [
  {
    "elementType": "geometry",
    "stylers": [{ "color": "#f2f2f2" }]
  },
  {
    "elementType": "labels.icon",
    "stylers": [{ "visibility": "off" }]
  },
  {
    "elementType": "labels.text.fill",
    "stylers": [{ "color": "#616161" }]
  },
  {
    "elementType": "labels.text.stroke",
    "stylers": [{ "color": "#f5f5f5" }]
  },
  {
    "featureType": "administrative",
    "elementType": "geometry.stroke",
    "stylers": [
      { "color": "#a0a0a0" },
      { "visibility": "on" },
      { "weight": 1.5 }
    ]
  },
  {
    "featureType": "administrative.land_parcel",
    "stylers": [{ "visibility": "off" }]
  },
  {
    "featureType": "administrative.neighborhood",
    "stylers": [{ "visibility": "off" }]
  },
  {
    "featureType": "poi",
    "elementType": "geometry",
    "stylers": [{ "color": "#eeeeee" }]
  },
  {
    "featureType": "poi",
    "elementType": "labels.text",
    "stylers": [{ "visibility": "off" }]
  },
  {
    "featureType": "poi.business",
    "stylers": [{ "visibility": "off" }]
  },
  {
    "featureType": "poi.park",
    "elementType": "geometry",
    "stylers": [{ "color": "#e5e5e5" }]
  },
  {
    "featureType": "road",
    "elementType": "geometry",
    "stylers": [{ "color": "#ffffff" }]
  },
  {
    "featureType": "road",
    "elementType": "geometry.stroke",
    "stylers": [
      { "color": "#c9c9c9" },
      { "weight": 1 }
    ]
  },
  {
    "featureType": "road",
    "elementType": "labels",
    "stylers": [{ "visibility": "off" }]
  },
  {
    "featureType": "road.arterial",
    "elementType": "geometry",
    "stylers": [{ "color": "#f5f5f5" }]
  },
  {
    "featureType": "road.highway",
    "elementType": "geometry",
    "stylers": [{ "color": "#dadada" }]
  },
  {
    "featureType": "road.local",
    "elementType": "geometry",
    "stylers": [{ "color": "#ffffff" }]
  },
  {
    "featureType": "transit",
    "stylers": [{ "visibility": "off" }]
  },
  {
    "featureType": "water",
    "elementType": "geometry",
    "stylers": [{ "color": "#c9e7f7" }]
  }
];
