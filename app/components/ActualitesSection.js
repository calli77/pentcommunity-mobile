import { API_URL } from '../config/api';
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  SafeAreaView,
  Image,
  TouchableOpacity,
  Dimensions,
  RefreshControl,
  Share,
  StatusBar
} from "react-native";
import axios from "axios";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Ionicons, FontAwesome, MaterialCommunityIcons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");

const ActualitesScreen = () => {
  const [actualites, setActualites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState("Tous");
  const [activeImageIndices, setActiveImageIndices] = useState({});
  const [imageHeight, setImageHeight] = useState(200);

  const filterOptions = ["Tous", "Églises", "Districts", "Événements"];

  useEffect(() => {
    fetchActualites();
  }, []);

  const fetchActualites = async () => {
    try {
      const response = await axios.get(`${API_URL}/Api/annoncelist.php`);
      setActualites(response.data);
      setLoading(false);
      setRefreshing(false);
    } catch (error) {
      console.error("Erreur lors de la récupération des actualités:", error);
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchActualites();
  };

  const updateActiveImageIndex = (itemId, index) => {
    setActiveImageIndices(prev => ({
      ...prev,
      [itemId]: index
    }));
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffTime = Math.abs(now - date);
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 0) {
        return "Aujourd'hui";
      } else if (diffDays === 1) {
        return "Hier";
      } else if (diffDays < 7) {
        return `Il y a ${diffDays} jours`;
      } else {
        return format(date, "dd MMM yyyy", { locale: fr });
      }
    } catch (error) {
      return dateString;
    }
  };

  const handleShare = async (item) => {
    try {
      await Share.share({
        message: `${item.Titre || ""}\n\n${item.Description || ""}\n\ntélécharge l'application PentCommunity sur Google Play ou App Store pour plus d'actualités sur l'Église Pentecôte en France !\n\nhttps://linktr.ee/Pentcommunity`,
        url: item.MediaUrl || undefined,
      });
    } catch (error) {
      console.error("Erreur lors du partage:", error);
    }
  };

  const filteredActualites = activeFilter === "Tous" 
    ? actualites 
    : actualites.filter(item => {
        if (activeFilter === "Districts" && item.NomDistrict) return true;
        if (activeFilter === "Églises" && item.NomEglise) return true;
        if (activeFilter === "Événements" && item.Type === "Événement") return true;
        return false;
      });

  const renderActualite = ({ item, index }) => {
    const itemId = item.id || item.idActualite || item.idAnnonce || `item-${index}`;
    const activeImageIndex = activeImageIndices[itemId] || 0;
    
    const handleScroll = (event) => {
      const slideWidth = width - 32;
      const offset = event.nativeEvent.contentOffset.x;
      const activeIndex = Math.round(offset / slideWidth);
      updateActiveImageIndex(itemId, activeIndex);
    };

    const handleImageLoad = (event) => {
      const { width: imgWidth, height: imgHeight } = event.nativeEvent.source;
      const containerWidth = width - 32;
      const aspectRatio = imgHeight / imgWidth;
      const calculatedHeight = containerWidth * aspectRatio;
      
      // Limiter la hauteur entre 150px et 400px pour éviter les images trop petites ou trop grandes
      const finalHeight = Math.max(150, Math.min(400, calculatedHeight));
      setImageHeight(finalHeight);
    };
    
    const mediaContent = () => {
      if (item.MediaType === "image" || item.Images || item.MediaUrl) {
        if (item.Images && item.Images.length > 0) {
          return (
            <View style={[styles.mediaContentContainer, { height: imageHeight }]}>
              <FlatList
                data={item.Images}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onScroll={handleScroll}
                scrollEventThrottle={16}
                ItemSeparatorComponent={() => <View style={{ width: 1 }} />}
                keyExtractor={(_, imgIndex) => `${itemId}-img-${imgIndex}`}
                renderItem={({ item: imgUrl }) => (
                  <Image
                    source={{ uri: imgUrl }}
                    style={[styles.mediaContent, { width: width - 32, height: imageHeight }]}
                    resizeMode="cover"
                    onLoad={handleImageLoad}
                  />
                )}
              />
              {item.Images.length > 1 && (
                <View style={styles.paginationContainer}>
                  {item.Images.map((_, index) => (
                    <View
                      key={`dot-${index}`}
                      style={[
                        styles.paginationDot,
                        index === activeImageIndex && styles.paginationDotActive
                      ]}
                    />
                  ))}
                </View>
              )}
            </View>
          );
        } else if (item.MediaUrl) {
          return (
            <Image
              source={{ uri: item.MediaUrl }}
              style={[styles.mediaContent, { height: imageHeight }]}
              resizeMode="cover"
              onLoad={handleImageLoad}
            />
          );
        }
      }
      return null;
    };

    const hasMedia = !!(item.Images?.length || item.MediaUrl);

    return (
      <View style={styles.actualiteCard}>
        {/* Header avec organisation */}
        <View style={styles.cardHeader}>
          <View style={styles.organizationBadge}>
            {item.LogoEglise ? (
              <Image source={{ uri: item.LogoEglise }} style={styles.organizationLogo} />
            ) : (
              <View style={styles.defaultLogo}>
                <MaterialCommunityIcons name="church" size={20} color="#4376ab" />
              </View>
            )}
            <View style={styles.organizationInfo}>
              <Text style={styles.organizationName} numberOfLines={1}>
                {item.NomEglise || item.NomDistrict || "PentCommunity"}
              </Text>
              {item.Lieu && (
                <Text style={styles.locationText} numberOfLines={1}>
                  📍 {item.Lieu}
                </Text>
              )}
            </View>
          </View>
          <View style={styles.dateContainer}>
            <Text style={styles.dateLabel}>
              {formatDate(item.DatePublication || item.DateAnnonce)}
            </Text>
          </View>
        </View>

        {/* Contenu média */}
        {mediaContent()}

         {/* Titre */}
        {item.Titre && (
          <Text style={styles.cardTitle}>{item.Titre}</Text>
        )}

        {/* Description */}
        <View style={styles.contentContainer}>
          <Text style={styles.descriptionText}>
            {item.Description}
          </Text>
        </View>

        {/* Actions footer */}
        <View style={styles.cardFooter}>
          <TouchableOpacity 
            style={styles.shareButton} 
            onPress={() => handleShare(item)}
          >
            <Ionicons name="share-social" size={18} color="#4376ab" />
            <Text style={styles.shareText}>Partager</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const ListHeader = () => (
    <View style={styles.headerSection}>
      {/* Filtres */}
      <View style={styles.filtersSection}>
        <FlatList
          horizontal
          data={filterOptions}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.filterChip,
                activeFilter === item && styles.activeFilterChip,
              ]}
              onPress={() => setActiveFilter(item)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  activeFilter === item && styles.activeFilterChipText,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.filtersList}
        />
      </View>
    </View>
  );

  const EmptyComponent = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIconContainer}>
        <MaterialCommunityIcons name="newspaper-variant-outline" size={64} color="#4afff2" />
      </View>
      <Text style={styles.emptyTitle}>Aucune actualité</Text>
      <Text style={styles.emptyMessage}>
        Aucune actualité n'est disponible pour le moment.{'\n'}
        Revenez plus tard pour découvrir les dernières nouvelles.
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4376ab" />
        <Text style={styles.loadingText}>Chargement des actualités...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f2f2f2" />

      <FlatList
        data={filteredActualites}
        renderItem={renderActualite}
        keyExtractor={(item, index) => item.id || item.idActualite || item.idAnnonce || `item-${index}`}
        showsVerticalScrollIndicator={false}
        // ListHeaderComponent={ListHeader}
        ListEmptyComponent={EmptyComponent}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#4376ab"]}
            tintColor="#4376ab"
          />
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f2f2f2",
  },
  listContainer: {
    paddingBottom: 20,
  },
  headerSection: {
    backgroundColor: "#f2f2f2",
    paddingTop: 10,
  },
  sectionTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#1F2937",
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 16,
    color: "#6B7280",
    fontWeight: "400",
  },
  filtersSection: {
    marginBottom: 16,
  },
  filtersList: {
    paddingHorizontal: 16,
  },
  filterChip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    marginRight: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  activeFilterChip: {
    backgroundColor: "#4376ab",
    borderColor: "#4376ab",
    shadowColor: "#4376ab",
    shadowOpacity: 0.3,
    elevation: 3,
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },
  activeFilterChipText: {
    color: "#FFFFFF",
  },
  actualiteCard: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 16,
    marginBottom: 20,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
    overflow: "hidden",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  organizationBadge: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  organizationLogo: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#F3F4F6",
  },
  defaultLogo: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#EDE9FE",
    justifyContent: "center",
    alignItems: "center",
  },
  organizationInfo: {
    marginLeft: 12,
    flex: 1,
  },
  organizationName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 2,
  },
  locationText: {
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "500",
  },
  dateContainer: {
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  dateLabel: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "600",
  },
  cardTitle: {
    fontSize: 18,
    fontFamily : "MadimiOne",
    fontWeight: "800",
    color: "#1F2937",
    paddingHorizontal: 16,
    paddingBottom: 12,
    lineHeight: 24,
  },
  mediaContentContainer: {
    width: width - 32,
    alignSelf: "center",
    overflow: "hidden",
    marginBottom: 16,
  },
  mediaContent: {
    width: width - 32,
    backgroundColor: "#F3F4F6",
  },
  paginationContainer: {
    position: 'absolute',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    bottom: 12,
    left: 0,
    right: 0,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    marginHorizontal: 4,
  },
  paginationDotActive: {
    backgroundColor: '#4376ab',
    width: 24,
    borderRadius: 4,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  descriptionText: {
    fontSize: 15,
    color: "#374151",
    lineHeight: 22,
    fontWeight: "400",
  },
  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  shareButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#f2f2f2",
    borderRadius: 20,
  },
  shareText: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: "600",
    color: "#4376ab",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f2f2f2",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#6B7280",
    fontWeight: "500",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 12,
  },
  emptyMessage: {
    fontSize: 16,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 24,
    fontWeight: "400",
  },
});

export default ActualitesScreen;