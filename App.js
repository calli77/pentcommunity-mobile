import "react-native-gesture-handler"; // IMPORTANT: doit être la première ligne
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { TouchableOpacity, Platform, View, Text } from "react-native";
import React, { useEffect, useRef, useState, useCallback } from "react";
import { Ionicons, FontAwesome5 } from "@expo/vector-icons";
import * as Notifications from 'expo-notifications';
import * as SplashScreen from "expo-splash-screen";
import * as Font from 'expo-font';

// ========== SERVICES ==========
import NotificationService from "./app/services/NotificationService";

import LoginScreen from "./app/screens/LoginScreen";
import HomeScreen from "./app/screens/HomeScreen";
import EgliseScreen from "./app/screens/EgliseScreen";
import StartScreen from "./app/screens/StartScreen";
import MapScreen from "./app/screens/MapScreen";
import BibleChallengeScreen from "./app/screens/BibleChallengeScreen";
import SundayChallengeHome from "./app/screens/SundayChallengeHome";
import MinistereScreen from "./app/screens/MinistereScreen";
import ProgrammeScreen from "./app/screens/ProgrammeScreen";
import CalendarScreen from "./app/screens/CalendarScreen";
import Etudescreen from "./app/screens/EtudeScreen";
import DeconnexionScreen from "./app/screens/DeconnexionScreen";
import SignupScreen from "./app/screens/SignUpScreen";
import LeaderAssembleeScreen from "./app/screens/LeaderAssembleeScreen";
import NewProgrammeScreen from "./app/screens/NewProgrammeScreen";
import VerificationScreen from "./app/screens/VerificationScreen";
import MembreScreen from "./app/screens/MembreScreen";
import QuizzScreen from "./app/screens/QuizzScreen";
import MemberSearchScreen from "./app/screens/MemberSearchScreen";
import MinistereStats from "./app/screens/MinistereAnalyseScreen";
import ChatDetailScreen from "./app/screens/ChatDetailScreen";
import TicketsScreen from "./app/screens/TicketsScreen";
import GuideScreen from "./app/screens/GuideScreen";
import TicketDetailsScreen from "./app/screens/TicketDetailsScreen";
import FindTicketScreen from "./app/screens/FindTicketScreen";
import MenuScreen from "./app/screens/MenuScreen";
import BibleChallengeHome from "./app/screens/BibleChallengeHome";
import SundayChallengeScreen from "./app/screens/SundayChallengeScreen";
import PlayerScreen from './app/screens/PlayerScreen';

import { AudioProvider } from "./app/context/AudioContext";

// ⚠️ CRUCIAL : Appeler AVANT le premier render (au niveau du module)
SplashScreen.preventAutoHideAsync().catch((e) => {
  console.warn("SplashScreen.preventAutoHideAsync error:", e);
});

const Stack = createStackNavigator();

// ========== OPTIONS HEADER COMMUNES ==========
const commonHeaderOptions = (navigation) => ({
  headerTitle: "",
  headerStyle: {
    backgroundColor: "#f2f2f2",
    height: 75,
    elevation: 0,
    shadowOpacity: 0,
    borderBottomWidth: 0,
  },
  headerTintColor: "#1f2d3d",
});

// ========== HEADER PERSONNALISÉ POUR LES ÉCRANS PRINCIPAUX ==========
const mainHeaderOptions = (navigation, title = "PentCommunity") => ({
  headerTitle: title,
  headerStyle: {
    backgroundColor: "#4376ab",
    height: Platform.OS === "ios" ? 120 : 90,
    elevation: 0,
    shadowOpacity: 0,
    borderBottomWidth: 0,
  },
  headerTitleStyle: {
    fontSize: title === "PentCommunity" ? 25 : 20,
    color: "#fff",
    marginTop: Platform.OS === "ios" ? 15 : 0,
  },
  headerTitleAlign: "center",
  headerTintColor: "#fff",
  headerLeft: () => (
    <TouchableOpacity
      onPress={() => navigation.navigate("Accueil")}
      style={{
        marginLeft: 15,
        marginTop: Platform.OS === "ios" ? 15 : 0,
        padding: 8,
      }}
    >
      <Ionicons
        name="home"
        size={30}
        color="white"
        style={{
          textShadowColor: "rgba(0, 0, 0, 0.5)",
          textShadowOffset: { width: 2, height: 2 },
          textShadowRadius: 3,
        }}
      />
    </TouchableOpacity>
  ),
  headerRight: () => (
    <TouchableOpacity
      onPress={() => navigation.navigate("Menu")}
      style={{
        marginRight: 15,
        marginTop: Platform.OS === "ios" ? 15 : 0,
        padding: 8,
      }}
    >
      <Ionicons
        name="menu"
        size={30}
        color="white"
        style={{
          textShadowColor: "rgba(0, 0, 0, 0.5)",
          textShadowOffset: { width: 2, height: 2 },
          textShadowRadius: 3,
        }}
      />
    </TouchableOpacity>
  ),
});

// ========== HEADER POUR L'ACCUEIL (avec recherche) ==========
const homeHeaderOptions = (navigation) => ({
  headerTitle: "PentCommunity",
  headerStyle: {
    backgroundColor: "#4376ab",
    height: Platform.OS === "ios" ? 140 : 90,
    elevation: 0,
    shadowOpacity: 0,
    borderBottomWidth: 0,
  },
  headerTitleStyle: {
    fontSize: 25,
    color: "#fff",
    marginTop: Platform.OS === "ios" ? 15 : 0,
  },
  headerTitleAlign: "center",
  headerLeft: () => (
    <TouchableOpacity
      onPress={() => navigation.navigate("Recherche")}
      style={{
        marginLeft: 15,
        marginTop: Platform.OS === "ios" ? 15 : 0,
        padding: 8,
      }}
    >
      <Ionicons
        name="search"
        size={30}
        color="white"
        style={{
          textShadowColor: "rgba(0, 0, 0, 0.5)",
          textShadowOffset: { width: 2, height: 2 },
          textShadowRadius: 3,
        }}
      />
    </TouchableOpacity>
  ),
  headerRight: () => (
    <TouchableOpacity
      onPress={() => navigation.navigate("Menu")}
      style={{
        marginRight: 15,
        marginTop: Platform.OS === "ios" ? 15 : 0,
        padding: 8,
      }}
    >
      <Ionicons
        name="menu"
        size={30}
        color="white"
        style={{
          textShadowColor: "rgba(0, 0, 0, 0.5)",
          textShadowOffset: { width: 2, height: 2 },
          textShadowRadius: 3,
        }}
      />
    </TouchableOpacity>
  ),
});

// ========== MAIN STACK NAVIGATOR (remplace le Drawer) ==========
function MainStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        animationEnabled: true,
        gestureEnabled: false,
      }}
    >
      {/* Accueil */}
      <Stack.Screen
        name="Accueil"
        component={HomeScreen}
        options={({ navigation }) => homeHeaderOptions(navigation)}
      />

      {/* Menu */}
      <Stack.Screen
        name="Menu"
        component={MenuScreen}
        options={{ headerShown: false }}
      />

      {/* Challenge */}
      <Stack.Screen
        name="Challenge"
        component={BibleChallengeHome}
        options={{ headerShown: false }}
      />

      {/* Sunday Challenge */}
      <Stack.Screen
        name="Sunday Challenge"
        component={SundayChallengeHome}
        options={{ headerShown: false }}
      />

      {/* Sunday Challenge Quiz */}
      <Stack.Screen
        name="SundayChallengeQuiz"
        component={SundayChallengeScreen}
        options={{ headerShown: false }}
      />

      {/* Classement Bible Challenge */}
      <Stack.Screen
        name="Classement"
        component={BibleChallengeScreen}
        options={{ headerShown: false }}
      />

      {/* Map */}
      <Stack.Screen
        name="Map"
        component={MapScreen}
        options={{ headerShown: false }}
      />

      {/* Exhortation / Prédications */}
      <Stack.Screen
        name="Exhortation"
        component={Etudescreen}
        options={{ headerShown: false }}
      />

      {/* Profil */}
      <Stack.Screen
        name="Profil"
        component={DeconnexionScreen}
        options={{ headerShown: false }}
      />

      {/* Guide */}
      <Stack.Screen
        name="Guide"
        component={GuideScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}

// ========== MODAL STACK (inchangé) ==========
function ModalStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        animationEnabled: false,
        gestureEnabled: false,
      }}
    >
      <Stack.Screen
        name="Detail Ministere"
        component={MinistereScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Analyse"
        component={MinistereStats}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Detail Programme"
        component={ProgrammeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Agenda"
        component={CalendarScreen}
        options={({ navigation }) => commonHeaderOptions(navigation)}
      />
      <Stack.Screen
        name="Leader"
        component={LeaderAssembleeScreen}
        options={({ navigation }) => commonHeaderOptions(navigation)}
      />
      <Stack.Screen
        name="Eglise"
        component={EgliseScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Ajouter"
        component={NewProgrammeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Verification"
        component={VerificationScreen}
        options={({ navigation }) => commonHeaderOptions(navigation)}
      />
      <Stack.Screen
        name="Membre"
        component={MembreScreen}
        options={({ navigation }) => commonHeaderOptions(navigation)}
      />
      <Stack.Screen
        name="Billets"
        component={TicketsScreen}
        options={({ navigation }) => commonHeaderOptions(navigation)}
      />
      <Stack.Screen
        name="TrouverBillets"
        component={FindTicketScreen}
        options={({ navigation }) => commonHeaderOptions(navigation)}
      />
      <Stack.Screen
        name="DetailsBillet"
        component={TicketDetailsScreen}
        options={({ navigation }) => commonHeaderOptions(navigation)}
      />
      <Stack.Screen
        name="Chat"
        component={ChatDetailScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Player"
        component={PlayerScreen}
        options={{
          headerShown: false,
          presentation: 'modal',
        }}
      />
    </Stack.Navigator>
  );
}

// ========== STACK SANS HEADER (inchangé) ==========
function StackWithoutHeadbar() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animationEnabled: false,
        gestureEnabled: false,
      }}
    >
      <Stack.Screen name="Quizz" component={QuizzScreen} />
      <Stack.Screen name="app" component={App} />
    </Stack.Navigator>
  );
}

// ========== APP PRINCIPALE ==========
export default function App() {
  const notificationListener = useRef();
  const responseListener = useRef();
  const navigationRef = useRef();
  const [fontsLoaded, setFontsLoaded] = useState(false);

  // ========== CHARGEMENT DES FONTS (FIX ANDROID ICONS) ==========
  useEffect(() => {
    const loadFonts = async () => {
      try {
        await Font.loadAsync({
          ...Ionicons.font,
          ...FontAwesome5.font,
        });
        console.log('✅ Fonts Ionicons chargées avec succès');
      } catch (e) {
        console.warn('⚠️ Erreur chargement fonts:', e);
      } finally {
        setFontsLoaded(true);
      }
    };
    loadFonts();
  }, []);

  // ========== FONCTION DE NAVIGATION DEPUIS NOTIFICATIONS ==========
  const handleNotificationNavigation = (notificationData) => {
    if (!navigationRef.current || !notificationData) return;

    console.log('📱 Navigation depuis notification:', notificationData);

    try {
      const { screen, section, idEglise, NomEglise, IdInterlocuteur, IdUser, type } = notificationData;

      switch (screen) {
        case 'HomeScreen':
          if (section) {
            navigationRef.current.navigate('Home', {
              screen: 'Accueil',
              params: { activeSection: section }
            });
          } else {
            navigationRef.current.navigate('Home');
          }
          break;

        case 'EgliseScreen':
          if (idEglise && NomEglise) {
            navigationRef.current.navigate('ModalStack', {
              screen: 'Eglise',
              params: {
                eglise: {
                  IdEglise: idEglise,
                  NomEglise: NomEglise
                }
              }
            });
          }
          break;

        case 'ChatDetailScreen':
          if (IdInterlocuteur && IdUser) {
            navigationRef.current.navigate('ModalStack', {
              screen: 'Chat',
              params: {
                IdInterlocuteur: IdInterlocuteur,
                IdUser: IdUser
              }
            });
          }
          break;

        case 'MembreScreen':
          if (notificationData.idMembre) {
            navigationRef.current.navigate('ModalStack', {
              screen: 'Membre',
              params: { idMembre: notificationData.idMembre }
            });
          }
          break;

        case 'ProgrammeScreen':
          if (notificationData.idProgramme) {
            navigationRef.current.navigate('ModalStack', {
              screen: 'Detail Programme',
              params: { idProgramme: notificationData.idProgramme }
            });
          }
          break;

        case 'EventsSection':
          navigationRef.current.navigate('Home', {
            screen: 'Accueil',
            params: { activeSection: 'events' }
          });
          break;

        case 'ActualitesSection':
          navigationRef.current.navigate('Home', {
            screen: 'Accueil',
            params: { activeSection: 'actualites' }
          });
          break;

        default:
          navigationRef.current.navigate('Home');
          break;
      }
    } catch (error) {
      console.error('❌ Erreur navigation notification:', error);
      navigationRef.current.navigate('Home');
    }
  };

  // ========== SETUP NOTIFICATIONS GLOBAL ==========
  useEffect(() => {
    const initializeNotifications = async () => {
      try {
        await NotificationService.initialize();

        notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
          console.log('📱 Notification reçue:', notification);
        });

        responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
          console.log('👆 Notification cliquée:', response);

          const data = response.notification.request.content.data;

          if (data) {
            setTimeout(() => {
              handleNotificationNavigation(data);
            }, 500);
          }
        });

        const lastNotificationResponse = await Notifications.getLastNotificationResponseAsync();
        if (lastNotificationResponse) {
          console.log('🚀 App ouverte par notification:', lastNotificationResponse);
          const data = lastNotificationResponse.notification.request.content.data;
          if (data) {
            setTimeout(() => {
              handleNotificationNavigation(data);
            }, 2000);
          }
        }
      } catch (error) {
        console.error('❌ Error initializing notifications:', error);
      }
    };

    initializeNotifications();

    return () => {
      if (notificationListener.current) {
        Notifications.removeNotificationSubscription(notificationListener.current);
      }
      if (responseListener.current) {
        Notifications.removeNotificationSubscription(responseListener.current);
      }
    };
  }, []);

  // ========== CACHER LE SPLASH QUAND LES FONTS SONT PRÊTES ==========
  useEffect(() => {
    const hideSplash = async () => {
      if (fontsLoaded) {
        try {
          await SplashScreen.hideAsync();
          console.log('✅ Splash screen caché (fonts prêtes)');
        } catch (e) {
          // Ignore si déjà caché
        }
      }
    };
    hideSplash();
  }, [fontsLoaded]);

  // ========== FALLBACK : Force hide après 5 secondes ==========
  useEffect(() => {
    const timeout = setTimeout(async () => {
      try {
        console.log("⏰ Fallback: forcing splash hide after 5s");
        await SplashScreen.hideAsync();
      } catch (e) {
        // Ignore si déjà caché
      }
    }, 5000);

    return () => clearTimeout(timeout);
  }, []);

  // ========== ATTENDRE LE CHARGEMENT DES FONTS ==========
  if (!fontsLoaded) {
    return null; // Le splash screen reste visible
  }

  return (
    <AudioProvider>
      <NavigationContainer ref={navigationRef}>
        <Stack.Navigator
          initialRouteName="Start"
          screenOptions={{
            animationEnabled: false,
            gestureEnabled: false,
          }}
        >
          <Stack.Screen
            name="Start"
            component={StartScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="SignUp"
            component={SignupScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Home"
            component={MainStackNavigator}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ModalStack"
            component={ModalStack}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="StackWithoutHeadbar"
            component={StackWithoutHeadbar}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Recherche"
            component={MemberSearchScreen}
            options={({ navigation }) => commonHeaderOptions(navigation)}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </AudioProvider>
  );
}