import { API_URL } from '../config/api';
import React, { useState, useEffect } from 'react';
import { View, Text, ImageBackground, TouchableOpacity, StyleSheet, FlatList, ActivityIndicator, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const EventsSection = ({ navigation }) => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    checkAuthentication();
    fetchEvents();
  }, []);

  const checkAuthentication = async () => {
    try {
      const userJson = await AsyncStorage.getItem("user");
      if (userJson) {
        const userData = JSON.parse(userJson);
        const parsedUser = Array.isArray(userData) ? userData[0] : userData;
        
        if (parsedUser && parsedUser.IdMembre) {
          setIsAuthenticated(true);
          setUserId(parsedUser.IdMembre);
        } else {
          setIsAuthenticated(false);
        }
      } else {
        setIsAuthenticated(false);
      }
    } catch (err) {
      console.error('Authentication check error:', err);
      setIsAuthenticated(false);
    }
  };

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/Api/evenements.php`);
      setEvents(response.data);
      setError(null);
    } catch (err) {
      setError('Impossible de charger les événements');
      console.error('Erreur lors du chargement des événements:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDateRange = (dateDebutString, dateFinString) => {
    if (!dateDebutString || dateDebutString === 'NULL') return 'Date à confirmer';
    
    try {
      const dateDebut = new Date(dateDebutString);
      if (isNaN(dateDebut.getTime())) {
        return 'Date à confirmer';
      }
      if(dateFinString){
        const endDate = new Date(dateFinString);
          if (dateDebut.toLocaleDateString('fr-FR', {month: 'long'}) === endDate.toLocaleDateString('fr-FR', {month: 'long'})) {
            return `Du ${dateDebut.getDate()} au ${endDate.getDate()} ${dateDebut.toLocaleDateString('fr-FR', {
              month: 'long',
              year: 'numeric'
            })}`;
          }else{
            return `Du ${dateDebut.getDate()} ${dateDebut.toLocaleDateString('fr-FR', { month: 'long' })} au ${endDate.getDate()} ${endDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`;
          }
      }else{
        return `${dateDebut.getDate()} ${dateDebut.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`;
      }
    } catch (error) {
      console.error('Erreur de formatage de date:', error);
      return 'Date à confirmer';
    }
  };

  const openRegistrationLink = (url) => {
    if (url) {
      Linking.openURL(url).catch(err => {
        console.error('Erreur lors de l\'ouverture du lien:', err);
      });
    }
  };

  const renderEventCard = ({ item }) => (
    <View style={styles.eventCard}>
      <ImageBackground
        source={{
          uri:
            item.LogoEvenement ||
            `${API_URL}/assets/images/default-event.png`,
        }}
        style={styles.eventBackground}
        imageStyle={styles.eventBackgroundImage}
      />

      <View style={styles.eventDetails}>
        <Text style={styles.eventName}>{item.NomEvenement}</Text>
        <Text style={styles.eventDate}>
          {formatDateRange(item.DateEvenement, item.DateFinEvenement)}
        </Text>

        <Text style={styles.eventDescription} numberOfLines={3}>
          {item.DescriptionEvenement ||
            "Rejoignez-nous pour une expérience unique de connexion, de croissance spirituelle et de fun. À ne pas manquer cette année !"}
        </Text>

        {isAuthenticated && (
          <TouchableOpacity
            style={styles.ticketsButton}
            onPress={() =>
              navigation.navigate("ModalStack", {
                screen: "Billets",
                params: {
                  eventId: item.IdEvenement,
                  userId: userId,
                  eventRef: item.ReferenceEvenement,
                  eventName: item.NomEvenement,
                },
              })
            }
          >
            <Ionicons name="ticket-outline" size={18} color="#4376ab" />
            <Text style={styles.ticketsButtonText}>Mes billets</Text>
          </TouchableOpacity>
        )}

        {!isAuthenticated && (
          <TouchableOpacity
            style={styles.ticketsButton}
            onPress={() =>
              navigation.navigate("ModalStack", {
                screen: "TrouverBillets",
                params: {
                  eventId: item.IdEvenement,
                  eventRef: item.ReferenceEvenement,
                  eventName: item.NomEvenement,
                },
              })
            }
          >
            <Ionicons name="ticket-outline" size={18} color="#4376ab" />
            <Text style={styles.ticketsButtonText}>Retrouver mon billet</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.mainButton}
          onPress={() => openRegistrationLink(item.LienEvenement)}
        >
          <Text style={styles.mainButtonText}>DÉCOUVRIR & S'INSCRIRE</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#4376ab" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity 
          style={styles.retryButton} 
          onPress={fetchEvents}
        >
          <Text style={styles.retryText}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (events.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="calendar-outline" size={64} color="#ccc" />
        <Text style={styles.noEventsText}>Aucun événement à venir</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={events}
        renderItem={renderEventCard}
        keyExtractor={item => item.IdEvenement.toString()}
        contentContainerStyle={styles.eventsList}
        showsVerticalScrollIndicator={false}
        refreshing={loading}
        onRefresh={fetchEvents}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f2f2',
  },
  eventsList: {
    padding: 15,
  },
  eventCard: {
    backgroundColor: 'white',
    borderRadius: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  eventBackground: {
    height: 280,
    width: '100%',
  },
  eventBackgroundImage: {
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
  },
  eventDetails: {
    padding: 20,
    backgroundColor: 'white',
    borderBottomLeftRadius: 15,
    borderBottomRightRadius: 15,
  },
  eventName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  eventDate: {
    fontSize: 16,
    color: '#666',
    marginBottom: 15,
  },
  eventDescription: {
    fontSize: 15,
    color: '#555',
    lineHeight: 22,
    marginBottom: 20,
  },
  mainButton: {
    backgroundColor: '#4376ab',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  mainButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  ticketsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#4376ab',
    borderRadius: 8,
    marginBottom: 15,
  },
  ticketsButtonText: {
    color: '#4376ab',
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 5,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#666',
    fontSize: 16,
    marginBottom: 15,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#4376ab',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  noEventsText: {
    fontSize: 16,
    color: '#666',
    marginTop: 10,
  }
});

export default EventsSection;