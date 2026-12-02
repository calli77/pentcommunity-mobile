import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from './config';

const EmptyState = ({ selectedAssembly, onResetFilter, t }) => {
  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <MaterialCommunityIcons name="calendar-blank" size={60} color={COLORS.grayMedium} />
      </View>
      <Text style={styles.title}>
        {selectedAssembly ? t.noQuizForAssembly : t.noQuizAvailable}
      </Text>
      <Text style={styles.text}>
        {selectedAssembly ? t.tryOtherAssembly : t.quizAfterService}
      </Text>
      {selectedAssembly && (
        <TouchableOpacity style={styles.resetBtn} onPress={onResetFilter}>
          <Text style={styles.resetText}>{t.seeAllQuiz}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textDark,
    marginBottom: 8,
    textAlign: 'center',
  },
  text: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  resetBtn: {
    marginTop: 20,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: COLORS.primary,
    borderRadius: 25,
  },
  resetText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
  },
});

export default EmptyState;
