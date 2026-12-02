import { API_URL } from '../config/api';
import React, { useState} from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, StatusBar,Linking} from 'react-native'; // AsyncStorage pour le stockage sécurisé
import Input from '../components/Input';
import axios from 'axios'; 
import { registerIndieID} from 'native-notify';
import AsyncStorage from '@react-native-async-storage/async-storage';

const VerificationScreen = ({ route,navigation }) => {
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async () => {
    try {
      const response = await axios.get(`${API_URL}/Api/connexion.php`, {
        params: {
          id: id,
          password: password
        }
      });
      if(response.data.Droit == 0){
        setError("Veuillez vérifier votre compte ou vos droits d'accès. Pour toute assistance, contactez pent-info@pentlaeder.com.");
      }else{
        navigation.navigate('Ajouter', { idEglise: route.params.idEglise, nomEglise : route.params.nomEglise, idMembre : response.data.IdMembre });
      }
    } catch (error) {
      if (error.response) {
        setError(error.response.data.message);
      } else {
        console.log(error);
        setError('Une erreur s\'est produite.');
      }
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="auto" />
      <Image source={require("../../assets/logo.png")} style={styles.logo} />
      <Text style={styles.title}>Verification du compte</Text>
      <Input
        placeholder="Nom d'utilisateur ou adresse mail"
        onChangeText={setId}
        value={id}
      />
      <Input
        placeholder="Mot de passe"
        onChangeText={setPassword}
        value={password}
        secureTextEntry={true}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
        <Text style={styles.buttonText}>Acceder a l'ajout</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor :"#f2f2f2",
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  logo: {
    width: 100,
    height: 100,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontFamily : "MadimiOne",
    marginBottom: 20,
  },
  loginButton: {
    backgroundColor: '#0d6efd',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    marginTop: 20,
  },
  logoutButton: {
    backgroundColor: '#dc3545',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    marginTop: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontFamily : "MadimiOne",
  },
  error: {
    color: 'red',
    marginBottom: 10,
  },
});

export default VerificationScreen;