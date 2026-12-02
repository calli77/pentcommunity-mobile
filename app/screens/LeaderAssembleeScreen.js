import { API_URL } from '../config/api';
import React, { useState, useEffect } from "react";
import {
  FlatList,
  View,
  Text,
  Image,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl
} from "react-native";
import axios from "axios";
import * as Animatable from "react-native-animatable";
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const LeaderAssembleeScreen = ({ route, navigation }) => {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchLeaders = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/Api/LeaderAssemblee.php?idEglise=${route.params.idEglise}`
      );
      setLeaders(response.data);
    } catch (error) {
      console.error("Erreur lors de la récupération des dirigeants:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLeaders();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchLeaders();
  };

  const renderLeaderItem = ({ item, index }) => {
    const handleMembrePress = () => {
      navigation.navigate('Membre', { idMembre: item.IdMembre });
    };

    return (
      <TouchableOpacity 
        onPress={handleMembrePress} 
        activeOpacity={0.7}
      >
        <Animatable.View 
          animation="fadeInUp" 
          delay={index * 50} 
          style={styles.leaderCard}
        >
          <View style={styles.cardContent}>
            {/* Photo avec badge */}
            <View style={styles.imageContainer}>
              <Image
                source={
                  item.PP
                    ? { uri: `${API_URL}/PhotoProfil/${item.PP}` }
                    : { uri: `${API_URL}/PhotoProfil/user.png` }
                }
                style={styles.leaderImage}
              />
              {/* <View style={styles.statusBadge}>
                <Ionicons name="shield-checkmark" size={14} color="#fff" />
              </View> */}
            </View>

            {/* Informations */}
            <View style={styles.leaderInfo}>
              <Text style={styles.leaderName} numberOfLines={1}>
                {item.PrenomMembre} {item.NomMembre}
              </Text>
              <View style={styles.statusContainer}>
                <View style={styles.statusDot} />
                <Text style={styles.leaderStatus} numberOfLines={1}>
                  {item.Statut}
                </Text>
              </View>
            </View>

            {/* Icône de navigation */}
            <Ionicons name="chevron-forward" size={24} color="#BDC3C7" />
          </View>
        </Animatable.View>
      </TouchableOpacity>
    );
  };

  const ListHeader = () => (
    <Animatable.View animation="fadeInDown" style={styles.headerContainer}>
      <LinearGradient
        colors={['#3498db', '#7eb8dfff']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerGradient}
      >
        <Ionicons name="people" size={32} color="#fff" style={styles.headerIcon} />
        <Text style={styles.headerTitle}>Leaders de l'assemblée</Text>
        <Text style={styles.headerSubtitle}>
          {leaders.length} {leaders.length > 1 ? 'leaders' : 'leader'}
        </Text>
      </LinearGradient>
    </Animatable.View>
  );

  const ListEmpty = () => (
    <Animatable.View animation="fadeIn" style={styles.emptyContainer}>
      <Ionicons name="people-outline" size={80} color="#BDC3C7" />
      <Text style={styles.emptyText}>Aucun leader trouvé</Text>
      <Text style={styles.emptySubtext}>
        Les informations seront affichées ici
      </Text>
    </Animatable.View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3498db" />
          <Text style={styles.loadingText}>Chargement...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={leaders}
        renderItem={renderLeaderItem}
        keyExtractor={(item) => item.IdMembre.toString()}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={ListEmpty}
        contentContainerStyle={styles.flatListContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#3498db']}
            tintColor="#3498db"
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#3498db",
    fontWeight: "600",
  },
  flatListContent: {
    paddingBottom: 20,
  },
  headerContainer: {
    marginBottom: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: 'hidden',
  },
  headerGradient: {
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 35,
    alignItems: "center",
  },
  headerIcon: {
    marginBottom: 10,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
  },
  headerSubtitle: {
    fontSize: 15,
    color: "rgba(255, 255, 255, 0.85)",
    marginTop: 8,
    fontWeight: "500",
  },
  leaderCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: "#fff",
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardContent: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  imageContainer: {
    position: 'relative',
    marginRight: 16,
  },
  leaderImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 3,
    borderColor: "#F5F6FA",
  },
  statusBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#3498db',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  leaderInfo: {
    flex: 1,
    justifyContent: "center",
  },
  leaderName: {
    fontSize: 17,
    fontWeight: "700",
    color: "#2C3E50",
    marginBottom: 6,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3498db',
    marginRight: 8,
  },
  leaderStatus: {
    fontSize: 14,
    color: "#7F8C8D",
    fontWeight: "500",
    flex: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2C3E50',
    marginTop: 20,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#7F8C8D',
    marginTop: 8,
    textAlign: 'center',
  },
});

export default LeaderAssembleeScreen;