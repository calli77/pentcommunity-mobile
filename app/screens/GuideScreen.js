import { API_URL } from '../config/api';
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  TextInput,
  ActivityIndicator,
  Platform,
} from "react-native";
import { Ionicons, MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Animatable from "react-native-animatable";
import { LinearGradient } from 'expo-linear-gradient';
import axios from "axios";

// ==================== COULEURS DA ====================
const COLORS = {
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
  textLight: '#8395a7',
};

// ==================== ICÔNES PAR CATÉGORIE ====================
const getCategoryIcon = (title) => {
  const titleLower = title?.toLowerCase() || '';
  
  if (titleLower.includes('baptême') || titleLower.includes('bapteme')) return 'water';
  if (titleLower.includes('prière') || titleLower.includes('priere')) return 'hands-pray';
  if (titleLower.includes('bible') || titleLower.includes('écriture')) return 'book-open-variant';
  if (titleLower.includes('salut') || titleLower.includes('salvation')) return 'cross';
  if (titleLower.includes('esprit') || titleLower.includes('saint')) return 'dove';
  if (titleLower.includes('église') || titleLower.includes('eglise')) return 'church';
  if (titleLower.includes('mariage') || titleLower.includes('couple')) return 'heart-multiple';
  if (titleLower.includes('famille') || titleLower.includes('enfant')) return 'account-group';
  if (titleLower.includes('dîme') || titleLower.includes('dime') || titleLower.includes('offrande')) return 'hand-coin';
  if (titleLower.includes('foi')) return 'shield-cross';
  if (titleLower.includes('péché') || titleLower.includes('peche')) return 'alert-circle';
  if (titleLower.includes('pardon')) return 'hand-heart';
  if (titleLower.includes('mort') || titleLower.includes('vie éternelle')) return 'infinity';
  if (titleLower.includes('jésus') || titleLower.includes('christ')) return 'cross-celtic';
  if (titleLower.includes('dieu')) return 'creation';
  
  return 'help-circle-outline'; // Icône par défaut
};

// ==================== COMPOSANT ACCORDION ITEM ====================
const AccordionItem = ({ section, index, isExpanded, onToggle }) => {
  const iconName = getCategoryIcon(section.title);
  
  return (
    <Animatable.View
      animation="fadeInUp"
      delay={100 + index * 80}
      style={styles.accordionContainer}
    >
      <TouchableOpacity
        style={[
          styles.accordionHeader,
          isExpanded && styles.accordionHeaderExpanded
        ]}
        onPress={onToggle}
        activeOpacity={0.8}
      >
        {/* Icône */}
        <View style={[
          styles.iconContainer,
          isExpanded && styles.iconContainerExpanded
        ]}>
          <MaterialCommunityIcons 
            name={iconName} 
            size={22} 
            color={isExpanded ? COLORS.white : COLORS.primary} 
          />
        </View>

        {/* Titre */}
        <Text style={[
          styles.accordionTitle,
          isExpanded && styles.accordionTitleExpanded
        ]}>
          {section.title}
        </Text>

        {/* Chevron */}
        <View style={[
          styles.chevronContainer,
          isExpanded && styles.chevronContainerExpanded
        ]}>
          <Ionicons 
            name={isExpanded ? "chevron-up" : "chevron-down"} 
            size={20} 
            color={isExpanded ? COLORS.primary : COLORS.textLight} 
          />
        </View>
      </TouchableOpacity>

      {/* Contenu */}
      {isExpanded && (
        <Animatable.View 
          animation="fadeIn" 
          duration={300}
          style={styles.accordionContent}
        >
          <View style={styles.contentDivider} />
          <Text style={styles.contentText}>{section.content}</Text>
          
          {/* Footer avec verset ou source si disponible */}
          {section.verse && (
            <View style={styles.verseContainer}>
              <Ionicons name="book" size={14} color={COLORS.warning} />
              <Text style={styles.verseText}>{section.verse}</Text>
            </View>
          )}
        </Animatable.View>
      )}
    </Animatable.View>
  );
};

// ==================== COMPOSANT PRINCIPAL ====================
const GuideScreen = ({ navigation }) => {
  const [expandedSection, setExpandedSection] = useState(null);
  const [sections, setSections] = useState([]);
  const [filteredSections, setFilteredSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchSection();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredSections(sections);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = sections.filter(section => 
        section.title?.toLowerCase().includes(query) ||
        section.content?.toLowerCase().includes(query)
      );
      setFilteredSections(filtered);
    }
  }, [searchQuery, sections]);

  const fetchSection = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/Api/section.php`
      );
      setSections(response.data);
      setFilteredSections(response.data);
    } catch (error) {
      console.error("Erreur:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleSection = (index) => {
    setExpandedSection(expandedSection === index ? null : index);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setExpandedSection(null);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primaryDarker} />

      {/* Header */}
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryDark]}
        style={styles.header}
      >
        {/* Top Row */}
        <View style={styles.headerTopRow}>
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={22} color={COLORS.white} />
          </TouchableOpacity>

          <View style={styles.headerBadge}>
            <MaterialCommunityIcons name="book-open-page-variant" size={16} color={COLORS.warning} />
            <Text style={styles.headerBadgeText}>{sections.length} articles</Text>
          </View>
        </View>

        {/* Title Section */}
        <Animatable.View animation="fadeIn" style={styles.titleSection}>
          <View style={styles.titleIconContainer}>
            <MaterialCommunityIcons name="help-circle" size={36} color={COLORS.white} />
          </View>
          <View style={styles.titleContent}>
            <Text style={styles.headerTitle}>Guide Spirituel</Text>
            <Text style={styles.headerSubtitle}>Réponses à vos questions de foi</Text>
          </View>
        </Animatable.View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={COLORS.textLight} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher un sujet..."
            placeholderTextColor={COLORS.textLight}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
              <Ionicons name="close-circle" size={20} color={COLORS.textLight} />
            </TouchableOpacity>
          )}
        </View>
      </LinearGradient>

      {/* Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Chargement du guide...</Text>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContainer}
        >
          {/* Résultats de recherche */}
          {searchQuery.length > 0 && (
            <Animatable.View animation="fadeIn" style={styles.searchResultsInfo}>
              <Text style={styles.searchResultsText}>
                {filteredSections.length} résultat{filteredSections.length !== 1 ? 's' : ''} 
                {' '}pour "{searchQuery}"
              </Text>
            </Animatable.View>
          )}

          {/* Liste des sections */}
          {filteredSections.length > 0 ? (
            filteredSections.map((section, index) => (
              <AccordionItem
                key={section.id || index}
                section={section}
                index={index}
                isExpanded={expandedSection === index}
                onToggle={() => toggleSection(index)}
              />
            ))
          ) : (
            <Animatable.View animation="fadeIn" style={styles.emptyContainer}>
              <View style={styles.emptyIconContainer}>
                <Ionicons name="search" size={50} color={COLORS.grayMedium} />
              </View>
              <Text style={styles.emptyTitle}>Aucun résultat</Text>
              <Text style={styles.emptyText}>
                Essayez avec d'autres mots-clés
              </Text>
              <TouchableOpacity style={styles.clearSearchButton} onPress={clearSearch}>
                <Text style={styles.clearSearchText}>Effacer la recherche</Text>
              </TouchableOpacity>
            </Animatable.View>
          )}

          {/* Footer */}
          <View style={styles.footer}>
            <MaterialCommunityIcons name="cross" size={24} color={COLORS.grayMedium} />
            <Text style={styles.footerText}>
              "Ta parole est une lampe à mes pieds et une lumière sur mon sentier"
            </Text>
            <Text style={styles.footerVerse}>Psaume 119:105</Text>
          </View>
        </ScrollView>
      )}
    </View>
  );
};

// ==================== STYLES ====================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.grayLight,
  },

  // Header
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : StatusBar.currentHeight + 16,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  headerBadgeText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '600',
  },
  titleSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  titleIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  titleContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },

  // Search
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 50,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.textDark,
  },
  clearButton: {
    padding: 4,
  },

  // Loading
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: COLORS.textMuted,
  },

  // Scroll
  scrollContainer: {
    padding: 16,
    paddingBottom: 40,
  },

  // Search Results
  searchResultsInfo: {
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  searchResultsText: {
    fontSize: 14,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },

  // Accordion
  accordionContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
  },
  accordionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  accordionHeaderExpanded: {
    backgroundColor: '#f8fafc',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#e8f0f7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  iconContainerExpanded: {
    backgroundColor: COLORS.primary,
  },
  accordionTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  accordionTitleExpanded: {
    color: COLORS.primary,
  },
  chevronContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.grayLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chevronContainerExpanded: {
    backgroundColor: '#e8f0f7',
  },

  // Content
  accordionContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  contentDivider: {
    height: 1,
    backgroundColor: COLORS.grayMedium,
    marginBottom: 16,
    marginLeft: 58,
  },
  contentText: {
    fontSize: 15,
    color: COLORS.textMuted,
    lineHeight: 24,
    marginLeft: 58,
  },
  verseContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    marginLeft: 58,
    backgroundColor: '#fff8f0',
    padding: 12,
    borderRadius: 10,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.warning,
  },
  verseText: {
    fontSize: 13,
    color: COLORS.warningDark,
    fontStyle: 'italic',
    marginLeft: 8,
    flex: 1,
  },

  // Empty
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textDark,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  clearSearchButton: {
    marginTop: 20,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: COLORS.primary,
    borderRadius: 25,
  },
  clearSearchText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
  },

  // Footer
  footer: {
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 20,
    marginTop: 20,
  },
  footerText: {
    fontSize: 14,
    color: COLORS.textLight,
    textAlign: 'center',
    fontStyle: 'italic',
    marginTop: 12,
    lineHeight: 22,
  },
  footerVerse: {
    fontSize: 12,
    color: COLORS.primary,
    marginTop: 8,
    fontWeight: '600',
  },
});

export default GuideScreen;