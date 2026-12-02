import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from './config';

const LanguageSelector = ({ selectedLang, onSelect, t }) => {
  return (
    <Animatable.View animation="fadeInUp" delay={700} style={styles.container}>
      <Text style={styles.title}>{t.chooseLanguage}</Text>
      
      <View style={styles.buttons}>
        {/* Français */}
        <TouchableOpacity
          style={[
            styles.button,
            selectedLang === 'fr' && styles.buttonActive,
          ]}
          onPress={() => onSelect('fr')}
          activeOpacity={0.8}
        >
          <Text style={styles.flag}>🇫🇷</Text>
          <Text style={[
            styles.text,
            selectedLang === 'fr' && styles.textActive,
          ]}>
            {t.french}
          </Text>
          {selectedLang === 'fr' && (
            <View style={styles.checkBadge}>
              <Ionicons name="checkmark" size={14} color={COLORS.white} />
            </View>
          )}
        </TouchableOpacity>

        {/* English */}
        <TouchableOpacity
          style={[
            styles.button,
            selectedLang === 'en' && styles.buttonActive,
          ]}
          onPress={() => onSelect('en')}
          activeOpacity={0.8}
        >
          <Text style={styles.flag}>🇬🇧</Text>
          <Text style={[
            styles.text,
            selectedLang === 'en' && styles.textActive,
          ]}>
            {t.english}
          </Text>
          {selectedLang === 'en' && (
            <View style={styles.checkBadge}>
              <Ionicons name="checkmark" size={14} color={COLORS.white} />
            </View>
          )}
        </TouchableOpacity>
      </View>
    </Animatable.View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
    paddingHorizontal: 24,
  },
  title: {
    color: COLORS.whiteMuted,
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 12,
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 12,
    backgroundColor: COLORS.cardBg,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'transparent',
    minWidth: 130,
  },
  buttonActive: {
    backgroundColor: 'rgba(248,87,166,0.15)',
    borderColor: COLORS.pink,
  },
  flag: {
    fontSize: 22,
    marginRight: 10,
  },
  text: {
    color: COLORS.whiteLight,
    fontSize: 15,
    fontWeight: '500',
    flex: 1,
  },
  textActive: {
    color: COLORS.white,
  },
  checkBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.pink,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default LanguageSelector;
