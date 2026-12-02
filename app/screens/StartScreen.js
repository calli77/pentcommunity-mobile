import React, { useEffect, useState, useRef } from 'react';
import { View, StyleSheet, Image, ActivityIndicator, Text, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CommonActions } from '@react-navigation/native';

const StartScreen = ({ navigation }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [statusText, setStatusText] = useState('Chargement...');
  const hasNavigated = useRef(false);

  useEffect(() => {
    // Délai plus long pour Android
    const delay = Platform.OS === 'android' ? 1000 : 500;
    
    const timer = setTimeout(() => {
      if (!hasNavigated.current) {
        checkLoginStatus();
      }
    }, delay);

    // Fallback absolu : si rien ne se passe après 5 secondes, forcer la navigation
    const fallbackTimer = setTimeout(() => {
      if (!hasNavigated.current) {
        console.log('⏰ Fallback: forcing navigation after 5s');
        navigateToScreen('Login');
      }
    }, 5000);

    return () => {
      clearTimeout(timer);
      clearTimeout(fallbackTimer);
    };
  }, []);

  const navigateToScreen = (screenName) => {
    if (hasNavigated.current) {
      console.log('⚠️ Already navigated, skipping...');
      return;
    }
    
    hasNavigated.current = true;
    console.log(`➡️ Navigating to ${screenName}...`);
    
    try {
      // Méthode 1: CommonActions.reset (recommandée)
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: screenName }],
        })
      );
    } catch (error) {
      console.error('❌ Reset failed, trying replace:', error);
      try {
        // Méthode 2: replace (fallback)
        navigation.replace(screenName);
      } catch (error2) {
        console.error('❌ Replace failed, trying navigate:', error2);
        try {
          // Méthode 3: navigate (dernier recours)
          navigation.navigate(screenName);
        } catch (error3) {
          console.error('❌ All navigation methods failed:', error3);
          setStatusText('Erreur de navigation. Redémarrez l\'app.');
          setIsLoading(false);
        }
      }
    }
  };

  const checkLoginStatus = async () => {
    try {
      setStatusText('Vérification...');
      console.log('🔍 Checking login status...');
      
      // Petit délai pour s'assurer que tout est prêt
      await new Promise(resolve => setTimeout(resolve, 200));
      
      let user = null;
      
      try {
        const userString = await AsyncStorage.getItem('user');
        console.log('📦 AsyncStorage result:', userString ? 'User found' : 'No user');
        
        if (userString) {
          user = JSON.parse(userString);
        }
      } catch (storageError) {
        console.error('❌ AsyncStorage error:', storageError);
        // Continuer même si AsyncStorage échoue
      }

      // Délai supplémentaire pour Android
      if (Platform.OS === 'android') {
        await new Promise(resolve => setTimeout(resolve, 300));
      }

      if (user && user.IdMembre) {
        console.log('👤 User found:', user.Pseudo || user.IdMembre);
        setStatusText('Connexion...');
        navigateToScreen('Home');
      } else {
        console.log('👤 No user, going to Login');
        setStatusText('Redirection...');
        navigateToScreen('Login');
      }
    } catch (error) {
      console.error('❌ Error in checkLoginStatus:', error);
      setStatusText('Redirection...');
      // En cas d'erreur, aller à Login
      navigateToScreen('Login');
    }
  };

  return (
    <View style={styles.container}>
      {/* Logo avec gestion d'erreur */}
      <Image
        source={require('../../assets/logo.png')}
        style={styles.logo}
        resizeMode="contain"
        onError={(e) => console.log('❌ Logo error:', e.nativeEvent.error)}
      />
      
      {isLoading && (
        <ActivityIndicator 
          size="large" 
          color="#4376ab" 
          style={styles.loader}
        />
      )}
      
      <Text style={styles.statusText}>
        {statusText}
      </Text>

      {/* Debug info en dev */}
      {__DEV__ && (
        <Text style={styles.debugText}>
          Platform: {Platform.OS}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f2f2f2',
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 30,
  },
  loader: {
    marginTop: 20,
  },
  statusText: {
    marginTop: 20,
    color: '#666',
    fontSize: 14,
  },
  debugText: {
    position: 'absolute',
    bottom: 50,
    color: '#999',
    fontSize: 12,
  },
});

export default StartScreen;