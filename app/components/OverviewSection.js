import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Dimensions,
  Animated,
  FlatList,
  TextInput,
  Platform,
  Linking,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';

const { width, height } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;
const FEATURED_HEIGHT = 200;

const ModernChurchCarousel = ({ eglises, navigation, onVideoPress }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('all');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' ou 'list'
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const scrollY = useRef(new Animated.Value(0)).current;
  const featuredScrollRef = useRef(null);
  const featuredIndexRef = useRef(0);
  const [hasAnimated, setHasAnimated] = useState(false);

  // Marquer les animations comme terminées après le premier render
  useEffect(() => {
    const timer = setTimeout(() => setHasAnimated(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  // Filtrer les églises
  const filteredEglises = eglises.filter(eglise => {
    const matchSearch = eglise.NomEglise?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                       eglise.Adresse?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchDistrict = selectedDistrict === 'all' || eglise.NomDistrict === selectedDistrict;
    return matchSearch && matchDistrict;
  });

  // Obtenir les districts uniques
  const districts = ['all', ...new Set(eglises.map(e => e.NomDistrict).filter(Boolean))];

  // Auto-scroll pour le featured carousel - utilise useRef pour éviter les re-renders
  useEffect(() => {
    if (filteredEglises.length > 1) {
      const interval = setInterval(() => {
        const maxIndex = Math.min(filteredEglises.length, 5) - 1;
        const nextIndex = featuredIndexRef.current >= maxIndex ? 0 : featuredIndexRef.current + 1;
        featuredIndexRef.current = nextIndex;
        
        featuredScrollRef.current?.scrollToIndex({ 
          index: nextIndex, 
          animated: true,
          viewPosition: 0.5
        });
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [filteredEglises.length]);

  const openSocialLink = (url) => {
    if (url) {
      Linking.openURL(url).catch((err) => 
        console.error('Erreur lors de l\'ouverture du lien:', err)
      );
    }
  };

  // Header avec recherche et filtres
  const HeaderSection = () => (
    <View style={styles.headerSection}>
      {/* Barre de recherche moderne */}
      <Animatable.View 
        animation={hasAnimated ? undefined : "fadeInDown"} 
        duration={600} 
        style={styles.searchContainer}
      >
        <View style={styles.searchInputWrapper}>
          <Ionicons name="search" size={20} color="#4376ab" />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher une assemblée..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#999" />
            </TouchableOpacity>
          )}
        </View>
        
        {/* Toggle view mode */}
        <View style={styles.viewToggle}>
          <TouchableOpacity
            style={[styles.viewToggleBtn, viewMode === 'grid' && styles.viewToggleActive]}
            onPress={() => setViewMode('grid')}
          >
            <Ionicons name="grid" size={18} color={viewMode === 'grid' ? '#fff' : '#4376ab'} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.viewToggleBtn, viewMode === 'list' && styles.viewToggleActive]}
            onPress={() => setViewMode('list')}
          >
            <Ionicons name="list" size={18} color={viewMode === 'list' ? '#fff' : '#4376ab'} />
          </TouchableOpacity>
        </View>
      </Animatable.View>

      {/* Filtres par district */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.filtersScroll}
        contentContainerStyle={styles.filtersContainer}
      >
        {districts.map((district, index) => (
          <Animatable.View
            key={district}
            animation={hasAnimated ? undefined : "fadeInUp"}
            delay={hasAnimated ? 0 : index * 100}
            duration={400}
          >
            <TouchableOpacity
              style={[
                styles.filterChip,
                selectedDistrict === district && styles.filterChipActive
              ]}
              onPress={() => setSelectedDistrict(district)}
            >
              {selectedDistrict === district && (
                <LinearGradient
                  colors={['#4376ab', '#357abd']}
                  style={StyleSheet.absoluteFill}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
              )}
              <Text style={[
                styles.filterChipText,
                selectedDistrict === district && styles.filterChipTextActive
              ]}>
                {district === 'all' ? '🏠 Toutes' : `📍 ${district}`}
              </Text>
            </TouchableOpacity>
          </Animatable.View>
        ))}
      </ScrollView>

      {/* Stats rapides */}
      <View style={styles.statsRow}>
        <View style={styles.statBadge}>
          <Ionicons name="business" size={16} color="#4376ab" />
          <Text style={styles.statBadgeText}>{filteredEglises.length} assemblées</Text>
        </View>
        <View style={styles.statBadge}>
          <Ionicons name="location" size={16} color="#4376ab" />
          <Text style={styles.statBadgeText}>{districts.length - 1} districts</Text>
        </View>
      </View>
    </View>
  );

  // Featured Church Card (grande carte en vedette)
  const FeaturedCard = ({ item, index }) => {
    const scaleAnim = useRef(new Animated.Value(1)).current;

    const handlePressIn = () => {
      Animated.spring(scaleAnim, {
        toValue: 0.98,
        useNativeDriver: true,
      }).start();
    };

    const handlePressOut = () => {
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
      }).start();
    };

    const voyelles = ['A', 'E', 'I', 'O', 'U', 'Y'];

    const article = voyelles.includes(item.NomDistrict[0].toUpperCase())
      ? "d’"
      : "de ";


    return (
      <Animated.View style={[styles.featuredCard, { transform: [{ scale: scaleAnim }] }]}>
        <TouchableOpacity
          activeOpacity={0.9}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={() => navigation.navigate('ModalStack', {
            screen: 'Eglise',
            params: { eglise: item }
          })}
          style={styles.featuredTouchable}
        >
          <Image
            source={item.Banniere ? { uri: item.Banniere } : require("../../assets/slogan.jpg")}
            style={styles.featuredImage}
          />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.8)']}
            style={styles.featuredGradient}
          />
          
          {/* Badge Featured 
          <View style={styles.featuredBadge}>
            <Ionicons name="star" size={12} color="#FFD700" />
            <Text style={styles.featuredBadgeText}>À la une</Text>
          </View>*/}

          {/* Contenu */}
          <View style={styles.featuredContent}>
            <Text style={styles.featuredName}>{item.NomEglise} {item.TenantTitre == 1 && "⭐"}</Text>
            <View style={styles.featuredLocation}>
              <Ionicons name="location" size={14} color="rgba(255,255,255,0.9)" />
              <Text style={styles.featuredLocationText}>District {article}{item.NomDistrict}</Text>
            </View>
          </View>

          {/* Quick Actions */}
          <View style={styles.featuredActions}>
            <TouchableOpacity 
              style={styles.featuredActionBtn}
              onPress={() => onVideoPress(item.VideoPresentation, item.NomEglise)}
            >
              <Ionicons name="play-circle" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  // Indicateurs du carousel - utiliser un state local qui se met à jour uniquement sur scroll manuel
  const FeaturedIndicators = () => {
    const [localIndex, setLocalIndex] = useState(0);
    
    // Synchroniser avec le ref
    useEffect(() => {
      const syncInterval = setInterval(() => {
        setLocalIndex(featuredIndexRef.current);
      }, 100);
      return () => clearInterval(syncInterval);
    }, []);

    return (
      <View style={styles.indicatorsContainer}>
        {filteredEglises.slice(0, 5).map((_, index) => (
          <View
            key={index}
            style={[
              styles.indicator,
              localIndex === index && styles.indicatorActive
            ]}
          />
        ))}
      </View>
    );
  };

  // Grid Card (carte en grille)
  const GridCard = ({ item, index }) => {
    const animDelay = hasAnimated ? 0 : (index % 4) * 100;

  const voyelles = ['A', 'E', 'I', 'O', 'U', 'Y'];

    const article = voyelles.includes(item.NomDistrict[0].toUpperCase())
      ? "d’"
      : "de ";

    return (
      <Animatable.View
        animation={hasAnimated ? undefined : "fadeInUp"}
        delay={animDelay}
        duration={500}
        style={styles.gridCardWrapper}
      >
        <TouchableOpacity
          style={styles.gridCard}
          activeOpacity={0.9}
          onPress={() => navigation.navigate('ModalStack', {
            screen: 'Eglise',
            params: { eglise: item }
          })}
        >
          {/* Image avec overlay */}
          <View style={styles.gridImageContainer}>
            <Image
              source={item.Banniere ? { uri: item.Banniere } : require("../../assets/slogan.jpg")}
              style={styles.gridImage}
            />
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.7)']}
              style={styles.gridImageOverlay}
            />
            
            {/* Social icons */}
            <View style={styles.gridSocialRow}>
              {item.Instagram && (
                <TouchableOpacity 
                  style={styles.gridSocialIcon}
                  onPress={() => openSocialLink(item.Instagram)}
                >
                  <LinearGradient
                    colors={['#833AB4', '#FD1D1D', '#F77737']}
                    style={styles.gridSocialGradient}
                  >
                    <Ionicons name="logo-instagram" size={12} color="#fff" />
                  </LinearGradient>
                </TouchableOpacity>
              )}
              {item.Tiktok && (
                <TouchableOpacity 
                  style={[styles.gridSocialIcon, { backgroundColor: '#000' }]}
                  onPress={() => openSocialLink(item.Tiktok)}
                >
                  <Ionicons name="logo-tiktok" size={12} color="#fff" />
                </TouchableOpacity>
              )}
            </View>

            {/* Play button si vidéo disponible */}
            {item.VideoPresentation && (
              <TouchableOpacity
                style={styles.gridPlayBtn}
                onPress={() => onVideoPress(item.VideoPresentation, item.NomEglise)}
              >
                <BlurView intensity={30} style={styles.gridPlayBlur}>
                  <Ionicons name="play" size={16} color="#fff" />
                </BlurView>
              </TouchableOpacity>
            )}
          </View>

          {/* Info */}
          <View style={styles.gridInfo}>
            <Text style={styles.gridName} numberOfLines={1}>{item.NomEglise} {item.TenantTitre== 1 && "⭐"}</Text>
            <View style={styles.gridLocationRow}>
              <Ionicons name="location-outline" size={12} color="#4376ab" />
              <Text style={styles.gridLocation}>
                District {article}{item.NomDistrict}
              </Text>
            </View>
            <Text style={styles.gridAddress} numberOfLines={2}>{item.Adresse}</Text>
          </View>

          {/* Action button */}
          <TouchableOpacity
            style={styles.gridExploreBtn}
            onPress={() => navigation.navigate('ModalStack', {
              screen: 'Eglise',
              params: { eglise: item }
            })}
          >
            <LinearGradient
              colors={['#4376ab', '#357abd']}
              style={styles.gridExploreBtnGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.gridExploreBtnText}>Explorer</Text>
              <Ionicons name="arrow-forward" size={14} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </TouchableOpacity>
      </Animatable.View>
    );
  };

  // List Card (carte en liste)
  const ListCard = ({ item, index }) => (
    voyelles = ['A', 'E', 'I', 'O', 'U', 'Y'],

    article = voyelles.includes(item.NomDistrict[0].toUpperCase())
      ? "d’"
      : "de ",
    <Animatable.View
      animation={hasAnimated ? undefined : "fadeInLeft"}
      delay={hasAnimated ? 0 : index * 80}
      duration={400}
      style={styles.listCardWrapper}
    >
      <TouchableOpacity
        style={styles.listCard}
        activeOpacity={0.9}
        onPress={() => navigation.navigate('ModalStack', {
          screen: 'Eglise',
          params: { eglise: item }
        })}
      >
        {/* Image */}
        <View style={styles.listImageContainer}>
          <Image
            source={item.Banniere ? { uri: item.Banniere } : require("../../assets/slogan.jpg")}
            style={styles.listImage}
          />
          {item.VideoPresentation && (
            <TouchableOpacity
              style={styles.listPlayBtn}
              onPress={() => onVideoPress(item.VideoPresentation, item.NomEglise)}
            >
              <Ionicons name="play-circle" size={28} color="#fff" />
            </TouchableOpacity>
          )}
        </View>

        {/* Info */}
        <View style={styles.listInfo}>
          <Text style={styles.listName} numberOfLines={1}>{item.NomEglise}</Text>
          <View style={styles.listLocationRow}>
            <Ionicons name="location" size={14} color="#4376ab" />
            <Text style={styles.listLocation}>District {article}{item.NomDistrict}</Text>
          </View>
          <Text style={styles.listAddress} numberOfLines={2}>{item.Adresse}</Text>
          
          {/* Social & Action */}
          <View style={styles.listBottomRow}>
            <View style={styles.listSocialRow}>
              {item.Instagram && (
                <TouchableOpacity onPress={() => openSocialLink(item.Instagram)}>
                  <Ionicons name="logo-instagram" size={18} color="#833AB4" />
                </TouchableOpacity>
              )}
              {item.Tiktok && (
                <TouchableOpacity onPress={() => openSocialLink(item.Tiktok)}>
                  <Ionicons name="logo-tiktok" size={18} color="#000" />
                </TouchableOpacity>
              )}
            </View>
            <TouchableOpacity style={styles.listExploreBtn}>
              <Ionicons name="chevron-forward" size={20} color="#4376ab" />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Animatable.View>
  );

  // Empty State
  const EmptyState = () => (
    <Animatable.View animation="fadeIn" style={styles.emptyState}>
      <Ionicons name="search-outline" size={64} color="#ccc" />
      <Text style={styles.emptyStateTitle}>Aucune assemblée trouvée</Text>
      <Text style={styles.emptyStateSubtitle}>
        Essayez de modifier vos critères de recherche
      </Text>
      <TouchableOpacity
        style={styles.emptyStateBtn}
        onPress={() => {
          setSearchQuery('');
          setSelectedDistrict('all');
        }}
      >
        <Text style={styles.emptyStateBtnText}>Réinitialiser les filtres</Text>
      </TouchableOpacity>
    </Animatable.View>
  );

  return (
    <View style={styles.container}>
      <HeaderSection />

      {filteredEglises.length === 0 ? (
        <EmptyState />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Featured Carousel */}
          {filteredEglises.length > 0 && (
            <View style={styles.featuredSection}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>✨ À la une</Text>
              </View>
              <FlatList
                ref={featuredScrollRef}
                data={filteredEglises.slice(0, 5)}
                renderItem={({ item, index }) => <FeaturedCard item={item} index={index} />}
                keyExtractor={(item) => `featured-${item.IdEglise}`}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                snapToInterval={width - 32}
                decelerationRate="fast"
                onMomentumScrollEnd={(e) => {
                  const index = Math.round(e.nativeEvent.contentOffset.x / (width - 32));
                  featuredIndexRef.current = index;
                }}
              />
              <FeaturedIndicators />
            </View>
          )}

          {/* Section principale */}
          <View style={styles.mainSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>🏛️ Toutes les assemblées</Text>
              <Text style={styles.sectionSubtitle}>{filteredEglises.length} résultats</Text>
            </View>

            {viewMode === 'grid' ? (
              <View style={styles.gridContainer}>
                {filteredEglises.map((item, index) => (
                  <GridCard key={item.IdEglise} item={item} index={index} />
                ))}
              </View>
            ) : (
              <View style={styles.listContainer}>
                {filteredEglises.map((item, index) => (
                  <ListCard key={item.IdEglise} item={item} index={index} />
                ))}
              </View>
            )}
          </View>
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },

  // Header Section
  headerSection: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  searchInputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#4376ab',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#333',
    paddingVertical: 0,
  },
  viewToggle: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 4,
    shadowColor: '#4376ab',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  viewToggleBtn: {
    padding: 10,
    borderRadius: 10,
  },
  viewToggleActive: {
    backgroundColor: '#4376ab',
  },

  // Filters
  filtersScroll: {
    marginTop: 16,
  },
  filtersContainer: {
    paddingRight: 16,
    gap: 10,
    marginBottom: 3,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#fff',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  filterChipActive: {
    shadowColor: '#4376ab',
    shadowOpacity: 0.3,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  filterChipTextActive: {
    color: '#fff',
  },

  // Stats Row
  statsRow: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 12,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(74, 144, 226, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  statBadgeText: {
    fontSize: 12,
    color: '#4376ab',
    fontWeight: '600',
  },

  // Featured Section
  featuredSection: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  sectionSubtitle: {
    fontSize: 13,
    color: '#999',
  },

  // Featured Card
  featuredCard: {
    width: width - 32,
    marginHorizontal: 16,
    height: FEATURED_HEIGHT,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#fff',
    shadowColor: '#4376ab',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  featuredTouchable: {
    flex: 1,
  },
  featuredImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  featuredGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  featuredBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  featuredBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  featuredContent: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 60,
  },
  featuredName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  featuredLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  featuredLocationText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
  },
  featuredActions: {
    position: 'absolute',
    bottom: 16,
    right: 16,
  },
  featuredActionBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(74, 144, 226, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Indicators
  indicatorsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 12,
    gap: 8,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(74, 144, 226, 0.3)',
  },
  indicatorActive: {
    width: 24,
    backgroundColor: '#4376ab',
  },

  // Main Section
  mainSection: {
    paddingHorizontal: 16,
  },

  // Grid
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridCardWrapper: {
    width: CARD_WIDTH,
    marginBottom: 16,
  },
  gridCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#4376ab',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
  gridImageContainer: {
    height: 120,
    position: 'relative',
  },
  gridImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  gridImageOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  gridSocialRow: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    gap: 6,
  },
  gridSocialIcon: {
    width: 26,
    height: 26,
    borderRadius: 13,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  gridSocialGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  gridPlayBtn: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    borderRadius: 16,
    overflow: 'hidden',
  },
  gridPlayBlur: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  gridInfo: {
    padding: 12,
  },
  gridName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  gridLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginBottom: 4,
  },
  gridLocation: {
    fontSize: 12,
    color: '#4376ab',
    fontWeight: '500',
  },
  gridAddress: {
    fontSize: 11,
    color: '#999',
    lineHeight: 16,
  },
  gridExploreBtn: {
    margin: 12,
    marginTop: 8,
    borderRadius: 12,
    overflow: 'hidden',
  },
  gridExploreBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    gap: 6,
  },
  gridExploreBtnText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },

  // List
  listContainer: {
    gap: 12,
  },
  listCardWrapper: {
    width: '100%',
  },
  listCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#4376ab',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  listImageContainer: {
    width: 100,
    height: 120,
    position: 'relative',
  },
  listImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  listPlayBtn: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginTop: -14,
    marginLeft: -14,
  },
  listInfo: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  listName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
  },
  listLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  listLocation: {
    fontSize: 13,
    color: '#4376ab',
    fontWeight: '500',
  },
  listAddress: {
    fontSize: 12,
    color: '#999',
    lineHeight: 18,
  },
  listBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  listSocialRow: {
    flexDirection: 'row',
    gap: 12,
  },
  listExploreBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(74, 144, 226, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Empty State
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateSubtitle: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginBottom: 24,
  },
  emptyStateBtn: {
    backgroundColor: '#4376ab',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
  },
  emptyStateBtnText: {
    color: '#fff',
    fontWeight: '600',
  },
});

export default ModernChurchCarousel;