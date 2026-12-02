import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { COLORS } from './config';

const LanguageToggle = ({ selectedLang, onSelect }) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.option, selectedLang === 'fr' && styles.optionActive]}
        onPress={() => onSelect('fr')}
        activeOpacity={0.8}
      >
        <Text style={styles.flag}>🇫🇷</Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.option, selectedLang === 'en' && styles.optionActive]}
        onPress={() => onSelect('en')}
        activeOpacity={0.8}
      >
        <Text style={styles.flag}>🇬🇧</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: COLORS.buttonBg,
    borderRadius: 20,
    padding: 4,
  },
  option: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  optionActive: {
    backgroundColor: 'rgba(248,87,166,0.4)',
  },
  flag: {
    fontSize: 18,
  },
});

export default LanguageToggle;
