import { API_URL } from '../config/api';
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import axios from "axios";
import * as Animatable from "react-native-animatable";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

const MembreScreen = ({ route, navigation }) => {
  const [compte, setCompte] = useState(null);
  const [ministeres, setMinisteres] = useState([]);
  const [eglise, setEglise] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAllData = async () => {
    try {
      await fetchUserData();
      await fetchMemberData();
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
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
          `${API_URL}/Api/membre.php?idMembre=${userData.IdMembre}`
        );
        
        await AsyncStorage.setItem("user", JSON.stringify(majUser.data[0]));
        setUser(majUser.data[0]);
      } else {
        setUser(userData);
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    }
  };

  const fetchMemberData = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/Api/pageuser.php?idmembre=${route.params.idMembre}`
      );
      setCompte(response.data["membre"]);
      setMinisteres(response.data["ministeres"]);

      if (response.data["membre"].IdEglise) {
        const egliseResponse = await axios.get(
          `${API_URL}/Api/eglise.php?idEglise=${response.data["membre"].IdEglise}`
        );
        setEglise(egliseResponse.data[0]);
      }
    } catch (error) {
      console.error("Error fetching member data:", error);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, [route.params.idMembre]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAllData();
    setRefreshing(false);
  };

  const handleChat = () => {
    navigation.navigate("Chat", { 
      IdInterlocuteur: route.params.idMembre,
      IdUser: user.IdMembre 
    });
  };

  const ProfileHeader = () => (
    <Animatable.View animation="fadeIn" duration={800} style={styles.profileHeader}>
      <Image
        source={{
          uri: compte.PP
            ? `${API_URL}/PhotoProfil/${compte.PP}`
            : `${API_URL}/PhotoProfil/user.png`,
        }}
        style={styles.profileImage}
      />
      <View style={styles.headerInfo}>
        <Text style={styles.userName}>{compte.PrenomMembre} {compte.NomMembre}</Text>
        <Text style={styles.userStatus}>{compte.Statut}</Text>
        {eglise && <Text style={styles.churchName}>{eglise.NomEglise}</Text>}
      </View>
    </Animatable.View>
  );

  const ActionButtons = () => (
    <View style={styles.actionButtons}>
      <TouchableOpacity onPress={handleChat} style={[styles.button, styles.chatButton]}>
        <Ionicons name="chatbubble-ellipses" size={20} color="#fff" />
        <Text style={styles.buttonText}>Discuter</Text>
      </TouchableOpacity>
    </View>
  );

  const MinisteresList = () => (
    <View style={styles.ministeresSection}>
      <Text style={styles.sectionTitle}>Ministères</Text>
      <View style={styles.ministeresGrid}>
        {ministeres.map((item) => (
          <TouchableOpacity
            key={item.IdMinistere}
            style={styles.ministereCard}
            onPress={() => navigation.navigate("Detail Ministere", { idMinistere: item.IdMinistere })}
          >
            <Text style={styles.ministereName}>
              {item.NomMinistere} {item.IdDistrict ? "(District)" : ""}
            </Text>
            {item.role && <Text style={styles.ministereRole}>{item.role}</Text>}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4376ab" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListHeaderComponent={
          compte && (
            <Animatable.View animation="fadeIn" duration={1000}>
              <ProfileHeader />
              {compte.Bio && (
                <Text style={styles.userBio}>{compte.Bio}</Text>
              )}
              <ActionButtons />
              <MinisteresList />
            </Animatable.View>
          )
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
    backgroundColor: "#f2f2f2",
  },
  contentContainer: {
    padding: 16,
  },
  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: "#4376ab",
  },
  headerInfo: {
    marginLeft: 16,
    flex: 1,
  },
  userName: {
    fontSize: 24,
    color: "#333",
    marginBottom: 4,
  },
  userStatus: {
    fontSize: 16,
    color: "#4376ab",
    marginBottom: 4,
  },
  churchName: {
    fontSize: 14,
    color: "#666",
  },
  userBio: {
    fontSize: 16,
    color: "#555",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    textAlign: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  button: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    borderRadius: 12,
    marginHorizontal: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chatButton: {
    backgroundColor: "#4376ab",
  },
  calendarButton: {
    backgroundColor: "#4376ab",
  },
  buttonText: {
    color: "#fff",
    marginLeft: 8,
    fontSize: 16,
  },
  ministeresSection: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 20,
    color: "#333",
    marginBottom: 16,
  },
  ministeresGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  ministereCard: {
    width: "48%",
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#4376ab",
  },
  ministereName: {
    fontSize: 16,
    color: "#333",
    marginBottom: 4,
  },
  ministereRole: {
    fontSize: 14,
    color: "#4376ab",
  },
});

export default MembreScreen;