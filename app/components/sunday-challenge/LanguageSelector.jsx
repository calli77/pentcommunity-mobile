import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from './config';

const LanguageSelector = ({ selectedLang, onSelect, t }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t.chooseLanguage}</Text>
      <View style={styles.options}>
        {/* Option Français */}
        <TouchableOpacity
          style={[
            styles.option,
            selectedLang === 'fr' && styles.optionActive
          ]}
          onPress={() => onSelect('fr')}
          activeOpacity={0.8}
        >
          <Text style={styles.flag}>🇫🇷</Text>
          <Text style={[
            styles.text,
            selectedLang === 'fr' && styles.textActive
          ]}>
            Français
          </Text>
          {selectedLang === 'fr' && (
            <View style={styles.check}>
              <Ionicons name="checkmark" size={14} color={COLORS.white} />
            </View>
          )}
        </TouchableOpacity>

        {/* Option English */}
        <TouchableOpacity
          style={[
            styles.option,
            selectedLang === 'en' && styles.optionActive
          ]}
          onPress={() => onSelect('en')}
          activeOpacity={0.8}
        >
          <Text style={styles.flag}>🇬🇧</Text>
          <Text style={[
            styles.text,
            selectedLang === 'en' && styles.textActive
          ]}>
            English
          </Text>
          {selectedLang === 'en' && (
            <View style={styles.check}>
              <Ionicons name="checkmark" size={14} color={COLORS.white} />
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.grayMedium,
  },
  title: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginBottom: 10,
  },
  options: {
    flexDirection: 'row',
    gap: 12,
  },
  option: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.grayLight,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.grayMedium,
  },
  optionActive: {
    borderColor: COLORS.primary,
    backgroundColor: '#e8f0f7',
  },
  flag: {
    fontSize: 20,
    marginRight: 10,
  },
  text: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textDark,
    flex: 1,
  },
  textActive: {
    color: COLORS.primary,
  },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default LanguageSelector;
