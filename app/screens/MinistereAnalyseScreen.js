import { API_URL } from '../config/api';
import React, { useState, useEffect } from 'react';
import { 
  FlatList, 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Dimensions, 
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  Platform
} from 'react-native';
import { PieChart, BarChart } from 'react-native-chart-kit';
import { Avatar } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import axios from 'axios';
import randomColor from 'randomcolor';

const { width } = Dimensions.get('window');

const MinistereStats = ({ route, navigation }) => {
  const [ministere, setMinistere] = useState({});
  const [ageData, setAgeData] = useState(null);
  const [sexeData, setSexeData] = useState(null);
  const [villeData, setVilleData] = useState(null);
  const [budget, setBudget] = useState(0);
  const [totalMembres, setTotalMembres] = useState(0);
  const [leaders, setLeaders] = useState([]);
  const [membres, setMembres] = useState([]);
  const [operations, setOperations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMinistereData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `${API_URL}/Api/ministeredetail.php?idMinistere=${route.params.idMinistere}`
        );
        const data = response.data;

        setMinistere(data.ministere);
        setOperations(data.operations || []);

        // Données pour le graphique d'âge
        setAgeData({
          labels: ['-18', '18-30', '31-50', '+50'],
          datasets: [{ data: Object.values(data.repartitionAge) }],
        });

        // Données pour le graphique de sexe
        setSexeData([
          {
            name: 'Hommes',
            population: data.repartitionSexe.Hommes || 0,
            color: '#4376ab',
            legendFontColor: '#666',
            legendFontSize: 14,
          },
          {
            name: 'Femmes',
            population: data.repartitionSexe.Femmes || 0,
            color: '#e91e63',
            legendFontColor: '#666',
            legendFontSize: 14,
          },
        ]);

        // Données pour le graphique par ville
        setVilleData(
          data.repartitionVille.villes.map((ville, index) => ({
            name: ville,
            population: data.repartitionVille.nombres[index],
            color: randomColor({ luminosity: 'bright', hue: 'blue' }),
            legendFontColor: '#666',
            legendFontSize: 12,
          }))
        );

        setBudget(data.ministere.Budget || 0);
        setTotalMembres(
          (data.repartitionSexe.Hommes || 0) + (data.repartitionSexe.Femmes || 0)
        );

        setLeaders(
          (data.leaders || []).map((leader) => ({
            id: leader.IdMembre,
            name: `${leader.PrenomMembre} ${leader.NomMembre}`,
            image: leader.PP
              ? `${API_URL}/PhotoProfil/${leader.PP}`
              : `${API_URL}/PhotoProfil/user.png`,
            role: leader.role,
          }))
        );

        setMembres(
          (data.membres || []).map((membre) => ({
            id: membre.IdMembre,
            name: `${membre.PrenomMembre} ${membre.NomMembre}`,
            image: membre.PP
              ? `${API_URL}/PhotoProfil/${membre.PP}`
              : `${API_URL}/PhotoProfil/user.png`,
          }))
        );

        setError(null);
      } catch (err) {
        console.error('Erreur lors de la récupération des données:', err);
        setError('Impossible de charger les données');
      } finally {
        setLoading(false);
      }
    };

    fetchMinistereData();
  }, [route.params.idMinistere]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
    }).format(amount);
  };

  const chartConfig = {
    backgroundGradientFrom: '#fff',
    backgroundGradientTo: '#fff',
    color: (opacity = 1) => `rgba(67, 118, 171, ${opacity})`,
    strokeWidth: 2,
    barPercentage: 0.6,
    decimalPlaces: 0,
    propsForLabels: {
      fontSize: 12,
    },
  };

  const handleMembrePress = (idMembre) => {
    navigation.navigate('Membre', { idMembre });
  };

  // ========== HEADER MODERNE ==========
  const ModernHeader = () => (
    <LinearGradient colors={['#4376ab', '#5a9fd4']} style={styles.header}>
      <StatusBar barStyle="light-content" backgroundColor="#4376ab" />
      <View style={styles.headerContent}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {ministere.NomMinistere || 'Statistiques'}
          </Text>
          <Text style={styles.headerSubtitle}>
            {totalMembres} membre{totalMembres > 1 ? 's' : ''}
          </Text>
        </View>
        <View style={styles.headerPlaceholder} />
      </View>
    </LinearGradient>
  );

  // ========== CARTE MODERNE ==========
  const ModernCard = ({ children, title, icon, delay = 0 }) => (
    <Animatable.View
      animation="fadeInUp"
      delay={delay}
      duration={600}
      style={styles.card}
    >
      {title && (
        <View style={styles.cardHeader}>
          {icon && (
            <View style={styles.cardIconContainer}>
              <Ionicons name={icon} size={20} color="#4376ab" />
            </View>
          )}
          <Text style={styles.cardTitle}>{title}</Text>
        </View>
      )}
      {children}
    </Animatable.View>
  );

  // ========== CARTE LEADER ==========
  const LeaderCard = ({ leader, index }) => (
    <Animatable.View
      animation="fadeInRight"
      delay={100 * index}
      duration={500}
      style={styles.leaderCardWrapper}
    >
      <TouchableOpacity
        onPress={() => handleMembrePress(leader.id)}
        activeOpacity={0.8}
        style={styles.leaderCard}
      >
        <View style={styles.leaderAvatarContainer}>
          <Avatar.Image
            size={80}
            source={{ uri: leader.image }}
            style={styles.leaderAvatar}
          />
          <View style={styles.leaderBadge}>
            <Ionicons name="star" size={12} color="#fff" />
          </View>
        </View>
        <Text style={styles.leaderName} numberOfLines={2}>
          {leader.name}
        </Text>
        <View style={styles.leaderRoleBadge}>
          <Text style={styles.leaderRole}>{leader.role}</Text>
        </View>
      </TouchableOpacity>
    </Animatable.View>
  );

  // ========== MEMBRE ITEM ==========
  const MembreItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => handleMembrePress(item.id)}
      activeOpacity={0.8}
      style={styles.membreItem}
    >
      <Avatar.Image
        size={60}
        source={{ uri: item.image }}
        style={styles.membreAvatar}
      />
      <Text style={styles.membreName} numberOfLines={2}>
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  // ========== OPÉRATION ITEM ==========
  const OperationItem = ({ operation, index }) => {
    const isPositive = operation.Operation.includes('+');
    return (
      <Animatable.View
        animation="fadeInLeft"
        delay={50 * index}
        style={styles.operationItem}
      >
        <View
          style={[
            styles.operationIcon,
            { backgroundColor: isPositive ? '#e8f5e9' : '#ffebee' },
          ]}
        >
          <Ionicons
            name={isPositive ? 'arrow-up' : 'arrow-down'}
            size={16}
            color={isPositive ? '#4caf50' : '#f44336'}
          />
        </View>
        <View style={styles.operationDetails}>
          <Text style={styles.operationName}>{operation.NomOperation}</Text>
          <Text style={styles.operationDate}>
            {formatDate(operation.DateOperation)}
          </Text>
        </View>
        <Text
          style={[
            styles.operationAmount,
            { color: isPositive ? '#4caf50' : '#f44336' },
          ]}
        >
          {operation.Operation}
        </Text>
      </Animatable.View>
    );
  };

  // ========== LÉGENDE VILLE ==========
  const VilleLegendItem = ({ ville }) => (
    <View style={styles.villeLegendItem}>
      <View style={[styles.villeDot, { backgroundColor: ville.color }]} />
      <Text style={styles.villeName} numberOfLines={1}>
        {ville.name}
      </Text>
      <Text style={styles.villeCount}>{ville.population}</Text>
    </View>
  );

  // ========== LOADING STATE ==========
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4376ab" />
        <Text style={styles.loadingText}>Chargement des statistiques...</Text>
      </View>
    );
  }

  // ========== ERROR STATE ==========
  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={60} color="#f44336" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.retryButtonText}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ModernHeader />

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        {/* ========== LEADERS ========== */}
        {leaders.length > 0 && (
          <ModernCard title="Leadership" icon="people" delay={0}>
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={leaders}
              renderItem={({ item, index }) => <LeaderCard leader={item} index={index} />}
              keyExtractor={(item) => item.id.toString()}
              contentContainerStyle={styles.leadersList}
            />
          </ModernCard>
        )}

        {/* ========== STATISTIQUES RAPIDES ========== */}
        <Animatable.View
          animation="fadeInUp"
          delay={200}
          style={styles.statsRow}
        >
          <View style={[styles.statCard, { backgroundColor: '#e3f2fd' }]}>
            <Ionicons name="people" size={24} color="#4376ab" />
            <Text style={styles.statNumber}>{totalMembres}</Text>
            <Text style={styles.statLabel}>Membres</Text>
          </View>
          <View
            style={[
              styles.statCard,
              { backgroundColor: budget >= 0 ? '#e8f5e9' : '#ffebee' },
            ]}
          >
            <Ionicons
              name="wallet"
              size={24}
              color={budget >= 0 ? '#4caf50' : '#f44336'}
            />
            <Text
              style={[
                styles.statNumber,
                { color: budget >= 0 ? '#4caf50' : '#f44336' },
              ]}
            >
              {formatCurrency(budget)}
            </Text>
            <Text style={styles.statLabel}>Budget</Text>
          </View>
        </Animatable.View>

        {/* ========== RÉPARTITION PAR ÂGE ========== */}
        {ageData && (
          <ModernCard title="Répartition par âge" icon="calendar" delay={300}>
            <BarChart
              data={ageData}
              width={width - 60}
              height={220}
              chartConfig={chartConfig}
              style={styles.chart}
              fromZero
              showValuesOnTopOfBars
              withInnerLines={false}
            />
          </ModernCard>
        )}

        {/* ========== RÉPARTITION PAR SEXE ========== */}
        {sexeData && (
          <ModernCard title="Répartition par genre" icon="male-female" delay={400}>
            <PieChart
              data={sexeData}
              width={width - 60}
              height={200}
              chartConfig={chartConfig}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="15"
              center={[10, 0]}
              absolute
              style={styles.chart}
            />
          </ModernCard>
        )}

        {/* ========== TOUS LES MEMBRES ========== */}
        {membres.length > 0 && (
          <ModernCard title="Tous les membres" icon="people-circle" delay={500}>
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={membres}
              renderItem={({ item }) => <MembreItem item={item} />}
              keyExtractor={(item) => item.id.toString()}
              contentContainerStyle={styles.membresList}
            />
          </ModernCard>
        )}

        {/* ========== RÉPARTITION PAR VILLE ========== */}
        {villeData && villeData.length > 0 && (
          <ModernCard title="Répartition géographique" icon="location" delay={600}>
            <PieChart
              data={villeData}
              width={width - 60}
              height={180}
              chartConfig={chartConfig}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="50"
              center={[10, 10]}
              hasLegend={false}
              absolute
              style={styles.chart}
            />
            <View style={styles.villeLegend}>
              {villeData.map((ville, index) => (
                <VilleLegendItem key={index} ville={ville} />
              ))}
            </View>
          </ModernCard>
        )}

        {/* ========== TRÉSORERIE ========== */}
        {operations.length > 0 && (
          <ModernCard title="Historique trésorerie" icon="receipt" delay={700}>
            {operations.slice(0, 10).map((op, index) => (
              <OperationItem key={index} operation={op} index={index} />
            ))}
            {operations.length > 10 && (
              <Text style={styles.moreOperations}>
                + {operations.length - 10} autres opérations
              </Text>
            )}
          </ModernCard>
        )}

        {/* Spacer bottom */}
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f2f2',
  },
  
  // Header
  header: {
    paddingTop: Platform.OS === 'ios' ? 50 : StatusBar.currentHeight + 10,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  headerTitle: {
    fontSize: 20,
    color: '#fff',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  headerPlaceholder: {
    width: 40,
  },

  // Content
  content: {
    flex: 1,
    paddingHorizontal: 15,
    paddingTop: 15,
  },

  // Cards
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  cardIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#e3f2fd',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cardTitle: {
    fontSize: 18,
    color: '#333',
  },

  // Leaders
  leadersList: {
    paddingVertical: 10,
    paddingRight: 10,
  },
  leaderCardWrapper: {
    marginRight: 15,
  },
  leaderCard: {
    width: 140,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e8e8e8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  leaderAvatarContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  leaderAvatar: {
    backgroundColor: '#f0f0f0',
  },
  leaderBadge: {
    position: 'absolute',
    bottom: 0,
    right: -5,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#ffc107',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  leaderName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 18,
  },
  leaderRoleBadge: {
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  leaderRole: {
    fontSize: 12,
    color: '#4376ab',
    fontWeight: '500',
  },

  // Stats Row
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  statCard: {
    flex: 1,
    marginHorizontal: 5,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },

  // Charts
  chart: {
    borderRadius: 12,
    alignSelf: 'center',
  },

  // Membres List
  membresList: {
    paddingVertical: 10,
  },
  membreItem: {
    alignItems: 'center',
    marginRight: 15,
    width: 80,
  },
  membreAvatar: {
    backgroundColor: 'transparent',
    marginBottom: 8,
  },
  membreName: {
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
  },

  // Ville Legend
  villeLegend: {
    marginTop: 15,
  },
  villeLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  villeDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  villeName: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  villeCount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4376ab',
  },

  // Operations
  operationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  operationIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  operationDetails: {
    flex: 1,
  },
  operationName: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  operationDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  operationAmount: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  moreOperations: {
    textAlign: 'center',
    color: '#4376ab',
    marginTop: 15,
    fontSize: 14,
  },

  // Loading
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f2f2f2',
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#666',
  },

  // Error
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f2f2f2',
    padding: 30,
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 15,
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#4376ab',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default MinistereStats;