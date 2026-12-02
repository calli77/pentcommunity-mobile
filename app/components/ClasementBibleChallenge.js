import { API_URL } from '../config/api';
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, Image, TouchableOpacity } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { useFocusEffect } from '@react-navigation/native';

const RankingScreen = ({ navigation,edition }) => {
  const [rankingData, setRankingData] = useState([]);

  const fetchData = async () => {
    try {
      let requete = ""
      if(edition == 1){
        requete = `${API_URL}/Api/classementBibleChallenge1.php`
      }else{
        requete = `${API_URL}/Api/classementBibleChallenge.php` 
      }
      const response = await fetch(requete);
      const data = await response.json();
      setRankingData(data);
    } catch (error) {
      console.error('Erreur lors de la récupération des données de classement:', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [])
  );

  const renderRankingItem = ({ item, index }) => {
    const handleMembrePress = () => {
      navigation.navigate('ModalStack', { screen: 'Membre', params: { idMembre: item.IdMembre } });
    };

    return (
      <TouchableOpacity onPress={handleMembrePress} activeOpacity={1}>
        <Animatable.View
          animation="fadeInUp"
          delay={index * 100}
          style={item.Position == 1 ? [styles.itemContainer, { backgroundColor: "gold" }] : styles.itemContainer}
        >
          <Image
            source={
              item.PP
                ? { uri: `${API_URL}/PhotoProfil/${item.PP}` }
                : { uri: `${API_URL}/PhotoProfil/user.png` }
            }
            style={styles.profilePic}
          />
          <Text style={styles.rankText}>{item.Position}.</Text>
          <View style={styles.nameScoreContainer}>
            <Text style={styles.nameText}>{item.Pseudo}</Text>
            <Text style={styles.scoreText}>{item.Score}</Text>
          </View>
        </Animatable.View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Classement individuel</Text>
      <FlatList
        style={styles.flatList}
        data={rankingData}
        renderItem={renderRankingItem}
        keyExtractor={(item) => item.IdMembre.toString()}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f2f2',
    paddingHorizontal: 10,
    paddingTop: 8,
    width: "100%"
  },
  flatList: {
    width: '100%',
  },
  title: {
    fontSize: 26,
    fontFamily : "MadimiOne",
    color: '#333',
    textAlign: 'center',
    marginBottom : 15
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    marginVertical: 8,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 5,
    width: '100%',
  },
  profilePic: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 15,
  },
  rankText: {
    fontSize: 18,
    fontFamily : "MadimiOne",
    color: '#555',
    marginRight: 10,
  },
  nameScoreContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  nameText: {
    fontSize: 18,
    color: '#333',
    fontFamily : "MadimiOne",
  },
  scoreText: {
    fontSize: 18,
    color: '#888',
    fontFamily : "MadimiOne",
  },
});

export default RankingScreen;
