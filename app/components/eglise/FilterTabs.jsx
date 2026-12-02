import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FILTER_TABS } from './config';

const FilterTabs = ({ activeTab, setActiveTab }) => (
  <Animatable.View animation="fadeIn" delay={200} style={styles.filterContainer}>
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      {FILTER_TABS.map((tab) => (
        <TouchableOpacity
          key={tab.key}
          style={[styles.filterTab, activeTab === tab.key && styles.filterTabActive]}
          onPress={() => setActiveTab(tab.key)}
        >
          <Ionicons 
            name={tab.icon} 
            size={16} 
            color={activeTab === tab.key ? '#fff' : COLORS.textLight} 
          />
          <Text style={[styles.filterTabText, activeTab === tab.key && styles.filterTabTextActive]}>
            {tab.label}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  </Animatable.View>
);

const styles = StyleSheet.create({
  filterContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  filterTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    marginRight: 10,
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterTabActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textLight,
  },
  filterTabTextActive: {
    color: '#fff',
  },
});

export default FilterTabs;