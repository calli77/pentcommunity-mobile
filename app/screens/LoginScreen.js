import { API_URL, NATIVE_NOTIFY_APP_ID, NATIVE_NOTIFY_APP_TOKEN } from '../config/api';
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  StatusBar, 
  Linking,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator
} from 'react-native';
import Input from '../components/Input';
import axios from 'axios'; 
import { registerIndieID } from 'native-notify';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Animatable from 'react-native-animatable';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';

const LoginScreen = ({ navigation }) => {
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!id || !password) {
      setError('Veuillez remplir tous les champs');
      return;
    }
    
    setIsLoading(true);
    setError('');
    
    try {
      const response = await axios.get(`${API_URL}/Api/connexion.php`, {
        params: {
          id: id,
          password: password
        }
      });
      await AsyncStorage.setItem("user", JSON.stringify(response.data));
      registerIndieID(response.data.Pseudo, NATIVE_NOTIFY_APP_ID, NATIVE_NOTIFY_APP_TOKEN);
      await AsyncStorage.setItem("user", JSON.stringify(response.data));
      
      navigation.navigate('Home');
    } catch (error) {
      if (error.response) {
        setError(error.response.data.message);
      } else {
        console.log(error);
        setError('Une erreur s\'est produite.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handlePass = async () => {
    navigation.navigate('Home');
  };

  const handleSignUp = async () => {
    navigation.navigate('SignUp');
  };

  const handleForgotPassword = () => {
    const forgotPasswordURL = `${API_URL}/mdpOubli%C3%A9/envoiMail.php`;
    Linking.openURL(forgotPasswordURL);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Cercles décoratifs en arrière-plan */}
      <Animatable.View 
        animation="fadeIn" 
        duration={1500} 
        style={styles.decorativeCircle1} 
      />
      <Animatable.View 
        animation="fadeIn" 
        duration={1500} 
        delay={200}
        style={styles.decorativeCircle2} 
      />
      <Animatable.View 
        animation="fadeIn" 
        duration={1500} 
        delay={400}
        style={styles.decorativeCircle3} 
      />

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header avec logo */}
          <Animatable.View 
            animation="fadeInDown" 
            duration={1000} 
            style={styles.headerContainer}
          >
            <View style={styles.logoContainer}>
              <Animatable.Image 
                animation="pulse" 
                iterationCount="infinite"
                iterationDelay={3000}
                duration={2000} 
                source={require("../../assets/logo.png")} 
                style={styles.logo} 
              />
            </View>
            <Text style={styles.title}>PentCommunity</Text>
            <Text style={styles.subtitle}>Restez connectés à l’Église Pentecôte France</Text>
          </Animatable.View>

          {/* Card de connexion avec effet glassmorphism */}
          <Animatable.View 
            animation="fadeInUp" 
            duration={1000} 
            delay={300}
            style={styles.cardContainer}
          >
            <View style={styles.card}>
              {/* Champs de saisie */}
              <View style={styles.inputWrapper}>
                <Text style={styles.inputLabel}>Identifiant</Text>
                <View style={styles.inputField}>
                  <Input
                    placeholder="Nom d'utilisateur ou email"
                    onChangeText={(text) => {
                      setId(text);
                      setError('');
                    }}
                    value={id}
                    style={styles.input}
                  />
                </View>
              </View>

              <View style={styles.inputWrapper}>
                <Text style={styles.inputLabel}>Mot de passe</Text>
                <View style={styles.inputField}>
                  <Input
                    placeholder="Votre mot de passe"
                    onChangeText={(text) => {
                      setPassword(text);
                      setError('');
                    }}
                    value={password}
                    secureTextEntry={true}
                    style={styles.input}
                  />
                </View>
              </View>

              {/* Lien mot de passe oublié */}
              <TouchableOpacity 
                onPress={handleForgotPassword}
                style={styles.forgotPasswordContainer}
              >
                <Text style={styles.forgotPassword}>Mot de passe oublié ?</Text>
              </TouchableOpacity>

              {/* Message d'erreur */}
              {error ? (
                <Animatable.View animation="shake" duration={500}>
                  <Text style={styles.error}>{error}</Text>
                </Animatable.View>
              ) : null}

              {/* Bouton de connexion principal */}
              <TouchableOpacity 
                style={styles.primaryButton} 
                onPress={handleLogin}
                disabled={isLoading}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={['#5a9ff2', '#4376ab', '#3a80d2']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.gradientButton}
                >
                  {isLoading ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <Text style={styles.primaryButtonText}>Se connecter</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              {/* Séparateur */}
              <View style={styles.separatorContainer}>
                <View style={styles.separatorLine} />
                <Text style={styles.separatorText}>ou</Text>
                <View style={styles.separatorLine} />
              </View>

              {/* Bouton d'inscription */}
              <TouchableOpacity 
                style={styles.secondaryButton} 
                onPress={handleSignUp}
                activeOpacity={0.8}
              >
                <Text style={styles.secondaryButtonText}>Créer un compte</Text>
              </TouchableOpacity>
            </View>
          </Animatable.View>

          {/* Bouton accès sans connexion */}
          <Animatable.View 
            animation="fadeInUp" 
            duration={1000} 
            delay={600}
          >
            <TouchableOpacity 
              style={styles.guestButton} 
              onPress={handlePass}
              activeOpacity={0.7}
            >
              <Text style={styles.guestButtonText}>Continuer en tant qu'invité</Text>
            </TouchableOpacity>
          </Animatable.View>

          {/* Footer */}
          <Animatable.View 
            animation="fadeIn" 
            duration={1000} 
            delay={800}
            style={styles.footer}
          >
            <Text style={styles.footerText}>
              Église de Pentecôte de France
            </Text>
          </Animatable.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f2f2',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  
  // Cercles décoratifs
  decorativeCircle1: {
    position: 'absolute',
    top: -100,
    right: -100,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(74, 144, 226, 0.08)',
  },
  decorativeCircle2: {
    position: 'absolute',
    top: 150,
    left: -80,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(74, 144, 226, 0.05)',
  },
  decorativeCircle3: {
    position: 'absolute',
    bottom: -50,
    right: -30,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(74, 144, 226, 0.06)',
  },

  // Header
  headerContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4376ab',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
    marginBottom: 20,
  },
  logo: {
    width: 70,
    height: 70,
    resizeMode: 'contain',
  },
  title: {
    fontSize: 32,
    color: '#1a1a2e',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '400',
  },

  // Card
  cardContainer: {
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#4376ab',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 30,
    elevation: 8,
  },

  // Inputs
  inputWrapper: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    marginLeft: 4,
  },
  inputField: {
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
    overflow: 'hidden',
  },
  input: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
  },

  // Forgot password
  forgotPasswordContainer: {
    alignSelf: 'flex-end',
    marginBottom: 8,
  },
  forgotPassword: {
    fontSize: 13,
    color: '#4376ab',
    fontWeight: '500',
  },

  // Error
  error: {
    color: '#ef4444',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 16,
    backgroundColor: '#fef2f2',
    padding: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },

  // Primary button
  primaryButton: {
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 8,
    shadowColor: '#4376ab',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  gradientButton: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
    letterSpacing: 0.5,
  },

  // Separator
  separatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  separatorLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e5e7eb',
  },
  separatorText: {
    marginHorizontal: 16,
    color: '#9ca3af',
    fontSize: 13,
    fontWeight: '500',
  },

  // Secondary button
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#4376ab',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#4376ab',
    fontWeight: '600',
    fontSize: 15,
  },

  // Guest button
  guestButton: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  guestButtonText: {
    color: '#6b7280',
    fontSize: 14,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },

  // Footer
  footer: {
    alignItems: 'center',
    marginTop: 24,
  },
  footerText: {
    fontSize: 12,
    color: '#9ca3af',
    fontWeight: '400',
  },
});

export default LoginScreen;