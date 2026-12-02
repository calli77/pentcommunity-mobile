import { API_URL } from '../config/api';
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ScrollView,
  Pressable,
  Platform,
  SafeAreaView,
  KeyboardAvoidingView,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import axios from "axios";
import * as Animatable from 'react-native-animatable';
import { LinearGradient } from 'expo-linear-gradient';

const SignupScreen = ({ navigation }) => {
  const [error, setError] = useState("");
  const [pseudo, setPseudo] = useState("");
  const [prenom, setPrenom] = useState("");
  const [nom, setNom] = useState("");
  const [dateNaiss, setDateNaiss] = useState("");
  const [visibleDateNaiss, setVisibleDateNaiss] = useState("");
  const [codePostal, setCodePostal] = useState("");
  const [numero, setNumero] = useState("");
  const [email, setEmail] = useState("");
  const [cemail, setCemail] = useState("");
  const [mdp, setMdp] = useState("");
  const [cmdp, setCmdp] = useState("");
  const [selectedVille, setSelectedVille] = useState("");
  const [assemblee, setAssemblee] = useState("");
  const [villes, setVilles] = useState([]);
  const [eglises, setEglises] = useState([]);
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [sexe, setSexe] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  useEffect(() => {
    axios.get(`${API_URL}/Api/egliselist.php`)
      .then(response => {
        setEglises(response.data);
      })
      .catch(error => {
        console.error('Erreur lors de la récupération des églises:', error);
      });
  }, []);

  const fetchVilles = async (codePostal) => {
    try {
      const response = await axios.get(
        `https://geo.api.gouv.fr/communes?codePostal=${codePostal}`
      );
      const data = response.data;
      setVilles(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleCodePostalChange = (value) => {
    setCodePostal(value);
    if (value.length === 5 && /^\d+$/.test(value)) {
      fetchVilles(value);
    }
  };

  const toggleDatepicker = () => {
    setShowPicker(!showPicker);
  };

  const getFormattedDate = (date) => {
    const options = { day: 'numeric', month: 'long', year: 'numeric' };
    return date.toLocaleDateString('fr-FR', options);
  };

  const onChange = ({ type }, selectedDate) => {
    if (type == "set") {
      const currentDate = selectedDate;
      setDate(currentDate);
      if (Platform.OS === 'android') {
        toggleDatepicker();
        setVisibleDateNaiss(getFormattedDate(currentDate));
        setDateNaiss(currentDate.toISOString().split('T')[0]);
      }
    } else {
      toggleDatepicker();
    }
  };

  const confirmIOSDate = () => {
    setDateNaiss(date.toISOString().split('T')[0]);
    setVisibleDateNaiss(getFormattedDate(date));
    toggleDatepicker();
  };

  const handleSexeSelection = (selectedSexe) => {
    setSexe(selectedSexe);
    setError('');
  };

  const validateStep1 = () => {
    if (!sexe) {
      setError("Veuillez sélectionner votre genre.");
      return false;
    }
    if (!pseudo || !prenom || !nom) {
      setError("Veuillez remplir tous les champs d'identité.");
      return false;
    }
    if (!dateNaiss) {
      setError("Veuillez sélectionner votre date de naissance.");
      return false;
    }
    setError('');
    return true;
  };

  const validateStep2 = () => {
    if (!selectedVille) {
      setError("Veuillez sélectionner votre ville.");
      return false;
    }
    if (!assemblee) {
      setError("Veuillez sélectionner votre assemblée.");
      return false;
    }
    if (!numero || numero.length < 10) {
      setError("Veuillez entrer un numéro de téléphone valide.");
      return false;
    }
    setError('');
    return true;
  };

  const nextStep = () => {
    if (currentStep === 1 && validateStep1()) {
      setCurrentStep(2);
    } else if (currentStep === 2 && validateStep2()) {
      setCurrentStep(3);
    }
  };

  const prevStep = () => {
    setError('');
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSignUp = async () => {
    try {
      setError('');
      
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        setError("Veuillez entrer une adresse email valide.");
        return;
      }

      if (email !== cemail) {
        setError("Les adresses email ne correspondent pas.");
        return;
      }

      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
      if (!passwordRegex.test(mdp)) {
        setError("Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule et un chiffre.");
        return;
      }

      if (mdp !== cmdp) {
        setError("Les mots de passe ne correspondent pas.");
        return;
      }

      setIsLoading(true);

      const response = await axios.post(`${API_URL}/Api/inscription.php`, {
        pseudo: pseudo,
        prenom: prenom,
        sexe: sexe,
        nom: nom,
        datenaiss: dateNaiss,
        ville: selectedVille,
        eglise: assemblee,
        numero: numero,
        email: email,
        mdp: mdp
      });

      navigation.navigate('Login');
    } catch (error) {
      if (error.response) {
        setError(error.response.data.message);
      } else {
        setError('Une erreur s\'est produite.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const renderStepIndicator = () => (
    <View style={styles.stepIndicatorContainer}>
      {[1, 2, 3].map((step) => (
        <View key={step} style={styles.stepWrapper}>
          <View style={[
            styles.stepDot,
            currentStep >= step && styles.stepDotActive,
            currentStep === step && styles.stepDotCurrent
          ]}>
            <Text style={[
              styles.stepNumber,
              currentStep >= step && styles.stepNumberActive
            ]}>
              {step}
            </Text>
          </View>
          {step < 3 && (
            <View style={[
              styles.stepLine,
              currentStep > step && styles.stepLineActive
            ]} />
          )}
        </View>
      ))}
    </View>
  );

  const renderStep1 = () => (
    <Animatable.View animation="fadeInRight" duration={400}>
      <Text style={styles.stepTitle}>Informations personnelles</Text>
      <Text style={styles.stepSubtitle}>Dites-nous qui vous êtes</Text>

      {/* Sélection du genre */}
      <View style={styles.genderContainer}>
        <TouchableOpacity
          style={[
            styles.genderButton,
            sexe === 'Frère' && styles.genderButtonActive
          ]}
          onPress={() => handleSexeSelection('Frère')}
          activeOpacity={0.8}
        >
          <Text style={styles.genderIcon}>👨</Text>
          <Text style={[
            styles.genderText,
            sexe === 'Frère' && styles.genderTextActive
          ]}>Homme</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.genderButton,
            sexe === 'Soeur' && styles.genderButtonActive
          ]}
          onPress={() => handleSexeSelection('Soeur')}
          activeOpacity={0.8}
        >
          <Text style={styles.genderIcon}>👩</Text>
          <Text style={[
            styles.genderText,
            sexe === 'Soeur' && styles.genderTextActive
          ]}>Femme</Text>
        </TouchableOpacity>
      </View>

      {/* Champs d'identité */}
      <View style={styles.inputWrapper}>
        <Text style={styles.inputLabel}>Nom d'utilisateur</Text>
        <View style={styles.inputField}>
          <TextInput
            style={styles.input}
            placeholder="Choisissez un pseudo"
            placeholderTextColor="#9ca3af"
            value={pseudo}
            onChangeText={(text) => { setPseudo(text); setError(''); }}
          />
        </View>
      </View>

      <View style={styles.rowInputs}>
        <View style={[styles.inputWrapper, { flex: 1, marginRight: 8 }]}>
          <Text style={styles.inputLabel}>Prénom</Text>
          <View style={styles.inputField}>
            <TextInput
              style={styles.input}
              placeholder="Prénom"
              placeholderTextColor="#9ca3af"
              value={prenom}
              onChangeText={(text) => { setPrenom(text); setError(''); }}
            />
          </View>
        </View>
        <View style={[styles.inputWrapper, { flex: 1, marginLeft: 8 }]}>
          <Text style={styles.inputLabel}>Nom</Text>
          <View style={styles.inputField}>
            <TextInput
              style={styles.input}
              placeholder="Nom"
              placeholderTextColor="#9ca3af"
              value={nom}
              onChangeText={(text) => { setNom(text); setError(''); }}
            />
          </View>
        </View>
      </View>

      {/* Date de naissance */}
      <View style={styles.inputWrapper}>
        <Text style={styles.inputLabel}>Date de naissance</Text>
        {!showPicker && (
          <Pressable onPress={toggleDatepicker}>
            <View style={styles.inputField}>
              <TextInput
                style={styles.input}
                placeholder="Sélectionnez votre date"
                placeholderTextColor="#9ca3af"
                value={visibleDateNaiss}
                editable={false}
                onPressIn={toggleDatepicker}
              />
            </View>
          </Pressable>
        )}
        {showPicker && (
          <View style={styles.datePickerContainer}>
            <DateTimePicker
              mode="date"
              display='spinner'
              dateFormat='DD-MM-YYYY'
              value={date}
              onChange={onChange}
              style={styles.datePicker}
            />
            {Platform.OS === "ios" && (
              <View style={styles.datePickerButtons}>
                <TouchableOpacity 
                  style={styles.datePickerCancelButton}
                  onPress={toggleDatepicker}
                >
                  <Text style={styles.datePickerCancelText}>Annuler</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.datePickerConfirmButton}
                  onPress={confirmIOSDate}
                >
                  <Text style={styles.datePickerConfirmText}>Confirmer</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </View>
    </Animatable.View>
  );

  const renderStep2 = () => (
    <Animatable.View animation="fadeInRight" duration={400}>
      <Text style={styles.stepTitle}>Localisation & Église</Text>
      <Text style={styles.stepSubtitle}>Où vous trouver</Text>

      {/* Code postal et ville */}
      <View style={styles.inputWrapper}>
        <Text style={styles.inputLabel}>Code postal</Text>
        <View style={styles.inputField}>
          <TextInput
            style={styles.input}
            placeholder="Ex: 75001"
            placeholderTextColor="#9ca3af"
            value={codePostal}
            onChangeText={handleCodePostalChange}
            keyboardType="numeric"
            maxLength={5}
          />
        </View>
      </View>

      <View style={styles.inputWrapper}>
        <Text style={styles.inputLabel}>Ville</Text>
        <View style={styles.pickerField}>
          <Picker
            style={styles.picker}
            itemStyle={styles.pickerItem}
            selectedValue={selectedVille}
            onValueChange={(itemValue) => { setSelectedVille(itemValue); setError(''); }}
          >
            <Picker.Item label="Sélectionnez votre ville" value="" />
            {villes.map((ville) => (
              <Picker.Item
                key={ville.code}
                label={ville.nom}
                value={ville.nom}
              />
            ))}
          </Picker>
        </View>
      </View>

      <View style={styles.inputWrapper}>
        <Text style={styles.inputLabel}>Assemblée</Text>
        <View style={styles.pickerField}>
          <Picker
            style={styles.picker}
            itemStyle={styles.pickerItem}
            selectedValue={assemblee}
            onValueChange={(itemValue) => { setAssemblee(itemValue); setError(''); }}
          >
            <Picker.Item label="Sélectionnez votre assemblée" value="" />
            {eglises.map((eglise) => (
              <Picker.Item
                key={eglise.IdEglise}
                label={eglise.NomEglise}
                value={eglise.IdEglise}
              />
            ))}
            <Picker.Item label="Non répertorié" value={99} />
          </Picker>
        </View>
      </View>

      <View style={styles.inputWrapper}>
        <Text style={styles.inputLabel}>Numéro de téléphone</Text>
        <View style={styles.inputField}>
          <TextInput
            style={styles.input}
            placeholder="06 XX XX XX XX"
            placeholderTextColor="#9ca3af"
            value={numero}
            onChangeText={(text) => { setNumero(text); setError(''); }}
            keyboardType="phone-pad"
            maxLength={10}
          />
        </View>
      </View>
    </Animatable.View>
  );

  const renderStep3 = () => (
    <Animatable.View animation="fadeInRight" duration={400}>
      <Text style={styles.stepTitle}>Sécurité du compte</Text>
      <Text style={styles.stepSubtitle}>Protégez votre accès</Text>

      <View style={styles.inputWrapper}>
        <Text style={styles.inputLabel}>Email</Text>
        <View style={styles.inputField}>
          <TextInput
            style={styles.input}
            placeholder="votre@email.com"
            placeholderTextColor="#9ca3af"
            value={email}
            onChangeText={(text) => { setEmail(text); setError(''); }}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>
      </View>

      <View style={styles.inputWrapper}>
        <Text style={styles.inputLabel}>Confirmez l'email</Text>
        <View style={styles.inputField}>
          <TextInput
            style={styles.input}
            placeholder="Retapez votre email"
            placeholderTextColor="#9ca3af"
            value={cemail}
            onChangeText={(text) => { setCemail(text); setError(''); }}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>
      </View>

      <View style={styles.inputWrapper}>
        <Text style={styles.inputLabel}>Mot de passe</Text>
        <View style={styles.inputField}>
          <TextInput
            style={styles.input}
            placeholder="Min. 8 caractères"
            placeholderTextColor="#9ca3af"
            value={mdp}
            onChangeText={(text) => { setMdp(text); setError(''); }}
            secureTextEntry
          />
        </View>
        <Text style={styles.inputHint}>
          Doit contenir une majuscule, une minuscule et un chiffre
        </Text>
      </View>

      <View style={styles.inputWrapper}>
        <Text style={styles.inputLabel}>Confirmez le mot de passe</Text>
        <View style={styles.inputField}>
          <TextInput
            style={styles.input}
            placeholder="Retapez votre mot de passe"
            placeholderTextColor="#9ca3af"
            value={cmdp}
            onChangeText={(text) => { setCmdp(text); setError(''); }}
            secureTextEntry
          />
        </View>
      </View>
    </Animatable.View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Cercles décoratifs */}
      <View style={styles.decorativeCircle1} />
      <View style={styles.decorativeCircle2} />
      <View style={styles.decorativeCircle3} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <Animatable.View animation="fadeInDown" duration={800} style={styles.header}>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.backButtonText}>← Retour</Text>
            </TouchableOpacity>
            <Text style={styles.title}>Créer un compte</Text>
            <Text style={styles.subtitle}>Restez connectés à l’Église Pentecôte France</Text>
          </Animatable.View>

          {/* Step Indicator */}
          <Animatable.View animation="fadeIn" duration={800} delay={200}>
            {renderStepIndicator()}
          </Animatable.View>

          {/* Card */}
          <Animatable.View 
            animation="fadeInUp" 
            duration={800} 
            delay={300}
            style={styles.card}
          >
            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}
            {currentStep === 3 && renderStep3()}

            {/* Error Message */}
            {error ? (
              <Animatable.View animation="shake" duration={500}>
                <Text style={styles.error}>{error}</Text>
              </Animatable.View>
            ) : null}

            {/* Navigation Buttons */}
            <View style={styles.navigationButtons}>
              {currentStep > 1 && (
                <TouchableOpacity
                  style={styles.prevButton}
                  onPress={prevStep}
                  activeOpacity={0.8}
                >
                  <Text style={styles.prevButtonText}>Précédent</Text>
                </TouchableOpacity>
              )}
              
              {currentStep < 3 ? (
                <TouchableOpacity
                  style={[styles.nextButton, currentStep === 1 && { flex: 1 }]}
                  onPress={nextStep}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={['#5a9ff2', '#4376ab', '#3a80d2']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.gradientButton}
                  >
                    <Text style={styles.nextButtonText}>Suivant</Text>
                  </LinearGradient>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={styles.submitButton}
                  onPress={handleSignUp}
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
                      <Text style={styles.submitButtonText}>S'inscrire</Text>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              )}
            </View>
          </Animatable.View>

          {/* Footer */}
          <Animatable.View animation="fadeIn" duration={800} delay={600} style={styles.footer}>
            <Text style={styles.footerText}>
              Déjà un compte ?{' '}
              <Text 
                style={styles.footerLink}
                onPress={() => navigation.navigate('Login')}
              >
                Se connecter
              </Text>
            </Text>
          </Animatable.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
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
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 10 : 10,
    paddingBottom: 40,
  },

  // Cercles décoratifs
  decorativeCircle1: {
    position: 'absolute',
    top: -80,
    right: -80,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(74, 144, 226, 0.08)',
  },
  decorativeCircle2: {
    position: 'absolute',
    top: 200,
    left: -60,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(74, 144, 226, 0.05)',
  },
  decorativeCircle3: {
    position: 'absolute',
    bottom: 100,
    right: -40,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(74, 144, 226, 0.06)',
  },

  // Header
  header: {
    marginBottom: 24,
  },
  backButton: {
    marginBottom: 16,
  },
  backButtonText: {
    fontSize: 15,
    color: '#4376ab',
    fontWeight: '500',
  },
  title: {
    fontSize: 28,
    color: '#1a1a2e',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
  },

  // Step Indicator
  stepIndicatorContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  stepWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepDotActive: {
    backgroundColor: '#4376ab',
  },
  stepDotCurrent: {
    backgroundColor: '#4376ab',
    shadowColor: '#4376ab',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  stepNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#9ca3af',
  },
  stepNumberActive: {
    color: '#fff',
  },
  stepLine: {
    width: 40,
    height: 3,
    backgroundColor: '#e5e7eb',
    marginHorizontal: 8,
  },
  stepLineActive: {
    backgroundColor: '#4376ab',
  },

  // Card
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#4376ab',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 30,
    elevation: 8,
    marginBottom: 24,
  },

  // Step titles
  stepTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a2e',
    marginBottom: 4,
  },
  stepSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 24,
  },

  // Gender selection
  genderContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 24,
  },
  genderButton: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  genderButtonActive: {
    backgroundColor: '#eef6ff',
    borderColor: '#4376ab',
  },
  genderIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  genderText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  genderTextActive: {
    color: '#4376ab',
  },

  // Inputs
  inputWrapper: {
    marginBottom: 16,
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
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
  },
  input: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#1a1a2e',
  },
  inputHint: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 6,
    marginLeft: 4,
  },
  rowInputs: {
    flexDirection: 'row',
  },

  // Picker
  pickerField: {
    backgroundColor: '#f8fafc',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
    overflow: 'hidden',
  },
  picker: {
    marginHorizontal: -8,
  },
  pickerItem: {
    fontSize: 15,
  },

  // Date Picker
  datePickerContainer: {
    backgroundColor: '#f8fafc',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
    overflow: 'hidden',
  },
  datePicker: {
    height: 150,
  },
  datePickerButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  datePickerCancelButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  datePickerCancelText: {
    color: '#6b7280',
    fontWeight: '500',
  },
  datePickerConfirmButton: {
    backgroundColor: '#4376ab',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  datePickerConfirmText: {
    color: '#fff',
    fontWeight: '600',
  },

  // Error
  error: {
    color: '#ef4444',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 16,
    backgroundColor: '#fef2f2',
    padding: 12,
    borderRadius: 12,
  },

  // Navigation Buttons
  navigationButtons: {
    flexDirection: 'row',
    marginTop: 24,
    gap: 12,
  },
  prevButton: {
    flex: 1,
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#4376ab',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  prevButtonText: {
    color: '#4376ab',
    fontWeight: '600',
    fontSize: 15,
  },
  nextButton: {
    flex: 1,
    borderRadius: 14,
    overflow: 'hidden',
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
  nextButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  submitButton: {
    flex: 1,
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#4376ab',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  submitButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },

  // Footer
  footer: {
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#6b7280',
  },
  footerLink: {
    color: '#4376ab',
    fontWeight: '600',
  },
});

export default SignupScreen;
