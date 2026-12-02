import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Platform,
  StatusBar,
} from 'react-native';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { COLORS } from './config';
import LanguageToggle from './LanguageToggle';

const RankingHeader = ({ navigation, selectedLang, onLangChange, t }) => {
  return (
    <SafeAreaView>
      <View style={styles.header}>
        {/* Bouton retour */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        
        {/* Titre central */}
        <View style={styles.headerCenter}>
          <FontAwesome5 name="trophy" size={20} color={COLORS.gold} />
          <Text style={styles.headerTitle}>{t.ranking}</Text>
        </View>
        
        {/* Sélecteur de langue */}
        <LanguageToggle 
          selectedLang={selectedLang} 
          onSelect={onLangChange} 
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 10 : 10,
    paddingBottom: 12,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.buttonBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: '700',
    marginLeft: 10,
  },
});

export default RankingHeader;
