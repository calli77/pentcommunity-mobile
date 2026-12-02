import { API_URL } from '../config/api';
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

const FindTicketScreen = ({ navigation,route }) => {
  // États pour les champs de formulaire
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const { eventId, eventName, eventRef } = route.params || {};
  // États pour la gestion du chargement et des erreurs
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [foundTickets, setFoundTickets] = useState(null);

  // Fonction de validation du formulaire
  const validateForm = () => {
    if (!email.trim()) {
      Alert.alert("Champ requis", "Veuillez saisir votre adresse email");
      return false;
    }
    
    if (!firstName.trim() || !lastName.trim()) {
      Alert.alert("Champs requis", "Veuillez saisir votre prénom et nom");
      return false;
    }
    
    return true;
  };

  // Fonction de recherche de billet
  const searchTicket = async () => {
    if (!validateForm()) return;
    
    try {
      setLoading(true);
      setError(null);

      const response = await axios.get(`${API_URL}/Api/retrouverBillet.php?idEvenement=`+eventId+'&email='+email+'&nom='+lastName+'&prenom='+firstName);
      
      console.log("Response data:", response.data); // Debugging line
      if (response.data && response.data.length > 0) {
        setFoundTickets(response.data);
        
        // Si un seul billet est trouvé, rediriger vers l'écran de détails
        if (response.data.length === 1) {
          const ticket = response.data[0];
          navigation.navigate('DetailsBillet', { 
            ticket, 
            eventName: eventName|| 'Événement PentCommunity',
            eventRef: eventRef
          });
        }
      } else {
        setError("Aucun billet trouvé avec ces informations. Veuillez vérifier vos données et réessayer.");
        setFoundTickets(null);
      }
    } catch (err) {
      console.error("Erreur lors de la recherche du billet:", err);
      setError("Une erreur est survenue lors de la recherche. Veuillez réessayer plus tard.");
      setFoundTickets(null);
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour sélectionner un billet spécifique (si plusieurs sont trouvés)
  const selectTicket = (ticket) => {
    navigation.navigate('TicketDetails', { 
      ticket, 
      eventName: ticket.NomEvenement || 'Événement PentLeader',
      eventRef: ticket.ReferenceEvenement
    });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerContainer}>
          <Text style={styles.headerTitle}>Retrouver mon billet</Text>
          <Text style={styles.headerSubtitle}>
            Vous n'avez pas de compte ? Retrouvez votre billet en remplissant le formulaire ci-dessous
          </Text>
        </View>
        
        <View style={styles.formContainer}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Adresse email</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="mail-outline" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Votre email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Prénom</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="person-outline" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Votre prénom"
                value={firstName}
                onChangeText={setFirstName}
              />
            </View>
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Nom</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="person-outline" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Votre nom"
                value={lastName}
                onChangeText={setLastName}
              />
            </View>
          </View>
          
          <TouchableOpacity 
            style={styles.searchButton}
            onPress={searchTicket}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <>
                <Ionicons name="search-outline" size={20} color="white" />
                <Text style={styles.searchButtonText}>Rechercher mon billet</Text>
              </>
            )}
          </TouchableOpacity>
          
          {error && (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle-outline" size={22} color="#d9534f" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}
          
          {foundTickets && foundTickets.length > 1 && (
            <View style={styles.multipleTicketsContainer}>
              <Text style={styles.multipleTicketsTitle}>
                {foundTickets.length} billets trouvés
              </Text>
              <Text style={styles.multipleTicketsSubtitle}>
                Veuillez sélectionner un billet :
              </Text>
              
              {foundTickets.map((ticket, index) => (
                <TouchableOpacity 
                  key={index} 
                  style={styles.ticketItem}
                  onPress={() => selectTicket(ticket)}
                >
                  <View style={styles.ticketItemContent}>
                    <Text style={styles.ticketItemTitle}>
                      {ticket.NomEvenement || "Événement PentLeader"}
                    </Text>
                    <Text style={styles.ticketItemSubtitle}>
                      {ticket.prenom} {ticket.nom} • {new Date(ticket.DateInscription).toLocaleDateString('fr-FR')}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#4376ab" />
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f2f2',
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
  },
  headerContainer: {
    marginBottom: 30,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#333',
    textAlign: 'center',
    marginBottom: 10,
  },
  headerSubtitle: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 10,
  },
  formContainer: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#555',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f9f9f9',
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: '#333',
  },
  searchButton: {
    flexDirection: 'row',
    backgroundColor: '#4376ab',
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  searchButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffebee',
    borderRadius: 8,
    padding: 12,
    marginTop: 20,
  },
  errorText: {
    flex: 1,
    color: '#d9534f',
    fontSize: 14,
    marginLeft: 8,
  },
  multipleTicketsContainer: {
    marginTop: 25,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 20,
  },
  multipleTicketsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  multipleTicketsSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  ticketItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: '#f9f9f9',
  },
  ticketItemContent: {
    flex: 1,
  },
  ticketItemTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  ticketItemSubtitle: {
    fontSize: 13,
    color: '#666',
  }
});

export default FindTicketScreen;