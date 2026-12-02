import { API_URL } from '../config/api';
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, Image, TouchableOpacity } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { useFocusEffect } from '@react-navigation/native';

const RankingAssembly = ({ navigation,edition }) => {
  const [rankingData, setRankingData] = useState([]);

  const fetchData = async () => {
    try {
      const response = await fetch(`${API_URL}/Api/classementAssemblee.php`);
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

    return (
      <TouchableOpacity activeOpacity={1}>
        <Animatable.View
          animation="fadeInUp"
          delay={index * 100}
          style={item.Position == 1 ? [styles.itemContainer, { backgroundColor: "gold" }] : styles.itemContainer}
        >
          <Image
            source={item.logo ? { uri: item.logo } : require("../../assets/culte.png")}
            style={styles.profilePic}
          />
          <Text style={styles.rankText}>{item.Position}.</Text>
          <View style={styles.nameScoreContainer}>
            <Text style={styles.nameText}>{item.NomEglise}</Text>
            <Text style={styles.scoreText}>{item.TotalScore}</Text>
          </View>
        </Animatable.View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Classement des assemblées</Text>
      <FlatList
        style={styles.flatList}
        data={rankingData}
        renderItem={renderRankingItem}
        keyExtractor={(item) => item.IdEglise.toString()}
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

export default RankingAssembly;
