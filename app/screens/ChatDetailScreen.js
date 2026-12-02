import { API_URL } from '../config/api';
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  Keyboard
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

// ========== NOUVEAU : IMPORT NOTIFICATION SERVICE ==========
import NotificationService from '../services/NotificationService';

const ChatDetailScreen = ({ route, navigation }) => {
  const [interlocuteur, setInterlocuteur] = useState([]);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [userLoading, setUserLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [lastMessageCount, setLastMessageCount] = useState(0); // ========== NOUVEAU ==========
  const flatListRef = useRef(null);

  const statusBarHeight =
    Platform.OS === "ios" ? 20 : StatusBar.currentHeight || 0;

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      (e) => {
        const height = e.endCoordinates.height;
        setKeyboardHeight(height);
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
      }
    );

    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => {
        setKeyboardHeight(0);
      }
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);  

  useEffect(() => {
    fetchMessages();
    const loadData = async () => {
      await fetchInterlocuteurData();
      await fetchUserData();
      fetchMessages();
    };

    loadData();

    // Création de l'intervalle de rafraîchissement
    const interval = setInterval(() => {
      // Récupérer les nouveaux messages sans défiler automatiquement
      fetchMessages();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const fetchInterlocuteurData = async () => {
    const inter = await axios.get(
      `${API_URL}/Api/membre.php?idMembre=` +
        route.params.IdInterlocuteur
    );
    setInterlocuteur(inter.data[0]);
  };

  const fetchUserData = async () => {
    try {
      const userJson = await AsyncStorage.getItem("user");
      let userData = JSON.parse(userJson);

      if (Array.isArray(userData) && userData.length > 0) {
        userData = userData[0];
      }

      if (userJson) {
        const majUser = await axios.get(
          `${API_URL}/Api/membre.php?idMembre=` +
            userData.IdMembre
        );

        await AsyncStorage.removeItem("user");
        await AsyncStorage.setItem("user", JSON.stringify(majUser.data[0]));

        let updatedUserData = majUser.data;
        if (Array.isArray(updatedUserData) && updatedUserData.length > 0) {
          updatedUserData = updatedUserData[0];
        }

        setUser(updatedUserData);
      } else {
        setUser(userData);
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    } finally {
      setUserLoading(false);
    }
  };

  const fetchMessages = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/Api/conversationMessage.php?idMembre=${route.params.IdUser}&idMembreConversation=${route.params.IdInterlocuteur}`
      );

      // Traiter les messages et ajouter les propriétés nécessaires
      const processedMessages = response.data.map((message) => ({
        ...message,
        isOwnMessage:
          String(message.IdEnvoyeur) === String(route.params.IdUser),
        read: message.Lu === "1",
        date: new Date(message.Date),
      }));

      // ========== NOUVEAU : DÉTECTION DE NOUVEAUX MESSAGES ==========
      const currentMessageCount = processedMessages.length;
      
      // Si ce n'est pas le premier chargement et qu'il y a de nouveaux messages
      if (!loading && lastMessageCount > 0 && currentMessageCount > lastMessageCount) {
        const newMessagesCount = currentMessageCount - lastMessageCount;
        const latestMessage = processedMessages[0]; // Le message le plus récent
        
        // Vérifier si le nouveau message vient de l'interlocuteur (pas de nous)
        if (!latestMessage.isOwnMessage && interlocuteur.Pseudo) {
          // Déclencher une notification locale
          NotificationService.notifyNewMessage(
            interlocuteur.Pseudo,
            latestMessage.Message
          );
          
          console.log(`🔔 Nouveau message reçu de ${interlocuteur.Pseudo}`);
        }
      }
      
      setLastMessageCount(currentMessageCount);
      // ========== FIN NOUVEAU ==========

      // Vérifier si ce sont les messages initiaux (premier chargement)
      const isInitialLoad = loading;

      setMessages(processedMessages);

      // Défiler vers le bas UNIQUEMENT lors du chargement initial
      if (
        isInitialLoad &&
        flatListRef.current &&
        processedMessages.length > 0
      ) {
        setTimeout(() => {
          flatListRef.current.scrollToEnd({ animated: false });
        }, 100);
      }

      setLoading(false);
    } catch (error) {
      console.error("Erreur lors du chargement des messages:", error);
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || isSending) return;

    setIsSending(true);
    const messageContent = newMessage.trim();
    setNewMessage("");

    try {
      const payload = {
        message: messageContent,
        idMembre: route.params.IdUser,
        idInterlocuteur: route.params.IdInterlocuteur,
      };

      await axios.post(
        `${API_URL}/Api/sendMessage.php`,
        payload
      );
      
      // ========== NOUVEAU : EFFACER LE BADGE APRÈS ENVOI ==========
      NotificationService.clearBadge();
      
      fetchMessages();
      setTimeout(() => {
        if (flatListRef.current) {
          flatListRef.current.scrollToEnd({ animated: true });
        }
      }, 300);
    } catch (error) {
      console.error("Erreur lors de l'envoi du message:", error);
    } finally {
      setIsSending(false);
    }
  };

  const simulateTyping = () => {
    if (newMessage.length > 0 && !isTyping) {
      setIsTyping(true);
      // Dans une application réelle, vous enverriez ce statut au serveur
    } else if (newMessage.length === 0 && isTyping) {
      setIsTyping(false);
      // Dans une application réelle, vous enverriez ce statut au serveur
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (date) => {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return "Aujourd'hui";
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Hier";
    } else {
      return date.toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    }
  };

  const groupMessagesByDate = () => {
    // D'abord, triez les messages du plus ancien au plus récent
    const sortedMessages = [...messages].sort((a, b) => a.date - b.date);

    const groupedMessages = [];
    let currentDateStr = null;

    // Parcourir les messages triés par ordre chronologique
    sortedMessages.forEach((message) => {
      const messageDate = message.date;
      const messageDateStr = messageDate.toDateString();

      // Si c'est une nouvelle date, ajouter un séparateur de date
      if (messageDateStr !== currentDateStr) {
        currentDateStr = messageDateStr;
        groupedMessages.push({
          type: "date",
          date: messageDate,
          id: `date-${messageDate.getTime()}`,
        });
      }

      // Ajouter le message après le séparateur de date
      groupedMessages.push({
        type: "message",
        ...message,
      });
    });

    return groupedMessages; // Ne pas inverser - nous voulons du plus ancien au plus récent
  };

  const handleUser = () => {
    navigation.navigate("Membre", { 
      idMembre: interlocuteur.IdMembre
    });
  };

  // ========== NOUVEAU : EFFACER LE BADGE QUAND ON ENTRE DANS LE CHAT ==========
  useEffect(() => {
    // Effacer le badge quand l'utilisateur ouvre le chat
    NotificationService.clearBadge();
    
    return () => {
      // Optionnel : effacer aussi quand on quitte le chat
      NotificationService.clearBadge();
    };
  }, []);

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={styles.backButton}
      >
        <Ionicons name="arrow-back" size={24} color="#333" />
      </TouchableOpacity>
      <TouchableOpacity onPress={handleUser}>
        <View style={styles.row}>
          <Image
            source={
              interlocuteur.PP
                ? { uri: `${API_URL}/PhotoProfil/${interlocuteur.PP}` }
                : { uri: `${API_URL}/PhotoProfil/user.png` }
            }
            style={styles.profileImage}
          />
          <View style={styles.headerTextContainer} onPress={handleUser}>
            <Text style={styles.username}>{interlocuteur.Pseudo}</Text>
            {/* {isTyping && (
              <Text style={styles.typingIndicator}>En train d'écrire...</Text>
            )} */}
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );

  const renderItem = ({ item }) => {
    if (item.type === "date") {
      return (
        <View style={styles.dateContainer}>
          <View style={styles.dateInnerContainer}>
            <Text style={styles.dateText}>{formatDate(item.date)}</Text>
          </View>
        </View>
      );
    }

    // C'est un message
    const isOwnMessage = item.isOwnMessage;
    const isLastMessage = messages[0]?.IdMessage === item.IdMessage;

    return (
      <View
        style={[
          styles.messageContainer,
          isOwnMessage
            ? styles.ownMessageContainer
            : styles.otherMessageContainer,
        ]}
      >
        <View
          style={[
            styles.messageBubble,
            isOwnMessage ? styles.ownMessageBubble : styles.otherMessageBubble,
          ]}
        >
          <Text
            style={[
              styles.messageText,
              isOwnMessage ? styles.ownMessageText : styles.otherMessageText,
            ]}
          >
            {item.Message}
          </Text>
          <View style={styles.messageFooter}>
            <Text
              style={[
                styles.messageTime,
                isOwnMessage ? styles.ownMessageTime : null,
              ]}
            >
              {formatTime(item.date)}
            </Text>

            {isOwnMessage && isLastMessage && (
              <Ionicons
                name={"checkmark-done"}
                size={16}
                color={item.read ? "#4fc3f7" : "#aaa"}
                style={styles.readStatus}
              />
            )}
          </View>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4376ab" />
      </View>
    );
  }

  const groupedMessages = groupMessagesByDate();

  return (
    <SafeAreaView style={[styles.container, { paddingTop: statusBarHeight + 2 }]}>
      {renderHeader()}

      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={groupedMessages}
          renderItem={renderItem}
          keyExtractor={(item) => item.type === 'date' ? item.id : item.IdMessage}
          contentContainerStyle={styles.messagesList}
        />

        <View style={[
          styles.inputContainer, 
          { 
            paddingBottom: keyboardHeight + 20
          }
        ]}>
          <TextInput
            style={styles.input}
            value={newMessage}
            onChangeText={(text) => {
              setNewMessage(text);
              simulateTyping();
            }}
            placeholder="Écrivez votre message..."
            multiline
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              !newMessage.trim() || isSending ? styles.sendButtonDisabled : null
            ]}
            onPress={sendMessage}
            disabled={!newMessage.trim() || isSending}
          >
            <Ionicons
              name="send"
              size={24}
              color={!newMessage.trim() || isSending ? "#ccc" : "#4376ab"}
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
    position: 'relative',
  },
  messagesContainer: {
    flex: 1,
    width: '100%',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  keyboardContainer: {
    width: '100%',
    position: 'relative',
    bottom: 0,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#dddd",
    borderTopWidth: 0, // facultatif, mais explicite
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  backButton: {
    marginRight: 15,
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
    justifyContent : "center",
    alignSelf : "center"
  },
  row :{
    flex: 1,
    flexDirection : "row",
    justifyContent: "center",
  },
  headerTextContainer: {
    justifyContent: "center",
  },
  username: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  typingIndicator: {
    fontSize: 12,
    color: "#4376ab",
    fontStyle: "italic",
  },
  keyboardAvoidingView: {
    flex: 1,
    width: '100%',
    backgroundColor: '#f2f2f2',
  },
  messagesList: {
    padding: 15,
    paddingBottom: 15,
  },
  dateContainer: {
    alignItems: "center",
    marginVertical: 15,
  },
  dateInnerContainer: {
    backgroundColor: "rgba(0, 0, 0, 0.08)",
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 15,
  },
  dateText: {
    fontSize: 12,
    color: "#666",
    fontWeight: "500",
  },
  messageContainer: {
    marginVertical: 5,
    maxWidth: "80%",
  },
  ownMessageContainer: {
    alignSelf: "flex-end",
  },
  otherMessageContainer: {
    alignSelf: "flex-start",
  },
  messageBubble: {
    padding: 12,
    borderRadius: 20,
    maxWidth: "100%",
  },
  ownMessageBubble: {
    backgroundColor: "#4376ab",
    borderBottomRightRadius: 5,
  },
  otherMessageBubble: {
    backgroundColor: "#e9ecef",
    borderBottomLeftRadius: 5,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  ownMessageText: {
    color: "white",
  },
  otherMessageText: {
    color: "#333",
  },
  messageFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    marginTop: 4,
  },
  messageTime: {
    fontSize: 11,
    color: "rgba(0, 0, 0, 0.5)",
  },
  ownMessageTime: {
    color: "rgba(255, 255, 255, 0.7)",
  },
  readStatus: {
    marginLeft: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    width: '100%',
  },
  input: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
    maxHeight: 100,
    minHeight: 40,
  },
  sendButton: {
    padding: 10,
    borderRadius: 20,
  },
  sendButtonDisabled: {
    opacity: 0.6,
  },
});

export default ChatDetailScreen;