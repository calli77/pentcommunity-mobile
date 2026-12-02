import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Image, StyleSheet } from 'react-native';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { COLORS } from './config';

const AssemblyFilter = ({ assemblies, selectedAssembly, onSelect, t }) => {
  return (
    <View style={styles.container}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Option "Tous" */}
        <TouchableOpacity
          style={[
            styles.chip,
            !selectedAssembly && styles.chipActive
          ]}
          onPress={() => onSelect(null)}
          activeOpacity={0.8}
        >
          <Ionicons 
            name="apps" 
            size={16} 
            color={!selectedAssembly ? COLORS.white : COLORS.primary} 
          />
          <Text style={[
            styles.chipText,
            !selectedAssembly && styles.chipTextActive
          ]}>
            {t.all}
          </Text>
        </TouchableOpacity>

        {/* Options par assemblée */}
        {assemblies.map((assembly) => (
          <TouchableOpacity
            key={assembly.id}
            style={[
              styles.chip,
              selectedAssembly === assembly.id && styles.chipActive
            ]}
            onPress={() => onSelect(assembly.id)}
            activeOpacity={0.8}
          >
            {assembly.logo ? (
              <Image source={{ uri: assembly.logo }} style={styles.logo} />
            ) : (
              <FontAwesome5 
                name="church" 
                size={14} 
                color={selectedAssembly === assembly.id ? COLORS.white : COLORS.primary} 
              />
            )}
            <Text 
              style={[
                styles.chipText,
                selectedAssembly === assembly.id && styles.chipTextActive
              ]}
              numberOfLines={1}
            >
              {assembly.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.grayLight,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 25,
    gap: 8,
    borderWidth: 1.5,
    borderColor: COLORS.grayMedium,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textDark,
    maxWidth: 100,
  },
  chipTextActive: {
    color: COLORS.white,
  },
  logo: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
});

export default AssemblyFilter;
