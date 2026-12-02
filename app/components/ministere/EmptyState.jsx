import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import { Ionicons } from '@expo/vector-icons';

const EmptyState = ({ message = "Aucun leader trouvé" }) => (
  <Animatable.View animation="fadeIn" delay={300} style={styles.container}>
    <View style={styles.iconContainer}>
      <Ionicons name="people-outline" size={64} color="#ccc" />
    </View>
    <Text style={styles.message}>{message}</Text>
  </Animatable.View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  message: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
});

export default EmptyState;