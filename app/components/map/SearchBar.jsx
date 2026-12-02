import React from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from './config';

const SearchBar = ({
  searchInputRef,
  searchAddress,
  onSearchChange,
  onClear,
  addressSuggestions,
  onSelectSuggestion,
  hasActiveFilters,
  filtersCount,
  onOpenFilters,
}) => {
  return (
    <>
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color={COLORS.gray[600]} style={styles.searchIcon} />
          <TextInput
            ref={searchInputRef}
            style={styles.searchInput}
            placeholder="Trouve une assemblée près de..."
            value={searchAddress}
            onChangeText={onSearchChange}
            placeholderTextColor={COLORS.gray[600]}
          />
          {searchAddress.length > 0 && (
            <TouchableOpacity onPress={onClear} style={styles.clearButton}>
              <Ionicons name="close-circle" size={20} color={COLORS.gray[600]} />
            </TouchableOpacity>
          )}
        </View>
        
        {/* Bouton filtre */}
        <TouchableOpacity 
          style={[
            styles.filterButton,
            hasActiveFilters && styles.filterButtonActive
          ]}
          onPress={onOpenFilters}
        >
          <Ionicons 
            name="options" 
            size={22} 
            color={hasActiveFilters ? COLORS.white : COLORS.primary} 
          />
          {hasActiveFilters && (
            <View style={styles.filterActiveBadge}>
              <Text style={styles.filterActiveBadgeText}>{filtersCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Suggestions d'adresses */}
      {addressSuggestions.length > 0 && (
        <View style={styles.suggestionsContainer}>
          {addressSuggestions.map((suggestion, index) => (
            <TouchableOpacity
              key={index}
              style={styles.suggestionItem}
              onPress={() => onSelectSuggestion(suggestion)}
            >
              <Ionicons name="location-outline" size={18} color={COLORS.primary} />
              <Text style={styles.suggestionText} numberOfLines={2}>
                {suggestion.display_name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  searchContainer: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 100 : 90,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingHorizontal: 14,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    height: 52,
    fontSize: 15,
    color: COLORS.gray[800],
  },
  clearButton: {
    padding: 4,
  },
  filterButton: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
  },
  filterActiveBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterActiveBadgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: 'bold',
  },
  suggestionsContainer: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 155 : 145,
    left: 16,
    right: 16,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
    zIndex: 1000,
    overflow: 'hidden',
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray[300],
  },
  suggestionText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.gray[800],
    marginLeft: 10,
  },
});

export default SearchBar;
