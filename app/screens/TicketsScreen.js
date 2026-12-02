import { API_URL } from '../config/api';
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator, 
  Image,
  Alert,
  Share
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import QRCode from 'react-native-qrcode-svg';

const TicketsScreen = ({ route }) => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedTicket, setExpandedTicket] = useState(null);
  const [waitingListCount, setWaitingListCount] = useState(0);
  
  const { userId, eventId, eventName, eventRef } = route.params || {};

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
  
      // Récupérer les tickets
      const ticketResponse = await axios.get(`${API_URL}/Api/billetsMembre.php?idMembre=${userId}`);
  
      let filteredTickets = ticketResponse.data;
      if (eventId) {
        filteredTickets = ticketResponse.data.filter(ticket => ticket.IdEvenement === eventId);
  
        const waitingTicket = filteredTickets.find(ticket => ticket.Status === 'waiting');
        if (waitingTicket) {
          try {
            const waitingListResponse = await axios.get(`${API_URL}/Api/listedattente.php?idEvenement=${eventId}&idInscription=${waitingTicket.IdInscription}`);
            if (waitingListResponse.data && waitingListResponse.data.length > 0) {
              setWaitingListCount(parseInt(waitingListResponse.data[0].total) || 0);
            }
          } catch (waitingListError) {
            console.log(`${API_URL}/Api/listedattente.php?idEvenement=${eventId}&idInscription=${waitingTicket.IdInscription}`)
            console.error("Erreur lors du chargement de la liste d'attente:", waitingListError);
          }
        }
      }
  
      setTickets(filteredTickets);
      setError(null);
    } catch (err) {
      console.error("Erreur lors du chargement des billets:", err);
      setError("Impossible de charger vos billets. Veuillez réessayer plus tard.");
    } finally {
      setLoading(false);
    }
  };
  

  const formatDate = (dateString) => {
    if (!dateString || dateString === 'NULL') return 'N/A';
    
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      });
    } catch (error) {
      return 'N/A';
    }
  };
  
  const shareTicket = async (ticket) => {
    try {
      const ticketInfo = `
        Billet: ${ticket.prenom} ${ticket.nom}
        Événement: ${eventName || 'Événement PentLeader'}
        Date: ${formatDate(ticket.DateInscription)}
        ${ticket.Status !== 'waiting' ? `ID: ${eventRef} ${ticket.IdInscription}` : ''}
      `;
      let message = ticketInfo + "\n\nTélécharge l'application PentCommunity pour plus d'information sur événements et les billets !\n\nhttps://linktr.ee/Pentcommunity";
      await Share.share({
        message: message,
        title: 'Mon billet pour ' + eventName ,
      });
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de partager ce billet');
    }
  };

  const toggleExpandTicket = (id) => {
    setExpandedTicket(expandedTicket === id ? null : id);
  };

  const renderParticipant = ({ item }) => (
    <View style={styles.participantCard}>
      <View style={styles.participantInfo}>
        <Text style={styles.participantName}>{item.prenom} {item.nom}</Text>
        {item.Status != 'waiting' && (
          <Text style={styles.participantDetail}>ID: {eventRef}{item.IdInscription}</Text>
        )}
        {item.telephone && (
          <Text style={styles.participantDetail}>Tél: {item.telephone}</Text>
        )}
      </View>
      <QRCode
        value={`${eventRef}${item.IdInscription}`}
        size={80}
        color="#000"
        backgroundColor="#fff"
      />
    </View>
  );

  const renderTicket = ({ item }) => (
    <View style={styles.ticketContainer}>
      <View style={styles.ticketHeader}>
        {item.Status === "validated" && (
          <View style={styles.ticketStatus}>
            <View style={[styles.statusDot, { backgroundColor: '#4CAF50' }]} />
            <Text style={[styles.statusText, { color: '#4CAF50' }]}>Confirmé</Text>
          </View>
        )}
        {item.Status === "pending" && (
          <View style={styles.ticketStatus}>
            <View style={[styles.statusDot, { backgroundColor: '#FF9800' }]} />
            <Text style={[styles.statusText, { color: '#FF9800' }]}>En attente</Text>
          </View>
        )}
        {item.Status === "rejected" && (
          <View style={styles.ticketStatus}>
            <View style={[styles.statusDot, { backgroundColor: '#F44336' }]} />
            <Text style={[styles.statusText, { color: '#F44336' }]}>Refusé</Text>
          </View>
        )}
        {item.Status === "waiting" && (
          <View style={styles.ticketStatus}>
            <View style={[styles.statusDot, { backgroundColor: '#18c5f4' }]} />
            <Text style={[styles.statusText, { color: '#18c5f4' }]}>Liste d'attente</Text>
          </View>
        )}
        <Text style={styles.ticketDate}>
          {formatDate(item.DateInscription)}
        </Text>
      </View>

      <View style={styles.ticketBody}>
        <View style={styles.ticketInfo}>
          <Text style={styles.ticketTitle}>{item.prenom} {item.nom}</Text>
          {item.Status != 'waiting' && (
            <Text style={styles.ticketDetail}>ID: {eventRef}{item.IdInscription}</Text>
          )}
          <Text style={styles.ticketDetail}>Email: {item.email}</Text>
          {item.telephone && (
            <Text style={styles.ticketDetail}>Tél: {item.telephone}</Text>
          )}
          <Text style={styles.paymentInfo}>
            Paiement: {item.mode_paiement || 'Entrée gratuite'} {item.mode_paiement ? item.a_paye === item.montant_total ? '• Payé' : '• Partiel' : ''}
          </Text>
        </View>

        {item.Status === "validated" && (
          <View style={styles.qrContainer}>
            <QRCode
              value={`${eventRef}${item.IdInscription}`}
              size={80}
              color="#000"
              backgroundColor="#fff"
            />
          </View>
        )}
      </View>
      
      {/* Section spécifique pour la liste d'attente */}
      {item.Status === "waiting" && (
        <View style={styles.waitingListSection}>
          <View style={styles.waitingListInfo}>
            <Ionicons name="time-outline" size={24} color="#18c5f4" />
            <Text style={styles.waitingListText}>
              Tu es sur liste d'attente
            </Text>
          </View>
          <View style={styles.waitingListPosition}>
            <Text style={styles.waitingListCount}>
              {waitingListCount > 0 
                ? `${waitingListCount} personne${waitingListCount > 1 ? 's' : ''} devant toi` 
                : "Tu es en première position"}
            </Text>
            <Text style={styles.waitingListNote}>
              Nous vous contacterons dès qu'une place se libère
            </Text>
          </View>
        </View>
      )}
      
      {item.participants && item.participants.length > 0 && (
        <View style={styles.participantsSection}>
          <TouchableOpacity 
            style={styles.expandButton}
            onPress={() => toggleExpandTicket(item.IdInscription)}
          >
            <Text style={styles.expandButtonText}>
              {expandedTicket === item.IdInscription ? 'Masquer les participants' : 'Voir les participants'}
            </Text>
            <Ionicons 
              name={expandedTicket === item.IdInscription ? 'chevron-up' : 'chevron-down'} 
              size={16} 
              color="#4376ab" 
            />
          </TouchableOpacity>
          
          {expandedTicket === item.IdInscription && (
            <FlatList
              data={item.participants}
              renderItem={renderParticipant}
              keyExtractor={participant => participant.IdInscription.toString()}
              scrollEnabled={false}
            />
          )}
        </View>
      )}
      
      <View style={styles.ticketFooter}>
        <TouchableOpacity 
          style={styles.footerButton}
          onPress={() => shareTicket(item)}
        >
          <Ionicons name="share-outline" size={16} color="#4376ab" />
          <Text style={styles.footerButtonText}>Partager</Text>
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
          onPress={fetchData}
        >
          <Text style={styles.retryText}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (tickets.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="ticket-outline" size={64} color="#ccc" />
        <Text style={styles.noTicketsText}>Aucun billet trouvé</Text>
        <Text style={styles.noTicketsSubtext}>
          Vous n'avez pas encore de billets pour cet événement
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mes Billets pour {eventName}</Text>
      <FlatList
        data={tickets}
        renderItem={renderTicket}
        keyExtractor={(item) => item.IdInscription.toString()}
        contentContainerStyle={styles.ticketsList}
        showsVerticalScrollIndicator={false}
        refreshing={loading}
        onRefresh={fetchData}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f2f2',
  },
  title: {
    fontSize: 25,
    color: '#333',
    textAlign: 'center',
    marginBottom: 24,
    marginLeft: 10,
    marginRight: 10,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  ticketsList: {
    padding: 15,
  },
  ticketContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  ticketHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  ticketStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
  },
  ticketDate: {
    fontSize: 14,
    color: '#666',
  },
  ticketBody: {
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  ticketInfo: {
    flex: 1,
  },
  ticketTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  ticketDetail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  paymentInfo: {
    fontSize: 14,
    fontWeight: '500',
    color: '#555',
    marginTop: 8,
  },
  qrContainer: {
    marginLeft: 15,
    padding: 5,
    backgroundColor: '#fff',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  participantsSection: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingHorizontal: 15,
  },
  expandButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  expandButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#4376ab',
    marginRight: 5,
  },
  participantCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    marginVertical: 5,
  },
  participantInfo: {
    flex: 1,
  },
  participantName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  participantDetail: {
    fontSize: 13,
    color: '#666',
    marginBottom: 5,
  },
  participantBadge: {
    backgroundColor: '#EBF3FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    color: '#4376ab',
    fontWeight: '500',
  },
  ticketFooter: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    padding: 12,
  },
  footerButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerButtonText: {
    marginLeft: 5,
    fontSize: 14,
    color: '#4376ab',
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
  noTicketsText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 15,
  },
  noTicketsSubtext: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginTop: 5,
    paddingHorizontal: 20,
  },
  // Styles pour la section liste d'attente
  waitingListSection: {
    backgroundColor: '#e6f9fe',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  waitingListInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  waitingListText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#18c5f4',
    marginLeft: 10,
  },
  waitingListPosition: {
    marginLeft: 34,
  },
  waitingListCount: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
  },
  waitingListNote: {
    fontSize: 13,
    color: '#666',
    marginTop: 5,
  }
});

export default TicketsScreen;