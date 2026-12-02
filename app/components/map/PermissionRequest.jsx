import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS } from './config';

const PermissionRequest = ({ onAllow, onDismiss }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        Autorise l'accès à ta position pour voir les assemblées près de toi et calculer des itinéraires
      </Text>
      <View style={styles.buttons}>
        <TouchableOpacity
          style={[styles.button, styles.buttonCancel]}
          onPress={onDismiss}
        >
          <Text style={styles.buttonTextCancel}>Plus tard</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.buttonAllow]}
          onPress={onAllow}
        >
          <Text style={styles.buttonTextAllow}>Autoriser</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 18,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  text: {
    fontSize: 14,
    color: COLORS.gray[800],
    marginBottom: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 6,
  },
  buttonCancel: {
    backgroundColor: COLORS.gray[300],
  },
  buttonAllow: {
    backgroundColor: COLORS.primary,
  },
  buttonTextCancel: {
    color: COLORS.gray[700],
    fontWeight: '600',
  },
  buttonTextAllow: {
    color: COLORS.white,
    fontWeight: '600',
  },
});

export default PermissionRequest;
