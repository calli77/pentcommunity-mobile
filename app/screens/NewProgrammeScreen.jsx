import { API_URL } from '../config/api';
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Animated,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import axios from 'axios';
import moment from 'moment';
import 'moment/locale/fr';

import NotificationService from '../services/NotificationService';
import Header from '../components/programme/Header';
import Stepper from '../components/programme/Stepper';
import InfoStep from '../components/programme/InfoStep';
import IntervenantsStep from '../components/programme/IntervenantsStep';
import AnnoncesStep from '../components/programme/AnnoncesStep';
import Footer from '../components/programme/Footer';
import MemberPickerModal from '../components/programme/MemberPickerModal';
import TypePickerModal from '../components/programme/TypePickerModal';
import TimePickerModal from '../components/programme/TimePickerModal';
import { SECTIONS_CONFIG, fieldLabels } from '../components/programme/config';

moment.locale('fr');

const NewProgrammeScreen = ({ route, navigation }) => {
  // États
  const [membres, setMembres] = useState([]);
  const [typeList, setList] = useState([]);
  const [dateProgramme, setDateProgramme] = useState(new Date());
  const [visibleDateProgramme, setVisibleDateProgramme] = useState('');
  const [heureDebut, setHeureDebut] = useState('');
  const [heureFin, setHeureFin] = useState('');
  const [lienConnexion, setLienConnexion] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [typeProgramme, setTypeProgramme] = useState('1');
  const [ministere, setMinistere] = useState('assemblee');
  const [currentStep, setCurrentStep] = useState(0);
  const [showTypePicker, setShowTypePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(null);
  const [showMemberPicker, setShowMemberPicker] = useState(null);
  const [searchMember, setSearchMember] = useState('');
  const scrollViewRef = useRef(null);
  const progressAnim = useRef(new Animated.Value(0)).current;

  const [showAdvancedFields, setShowAdvancedFields] = useState({
    conducteur: true,
    dirigeant_louange: true,
    ouverture: true,
    priere_intense1: true,
    priere_intense2: true,
    priere_intense3: true,
    etude: true,
    adoration: true,
    predication: true,
    predication2: true,
    predication3: true,
    intercession: true,
    session2: true,
    session3: true,
    offrande: true,
    priere_offrande: true,
    sainte_cene: false,
    cloture: true,
  });

  const [fields, setFields] = useState({
    conducteur: '',
    dirigeant_louange: '',
    ouverture: '',
    priere_intense1: '',
    priere_intense2: '',
    priere_intense3: '',
    etude: '',
    adoration: '',
    predication: '',
    predication2: '',
    predication3: '',
    intercession: '',
    session2: '',
    session3: '',
    offrande: '',
    priere_offrande: '',
    sainte_cene: '',
    cloture: '',
    annonce: '',
  });

  const steps = [
    { key: 'info', title: 'Informations', icon: 'information-circle' },
    { key: 'intervenants', title: 'Intervenants', icon: 'people' },
    { key: 'annonces', title: 'Annonces', icon: 'megaphone' },
  ];

  // Animation de progression
  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: (currentStep + 1) / steps.length,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [currentStep]);

  // Récupérer les membres
  useEffect(() => {
    axios
      .get(`${API_URL}/Api/membreEglise.php?idEglise=` + route.params.eglise.IdEglise)
      .then((response) => setMembres(response.data))
      .catch((error) => console.error('Erreur:', error));
  }, []);

  // Récupérer les types
  useEffect(() => {
    axios
      .get(`${API_URL}/Api/typeProgramme.php`)
      .then((response) => setList(response.data))
      .catch((error) => console.error('Erreur:', error));
  }, []);

  // Fonction pour gérer l'enregistrement
  const handleNewProgramme = async () => {
    setLoading(true);
    try {
      if (!visibleDateProgramme || !heureDebut || !heureFin) {
        alert("Veuillez renseigner la date, l'heure de début et l'heure de fin.");
        setLoading(false);
        return;
      }

      const payload = {
        dateProgramme: dateProgramme.toISOString().split('T')[0],
        heureDebut,
        heureFin,
        lienConnexion: lienConnexion,
        annonce: fields.annonce,
        idEglise: route.params.eglise.IdEglise,
        nomEglise: route.params.eglise.NomEglise,
        idMembre: route.params.idMembre,
        typeProgramme: typeProgramme,
        ministere: ministere,
        dirigeant_louange: fields.dirigeant_louange,
        priere_intense1: fields.priere_intense1,
        priere_intense2: fields.priere_intense2,
        priere_intense3: fields.priere_intense3,
        priere_offrande: fields.priere_offrande,
      };

      Object.keys(showAdvancedFields).forEach((key) => {
        if (showAdvancedFields[key] && fields[key]) {
          payload[key] = fields[key];
        }
      });
      
      const response = await axios.post(`${API_URL}/Api/ajoutProgramme.php`, payload);
      
      if (response.data.success) {
        await NotificationService.scheduleLocalNotification(
          '🎉 Programme créé !',
          `Le programme du ${visibleDateProgramme} pour ${route.params.eglise.NomEglise} a été publié avec succès.`,
          { 
            screen: 'HomeScreen', 
            section: 'events',
            type: 'programme_created',
            idEglise: route.params.eglise.IdEglise,
            date: visibleDateProgramme
          },
          2
        );
        
        try {
          await NotificationService.sendPushNotification(
            '📅 Nouveau programme',
            `Programme du ${visibleDateProgramme} créé pour ${route.params.eglise.NomEglise}`,
            {
              screen: 'HomeScreen',
              section: 'events',
              channel: 'events'
            },
            route.params.eglise.IdEglise
          );
        } catch (pushError) {
          console.warn('Erreur notification push:', pushError);
        }
        
        setLoading(false);
        navigation.navigate('ModalStack', { 
          screen: 'Eglise', 
          params: { eglise: route.params.eglise } 
        });
      } else {
        throw new Error(response.data.message || 'Erreur lors de la création');
      }
      
    } catch (error) {
      setLoading(false);
      console.error('Erreur création programme:', error);
      
      await NotificationService.scheduleLocalNotification(
        '❌ Erreur',
        'Une erreur s\'est produite lors de la création du programme.',
        { type: 'error' },
        1
      );
      
      alert("Une erreur s'est produite lors de la création du programme.");
    }
  };

  const handleTypeChange = (type) => {
    setTypeProgramme(type);
    setShowTypePicker(false);
    const isSainteCene = parseInt(type) === 3;
    
    setShowAdvancedFields(prev => ({
      ...prev,
      sainte_cene: isSainteCene,
    }));
    
    if (!isSainteCene) {
      setFields(prev => ({ ...prev, sainte_cene: '' }));
    }
  };

  const countFilledFields = () => {
    let total = 0;
    let filled = 0;
    Object.keys(showAdvancedFields).forEach(key => {
      if (showAdvancedFields[key]) {
        total++;
        if (fields[key]) filled++;
      }
    });
    return { total, filled };
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f2f2f2" />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={styles.keyboardContainer}
      >
        <Header 
          navigation={navigation}
          egliseName={route.params.eglise.NomEglise}
        />

        <Stepper 
          steps={steps}
          currentStep={currentStep}
          progressAnim={progressAnim}
          onStepPress={setCurrentStep}
        />

        <ScrollView 
          ref={scrollViewRef}
          style={styles.content}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainer}
        >
          {currentStep === 0 && (
            <InfoStep
              ministere={ministere}
              setMinistere={setMinistere}
              typeProgramme={typeProgramme}
              setShowTypePicker={setShowTypePicker}
              typeList={typeList}
              visibleDateProgramme={visibleDateProgramme}
              setShowDatePicker={setShowDatePicker}
              heureDebut={heureDebut}
              heureFin={heureFin}
              setShowTimePicker={setShowTimePicker}
              lienConnexion={lienConnexion}
              setLienConnexion={setLienConnexion}
            />
          )}
          
          {currentStep === 1 && (
            <IntervenantsStep
              typeProgramme={typeProgramme}
              showAdvancedFields={showAdvancedFields}
              fields={fields}
              membres={membres}
              setShowMemberPicker={setShowMemberPicker}
              countFilledFields={countFilledFields}
            />
          )}
          
          {currentStep === 2 && (
            <AnnoncesStep
              fields={fields}
              setFields={setFields}
              ministere={ministere}
              visibleDateProgramme={visibleDateProgramme}
              heureDebut={heureDebut}
              heureFin={heureFin}
              countFilledFields={countFilledFields}
              lienConnexion={lienConnexion}
            />
          )}
        </ScrollView>

        <Footer
          currentStep={currentStep}
          steps={steps}
          loading={loading}
          onPrevious={() => setCurrentStep(prev => prev - 1)}
          onNext={() => {
            if (currentStep < steps.length - 1) {
              setCurrentStep(prev => prev + 1);
              scrollViewRef.current?.scrollTo({ y: 0, animated: true });
            } else {
              handleNewProgramme();
            }
          }}
        />
      </KeyboardAvoidingView>

      {showDatePicker && (
        <DateTimePicker
          value={dateProgramme}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) {
              setDateProgramme(selectedDate);
              setVisibleDateProgramme(moment(selectedDate).format('dddd D MMMM YYYY'));
            }
          }}
        />
      )}

      <MemberPickerModal
        visible={showMemberPicker !== null}
        fieldKey={showMemberPicker}
        membres={membres}
        fields={fields}
        setFields={setFields}
        searchMember={searchMember}
        setSearchMember={setSearchMember}
        onClose={() => setShowMemberPicker(null)}
        typeProgramme={typeProgramme}
      />

      <TypePickerModal
        visible={showTypePicker}
        typeList={typeList}
        typeProgramme={typeProgramme}
        onTypeChange={handleTypeChange}
        onClose={() => setShowTypePicker(false)}
      />

      <TimePickerModal
        visible={showTimePicker !== null}
        timeType={showTimePicker}
        heureDebut={heureDebut}
        heureFin={heureFin}
        setHeureDebut={setHeureDebut}
        setHeureFin={setHeureFin}
        onClose={() => setShowTimePicker(null)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f2f2',
    marginTop: StatusBar.currentHeight || 0,
  },
  keyboardContainer: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 100,
  },
});

export default NewProgrammeScreen;