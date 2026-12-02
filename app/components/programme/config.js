// Configuration des sections et champs
export const SECTIONS_CONFIG = {
  accueil: {
    title: 'Accueil & Direction',
    icon: 'people',
    color: '#4376ab',
    fields: ['conducteur', 'dirigeant_louange']
  },
  priere: {
    title: 'Prière & Adoration',
    icon: 'flame',
    color: '#9b59b6',
    fields: ['ouverture', 'priere_intense1', 'priere_intense2', 'priere_intense3', 'adoration']
  },
  enseignement: {
    title: 'Enseignement',
    icon: 'book',
    color: '#27ae60',
    fields: ['etude', 'predication', 'predication2', 'predication3']
  },
  intercession: {
    title: 'Intercession',
    icon: 'hand-left',
    color: '#e67e22',
    fields: ['intercession', 'session2', 'session3']
  },
  offrandes: {
    title: 'Offrandes & Dîmes',
    icon: 'gift',
    color: '#e74c3c',
    fields: ['offrande', 'priere_offrande']
  },
  sainte_cene_section: {
    title: 'Sainte-Cène',
    icon: 'wine',
    color: '#8e44ad',
    fields: ['sainte_cene'],
    conditionalDisplay: true
  },
  cloture: {
    title: 'Clôture',
    icon: 'flag',
    color: '#3498db',
    fields: ['cloture']
  }
};

// Labels conviviaux pour les champs
export const fieldLabels = {
  conducteur: { label: "Conducteur", icon: "mic", description: "Personne qui dirige le culte" },
  dirigeant_louange: { label: "Dirigeant de louange", labelSainteCene: "Dirigeant des chants", icon: "musical-note", description: "Leader de la louange" },
  ouverture: { label: "Prière d'ouverture", icon: "sunny", description: "Ouvre le culte par la prière" },
  priere_intense1: { label: "1ère Prière intense", icon: "flame", description: "Premier temps de prière fervente" },
  priere_intense2: { label: "2ème Prière intense", icon: "flame", description: "Second temps de prière fervente" },
  priere_intense3: { label: "3ème Prière intense", icon: "flame", description: "Troisième temps de prière fervente" },
  etude: { label: "Étude Biblique", icon: "book", description: "Enseignement de la Parole" },
  adoration: { label: "Adoration", icon: "heart", description: "Temps de louange" },
  predication: { label: "Prédication", icon: "megaphone", description: "Message principal" },
  predication2: { label: "2ème Prédication", icon: "megaphone", description: "Second message" },
  predication3: { label: "3ème Prédication", icon: "megaphone", description: "Troisième message" },
  intercession: { label: "Intercession", icon: "hand-left", description: "Prière d'intercession" },
  session2: { label: "2ème Session de prière", icon: "hand-left", description: "Second temps d'intercession" },
  session3: { label: "3ème Session de prière", icon: "hand-left", description: "Troisième temps d'intercession" },
  offrande: { label: "Offrande", icon: "gift", description: "Collecte des offrandes" },
  priere_offrande: { label: "Prière d'offrande", icon: "pricetag", description: "Bénédiction des offrandes" },
  sainte_cene: { label: "Sainte-Cène", icon: "wine", description: "Communion" },
  cloture: { label: "Clôture", icon: "flag", description: "Prière de clôture" },
};

export const getFieldLabel = (key, isSainteCene = false) => {
  if (isSainteCene && fieldLabels[key]?.labelSainteCene) {
    return fieldLabels[key].labelSainteCene;
  }
  return fieldLabels[key]?.label || key;
};

export const getFieldIcon = (key) => fieldLabels[key]?.icon || "person";
export const getFieldDescription = (key) => fieldLabels[key]?.description || "";

export const getTypeIcon = (typeId) => {
  const icons = {
    '1': 'sunny',
    '2': 'flame',
    '3': 'wine',
    '4': 'people',
    '5': 'book',
    '6': 'moon',
    '7': 'star',
    '8': 'heart',
    '9': 'flash',
  };
  return icons[typeId] || 'calendar';
};

export const generateTimeSlots = () => {
  const slots = [];
  for (let h = 0; h < 24; h++) {
    for (let m = 0; m < 60; m += 5) {
      const hour = h.toString().padStart(2, '0');
      const minute = m.toString().padStart(2, '0');
      slots.push(`${hour}:${minute}`);
    }
  }
  return slots;
};