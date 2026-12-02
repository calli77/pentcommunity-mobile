import { API_URL } from '../config/api';
import React, { useState,useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  Alert,
  FlatList,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import QRCode from "react-native-qrcode-svg";

const TicketDetailsScreen = ({ route }) => {
  const { ticket, eventName, eventRef } = route.params || {};
  const [expandedSection, setExpandedSection] = useState(null);
  const [waitingListCount, setWaitingListCount] = useState(0);

  useEffect(() => {
    const fetchWaitingList = async () => {
      if (filteredTickets.some(ticket => ticket.Status === 'waiting')) {
        try {
          const waitingListResponse = await axios.get(`${API_URL}/Api/listedattente.php?idEvenement=${eventId}`);
          if (waitingListResponse.data && waitingListResponse.data.length > 0) {
            setWaitingListCount(parseInt(waitingListResponse.data[0].total) || 0);
          }
        } catch (waitingListError) {
          console.error("Erreur lors du chargement de la liste d'attente:", waitingListError);
        }
      }
    };
  
    fetchWaitingList();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString || dateString === "NULL") return "N/A";

    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });
    } catch (error) {
      return "N/A";
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case "validated":
        return { text: "Confirmé", color: "#4CAF50" };
      case "pending":
        return { text: "En attente", color: "#FF9800" };
      case "rejected":
        return { text: "Refusé", color: "#F44336" };
      case "waiting":
        return { text: "Liste d'attente", color: "#18c5f4" };
      default:
        return { text: "Inconnu", color: "#888" };
    }
  };

  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const shareTicket = async () => {
    try {
      const ticketInfo = `
        Billet: ${ticket.prenom} ${ticket.nom}
        Événement: ${eventName || "Événement PentLeader"}
        Date: ${formatDate(ticket.DateInscription)}
        ${
          ticket.Status !== "waiting"
            ? `ID: ${eventRef}${ticket.IdInscription}`
            : ""
        }
      `;
      let message = ticketInfo + "\n\nTélécharge l'application PentCommunity pour plus d'événements et de billets !\n\nhttps://linktr.ee/Pentcommunity";

      console.log("Message à partager:", message); // Debugging line
      await Share.share({
        message: message,
        title: "Mon billet pour " + eventName,
      });
    } catch (error) {
      Alert.alert("Erreur", "Impossible de partager ce billet");
    }
  };

  const renderParticipant = ({ item }) => (
    <View style={styles.participantCard}>
      <View style={styles.participantInfo}>
        <Text style={styles.participantName}>
          {item.prenom} {item.nom}
        </Text>
        {item.Status !== "waiting" && (
          <Text style={styles.participantDetail}>
            ID: {eventRef}
            {item.IdInscription}
          </Text>
        )}
        {item.telephone && (
          <Text style={styles.participantDetail}>Tél: {item.telephone}</Text>
        )}
      </View>
      {item.Status === "validated" && (
        <QRCode
          value={`${eventRef}${item.IdInscription}`}
          size={80}
          color="#000"
          backgroundColor="#fff"
        />
      )}
    </View>
  );

  const status = getStatusLabel(ticket.Status);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Détails du billet</Text>

      <View style={styles.ticketContainer}>
        <View style={styles.ticketHeader}>
          <View style={styles.ticketStatus}>
            <View
              style={[styles.statusDot, { backgroundColor: status.color }]}
            />
            <Text style={[styles.statusText, { color: status.color }]}>
              {status.text}
            </Text>
          </View>
          <Text style={styles.ticketDate}>
            {formatDate(ticket.DateInscription)}
          </Text>
        </View>

        <View style={styles.ticketBody}>
          <View style={styles.ticketInfo}>
            <Text style={styles.ticketTitle}>
              {ticket.prenom} {ticket.nom}
            </Text>
            {ticket.Status !== "waiting" && (
              <Text style={styles.ticketDetail}>
                ID: {eventRef}
                {ticket.IdInscription}
              </Text>
            )}
            <Text style={styles.ticketDetail}>Email: {ticket.email}</Text>
            {ticket.telephone && (
              <Text style={styles.ticketDetail}>Tél: {ticket.telephone}</Text>
            )}
            {ticket.mode_paiement && (
              <Text style={styles.paymentInfo}>
                Paiement:{" "}
                {ticket.a_paye === ticket.montant_total ? "Payé" : "Partiel"}
              </Text>
            )}
          </View>

          {ticket.Status === "validated" && (
            <View style={styles.qrContainer}>
              <QRCode
                value={`${eventRef}${ticket.IdInscription}`}
                size={80}
                color="#000"
                backgroundColor="#fff"
              />
            </View>
          )}
        </View>

        {/* Section spécifique pour la liste d'attente */}
        {ticket.Status === "waiting" && (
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
                  ? `${
                      waitingListCount > 0
                        ? waitingListCount - 1
                        : waitingListCount
                    } personne${waitingListCount > 1 ? "s" : ""} devant vous`
                  : "Tu es en première position"}
              </Text>
              <Text style={styles.waitingListNote}>
                Nous vous contacterons dès qu'une place se libère
              </Text>
            </View>
          </View>
        )}

        {/* Section pour les participants si disponible */}
        {ticket.participants && ticket.participants.length > 0 && (
          <View style={styles.participantsSection}>
            <TouchableOpacity
              style={styles.expandButton}
              onPress={() => toggleSection("participants")}
            >
              <Text style={styles.expandButtonText}>
                {expandedSection === "participants"
                  ? "Masquer les participants"
                  : "Voir les participants"}
              </Text>
              <Ionicons
                name={
                  expandedSection === "participants"
                    ? "chevron-up"
                    : "chevron-down"
                }
                size={16}
                color="#4376ab"
              />
            </TouchableOpacity>

            {expandedSection === "participants" && (
              <FlatList
                data={ticket.participants}
                renderItem={renderParticipant}
                keyExtractor={(participant) =>
                  participant.IdInscription.toString()
                }
                scrollEnabled={false}
              />
            )}
          </View>
        )}

        <View style={styles.ticketFooter}>
          <TouchableOpacity style={styles.footerButton} onPress={shareTicket}>
            <Ionicons name="share-outline" size={16} color="#4376ab" />
            <Text style={styles.footerButtonText}>Partager</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f2f2f2",
    padding: 15,
  },
  title: {
    fontSize: 25,
    color: "#333",
    textAlign: "center",
    marginBottom: 24,
    marginLeft: 10,
    marginRight: 10,
  },
  ticketContainer: {
    backgroundColor: "white",
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: "hidden",
  },
  ticketHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  ticketStatus: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
  statusText: {
    fontSize: 14,
    fontWeight: "500",
  },
  ticketDate: {
    fontSize: 14,
    color: "#666",
  },
  ticketBody: {
    padding: 15,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  ticketInfo: {
    flex: 1,
  },
  ticketTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  ticketDetail: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  paymentInfo: {
    fontSize: 14,
    fontWeight: "500",
    color: "#555",
    marginTop: 8,
  },
  qrContainer: {
    marginLeft: 15,
    padding: 5,
    backgroundColor: "#fff",
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  participantsSection: {
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
    paddingHorizontal: 15,
  },
  expandButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
  },
  expandButtonText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#4376ab",
    marginRight: 5,
  },
  participantCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f9f9f9",
    borderRadius: 8,
    padding: 12,
    marginVertical: 5,
  },
  participantInfo: {
    flex: 1,
  },
  participantName: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
    marginBottom: 4,
  },
  participantDetail: {
    fontSize: 13,
    color: "#666",
    marginBottom: 5,
  },
  ticketFooter: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
    padding: 12,
  },
  footerButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  footerButtonText: {
    marginLeft: 5,
    fontSize: 14,
    color: "#4376ab",
  },
  waitingListSection: {
    backgroundColor: "#e6f9fe",
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  waitingListInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  waitingListText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#18c5f4",
    marginLeft: 10,
  },
  waitingListPosition: {
    marginLeft: 34,
  },
  waitingListNote: {
    fontSize: 13,
    color: "#666",
    marginTop: 5,
  },
});

export default TicketDetailsScreen;
