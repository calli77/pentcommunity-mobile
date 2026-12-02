import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from './config';

const TabBar = ({ activeTab, onTabPress, t }) => {
  return (
    <View style={styles.container}>
      {/* Onglet Individuel */}
      <TouchableOpacity
        style={[styles.tab, activeTab === 'individual' && styles.tabActive]}
        onPress={() => onTabPress('individual')}
        activeOpacity={0.8}
      >
        <Ionicons 
          name="person" 
          size={18} 
          color={activeTab === 'individual' ? COLORS.white : COLORS.whiteLighter} 
        />
        <Text style={[styles.tabText, activeTab === 'individual' && styles.tabTextActive]}>
          {t.individual}
        </Text>
      </TouchableOpacity>
      
      {/* Onglet Assemblées */}
      <TouchableOpacity
        style={[styles.tab, activeTab === 'assembly' && styles.tabActive]}
        onPress={() => onTabPress('assembly')}
        activeOpacity={0.8}
      >
        <Ionicons 
          name="people" 
          size={18} 
          color={activeTab === 'assembly' ? COLORS.white : COLORS.whiteLighter} 
        />
        <Text style={[styles.tabText, activeTab === 'assembly' && styles.tabTextActive]}>
          {t.assemblies}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: COLORS.cardBg,
    borderRadius: 16,
    padding: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
  },
  tabActive: {
    backgroundColor: 'rgba(248,87,166,0.3)',
  },
  tabText: {
    color: COLORS.whiteLighter,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  tabTextActive: {
    color: COLORS.white,
  },
});

export default TabBar;
