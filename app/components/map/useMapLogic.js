import { API_URL } from '../../config/api';
import { useState, useEffect, useRef, useCallback } from 'react';
import { Animated, PanResponder, Dimensions, Alert } from 'react-native';
import axios from 'axios';
import * as Location from 'expo-location';
import * as Clipboard from 'expo-clipboard';
import AsyncStorage from '@react-native-async-storage/async-storage';
import haversine from 'haversine';
import {
  INITIAL_REGION,
  PANEL_TOP,
  PANEL_MIDDLE,
  PANEL_BOTTOM,
  SCREEN_HEIGHT,
  DEFAULT_FILTERS,
  matchesFilters,
} from './config';

const { height } = Dimensions.get('window');

export const useMapLogic = () => {
  // États principaux
  const [eglises, setEglises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [coordsLoading, setCoordsLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [selectedEglise, setSelectedEglise] = useState(null);
  const [region, setRegion] = useState(INITIAL_REGION);
  
  // États de localisation
  const [userLocation, setUserLocation] = useState(null);
  const [locationPermission, setLocationPermission] = useState(false);
  const [showPermissionRequest, setShowPermissionRequest] = useState(false);
  
  // États de recherche
  const [searchAddress, setSearchAddress] = useState("");
  const [searchingNearby, setSearchingNearby] = useState(false);
  const [addressSuggestions, setAddressSuggestions] = useState([]);
  const [searchCoordinates, setSearchCoordinates] = useState(null);
  const [searchMarker, setSearchMarker] = useState(null);
  
  // États d'itinéraire
  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const [routeDistance, setRouteDistance] = useState(null);
  const [routeDuration, setRouteDuration] = useState(null);
  
  // États des filtres
  const [showFiltersModal, setShowFiltersModal] = useState(false);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  // Refs
  const mapRef = useRef(null);
  const searchInputRef = useRef(null);
  const panelAnimation = useRef(new Animated.Value(height)).current;
  const lastPanelPosition = useRef(height);

  // PanResponder pour le panneau
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dy) > 5;
      },
      onPanResponderMove: (_, gestureState) => {
        const newPosition = lastPanelPosition.current + gestureState.dy;
        const clampedPosition = Math.max(PANEL_TOP, Math.min(height, newPosition));
        panelAnimation.setValue(clampedPosition);
      },
      onPanResponderRelease: (_, gestureState) => {
        const currentPosition = lastPanelPosition.current + gestureState.dy;
        const velocity = gestureState.vy;
        
        let snapTo;
        
        if (velocity > 0.5) {
          if (currentPosition > PANEL_MIDDLE) {
            snapTo = height;
          } else {
            snapTo = PANEL_BOTTOM;
          }
        } else if (velocity < -0.5) {
          snapTo = PANEL_TOP;
        } else {
          const distTop = Math.abs(currentPosition - PANEL_TOP);
          const distMiddle = Math.abs(currentPosition - PANEL_MIDDLE);
          const distBottom = Math.abs(currentPosition - PANEL_BOTTOM);
          const distClosed = Math.abs(currentPosition - height);
          
          const minDist = Math.min(distTop, distMiddle, distBottom, distClosed);
          
          if (minDist === distTop) snapTo = PANEL_TOP;
          else if (minDist === distMiddle) snapTo = PANEL_MIDDLE;
          else if (minDist === distBottom) snapTo = PANEL_BOTTOM;
          else snapTo = height;
        }
        
        if (snapTo === height) {
          Animated.timing(panelAnimation, {
            toValue: height,
            duration: 250,
            useNativeDriver: true,
          }).start(() => {
            setSelectedEglise(null);
            setRouteCoordinates([]);
            setRouteDistance(null);
            setRouteDuration(null);
            setSearchMarker(null);
            setSearchCoordinates(null);
          });
          lastPanelPosition.current = height;
        } else {
          Animated.spring(panelAnimation, {
            toValue: snapTo,
            useNativeDriver: true,
            bounciness: 4,
            speed: 12,
          }).start();
          lastPanelPosition.current = snapTo;
        }
      },
    })
  ).current;

  // Récupérer la position actuelle
  const getCurrentPosition = useCallback(async () => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const { latitude, longitude } = location.coords;
      setUserLocation({ latitude, longitude });
    } catch (error) {
      console.error("Erreur lors de la récupération de la position:", error);
    }
  }, []);

  // Demander la permission de localisation
  const requestLocationPermission = useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setLocationPermission(status === 'granted');
      if (status === 'granted') {
        getCurrentPosition();
        setShowPermissionRequest(false);
      } else {
        Alert.alert(
          "Localisation non autorisée",
          "Sans accès à ta localisation, nous ne pouvons pas te montrer ta position sur la carte ni calculer l'itinéraire jusqu'aux églises.",
          [{ text: "OK", onPress: () => centerOnParis() }]
        );
      }
    } catch (error) {
      console.error("Erreur lors de la demande de permission:", error);
    }
  }, [getCurrentPosition]);

  // Centrer sur Paris
  const centerOnParis = useCallback(() => {
    mapRef.current?.animateToRegion(
      {
        latitude: 48.8566,
        longitude: 2.3522,
        latitudeDelta: 15,
        longitudeDelta: 15,
      },
      350
    );
  }, []);

  // Zoom sur la position utilisateur
  const zoomToUserLocation = useCallback(() => {
    if (!locationPermission) {
      requestLocationPermission();
      return;
    }

    if (userLocation) {
      mapRef.current?.animateToRegion(
        {
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        },
        350
      );
    } else {
      getCurrentPosition().then(() => {
        if (userLocation) {
          mapRef.current?.animateToRegion(
            {
              latitude: userLocation.latitude,
              longitude: userLocation.longitude,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            },
            350
          );
        } else {
          centerOnParis();
        }
      });
    }
  }, [locationPermission, userLocation, requestLocationPermission, getCurrentPosition, centerOnParis]);

  // Réinitialiser la vue
  const resetView = useCallback(() => {
    mapRef.current?.animateToRegion(region, 350);
  }, [region]);

  // Sauvegarder les coordonnées en local
  const saveCoordinatesToLocalStorage = async (data) => {
    try {
      const savedCoordinates = await AsyncStorage.getItem('churchCoordinates');
      const parsedCoordinates = savedCoordinates ? JSON.parse(savedCoordinates) : {};
      const updatedCoordinates = { ...parsedCoordinates, ...data };
      await AsyncStorage.setItem('churchCoordinates', JSON.stringify(updatedCoordinates));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des coordonnées:', error);
    }
  };

  // Récupérer les coordonnées locales
  const getCoordinatesFromLocalStorage = async () => {
    try {
      const savedCoordinates = await AsyncStorage.getItem('churchCoordinates');
      return savedCoordinates ? JSON.parse(savedCoordinates) : {};
    } catch (error) {
      console.error('Erreur lors de la récupération des coordonnées locales:', error);
      return {};
    }
  };

  // Géocoder une adresse
  const getCoordinatesFromAddress = async (address) => {
    if (!address) {
      throw new Error('Adresse vide');
    }

    try {
      const response = await axios.get(
        'https://nominatim.openstreetmap.org/search',
        {
          params: {
            q: address,
            format: 'json',
            limit: 1
          },
          headers: {
            'User-Agent': 'PentLeader Church App/1.0',
            'Referer': `${API_URL}`,
            'Accept-Language': 'fr-FR,fr;q=0.9,en-US;q=0.8,en;q=0.7'
          }
        }
      );

      if (response.data && response.data.length > 0) {
        const latitude = parseFloat(response.data[0].lat);
        const longitude = parseFloat(response.data[0].lon);
        return { latitude, longitude };
      } else {
        const postalCodeMatch = address.match(/\d{5}/);
        if (postalCodeMatch) {
          const postalCode = postalCodeMatch[0];

          const backupResponse = await axios.get(
            'https://nominatim.openstreetmap.org/search',
            {
              params: {
                postalcode: postalCode,
                country: 'France',
                format: 'json',
                limit: 1
              },
              headers: {
                'User-Agent': 'PentLeader Church App/1.0',
                'Referer': `${API_URL}`,
                'Accept-Language': 'fr-FR,fr;q=0.9,en-US;q=0.8,en;q=0.7'
              }
            }
          );

          if (backupResponse.data && backupResponse.data.length > 0) {
            const latitude = parseFloat(backupResponse.data[0].lat);
            const longitude = parseFloat(backupResponse.data[0].lon);
            return { latitude, longitude };
          }
        }

        throw new Error('Adresse non trouvée');
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des coordonnées:', error);
      throw error;
    }
  };

  // Récupérer les directions
  const getDirections = async (startLat, startLng, endLat, endLng) => {
    try {
      const response = await axios.get(
        `https://router.project-osrm.org/route/v1/driving/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson`
      );

      if (response.data && response.data.routes && response.data.routes.length > 0) {
        const route = response.data.routes[0];
        const coordinates = route.geometry.coordinates.map(coord => ({
          latitude: coord[1],
          longitude: coord[0],
        }));

        setRouteCoordinates(coordinates);

        const distance = (route.distance / 1000).toFixed(1);
        setRouteDistance(distance);

        const durationMinutes = Math.floor(route.duration / 60);
        const hours = Math.floor(durationMinutes / 60);
        const minutes = durationMinutes % 60;

        if (hours > 0) {
          setRouteDuration(`${hours}h ${minutes}min`);
        } else {
          setRouteDuration(`${minutes} min`);
        }
      } else {
        throw new Error('Impossible de trouver un itinéraire');
      }
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'itinéraire:', error);
      Alert.alert('Erreur', 'Impossible de calculer l\'itinéraire. Veuillez réessayer plus tard.');
      setRouteCoordinates([]);
      setRouteDistance(null);
      setRouteDuration(null);
    }
  };

  // Calculer l'itinéraire
  const calculateRoute = useCallback(async () => {
    try {
      setRouteCoordinates([]);
      setRouteDistance(null);
      setRouteDuration(null);

      if (!selectedEglise || !selectedEglise.latitude || !selectedEglise.longitude) {
        console.error('Aucune église sélectionnée ou coordonnées manquantes');
        return;
      }

      const destination = {
        latitude: parseFloat(selectedEglise.latitude),
        longitude: parseFloat(selectedEglise.longitude)
      };

      let startPoint;

      if (searchCoordinates) {
        startPoint = searchCoordinates;
      } else if (userLocation && locationPermission) {
        startPoint = userLocation;
      } else {
        Alert.alert(
          "Localisation requise",
          "Pour calculer un itinéraire, nous avons besoin d'accéder à ta position ou d'une adresse de départ.",
          [
            { text: "Annuler", style: "cancel" },
            { text: "Autoriser", onPress: requestLocationPermission }
          ]
        );
        return;
      }

      await getDirections(
        startPoint.latitude,
        startPoint.longitude,
        destination.latitude,
        destination.longitude
      );

      if (mapRef.current) {
        mapRef.current.fitToCoordinates(
          [startPoint, destination],
          {
            edgePadding: { top: 100, right: 50, bottom: 300, left: 50 },
            animated: true
          }
        );
      }
    } catch (error) {
      console.error("Erreur lors du calcul de l'itinéraire:", error);
      Alert.alert(
        "Erreur",
        "Impossible de calculer l'itinéraire. Veuillez réessayer."
      );
    }
  }, [selectedEglise, searchCoordinates, userLocation, locationPermission, requestLocationPermission]);

  // Gérer le changement d'adresse
  const handleAddressChange = (text) => {
    setSearchAddress(text);
    fetchAddressSuggestions(text);
  };

  // Récupérer les suggestions d'adresses
  const fetchAddressSuggestions = async (input) => {
    if (input.length < 3) {
      setAddressSuggestions([]);
      return;
    }

    try {
      const response = await axios.get(
        'https://api-adresse.data.gouv.fr/search/',
        {
          params: {
            q: input,
            limit: 5
          }
        }
      );

      const suggestions = response.data.features.map(feature => ({
        display_name: feature.properties.label,
        lat: feature.geometry.coordinates[1],
        lon: feature.geometry.coordinates[0]
      }));

      setAddressSuggestions(suggestions);
    } catch (error) {
      console.error('Erreur lors de la récupération des suggestions:', error);
      setAddressSuggestions([]);
    }
  };

  // Sélectionner une suggestion d'adresse
  const selectAddressSuggestion = async (suggestion) => {
    setSearchAddress(suggestion.display_name);
    setAddressSuggestions([]);

    const coordinates = {
      latitude: suggestion.lat,
      longitude: suggestion.lon
    };

    setSearchMarker(coordinates);
    setSearchCoordinates(coordinates);

    mapRef.current?.animateToRegion(
      {
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      },
      350
    );

    setTimeout(() => {
      findNearestChurch(coordinates);
    }, 500);
  };

  // Trouver l'église la plus proche
  const findNearestChurch = async (searchCoords) => {
    if (!searchCoords) {
      Alert.alert("Adresse requise", "Veuillez entrer une adresse pour trouver une église à proximité.");
      return;
    }

    setSearchingNearby(true);

    try {
      const validEglises = eglises.filter(eglise =>
        eglise.latitude && eglise.longitude &&
        !isNaN(parseFloat(eglise.latitude)) && !isNaN(parseFloat(eglise.longitude)) &&
        matchesFilters(eglise, filters)
      );

      if (validEglises.length === 0) {
        const hasActiveFilters = !filters.languages.includes('all') || !filters.types.includes('all_types');
        const filterMsg = hasActiveFilters 
          ? "Aucune assemblée trouvée avec les filtres sélectionnés. Essaie d'élargir tes critères."
          : "Aucune assemblée avec des coordonnées valides";
        Alert.alert("Aucun résultat", filterMsg);
        setSearchingNearby(false);
        return;
      }

      const churchesWithDistance = validEglises.map(eglise => {
        const distance = haversine(
          { latitude: searchCoords.latitude, longitude: searchCoords.longitude },
          { latitude: parseFloat(eglise.latitude), longitude: parseFloat(eglise.longitude) },
          { unit: 'kilometer' }
        );
        return { ...eglise, distance };
      });

      churchesWithDistance.sort((a, b) => a.distance - b.distance);

      if (churchesWithDistance.length > 0) {
        const nearest = churchesWithDistance[0];

        setRouteCoordinates([]);
        setRouteDistance(null);
        setRouteDuration(null);

        setSelectedEglise(nearest);

        lastPanelPosition.current = height * 0.45;

        await getDirections(
          searchCoords.latitude,
          searchCoords.longitude,
          parseFloat(nearest.latitude),
          parseFloat(nearest.longitude)
        );

        if (mapRef.current) {
          mapRef.current.fitToCoordinates(
            [
              { latitude: searchCoords.latitude, longitude: searchCoords.longitude },
              { latitude: parseFloat(nearest.latitude), longitude: parseFloat(nearest.longitude) }
            ],
            {
              edgePadding: { top: 100, right: 50, bottom: 350, left: 50 },
              animated: true
            }
          );
        }
      } else {
        Alert.alert("Aucune église trouvée", "Aucune église n'a été trouvée à proximité de cette adresse.");
      }
    } catch (error) {
      console.error("Erreur lors de la recherche:", error);
    } finally {
      setSearchingNearby(false);
    }
  };

  // Sélectionner une église (clic sur marqueur)
  const onMarkerPress = async (eglise) => {
    try {
      if (!eglise || !eglise.latitude || !eglise.longitude) {
        console.error('Église ou coordonnées manquantes:', eglise);
        return;
      }

      setRouteCoordinates([]);
      setRouteDistance(null);
      setRouteDuration(null);

      setSelectedEglise(eglise);
      setSearchCoordinates(null);

      if (mapRef.current) {
        const lat = parseFloat(eglise.latitude);
        const lng = parseFloat(eglise.longitude);

        if (!isNaN(lat) && !isNaN(lng)) {
          mapRef.current.animateToRegion(
            {
              latitude: lat,
              longitude: lng,
              latitudeDelta: 0.02,
              longitudeDelta: 0.02,
            },
            350
          );
        }
      }
    } catch (error) {
      console.error('Erreur dans onMarkerPress:', error);
    }
  };

  // Fermer le panneau de détails
  const closeDetailPanel = () => {
    Animated.timing(panelAnimation, {
      toValue: height,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setSelectedEglise(null);
      setRouteCoordinates([]);
      setRouteDistance(null);
      setRouteDuration(null);
      setSearchMarker(null);
      setSearchCoordinates(null);
    });
  };

  // Copier l'adresse
  const copyAddressToClipboard = async () => {
    if (selectedEglise && selectedEglise.Adresse) {
      await Clipboard.setStringAsync(selectedEglise.Adresse);
    }
  };

  // Effacer la recherche
  const clearSearch = () => {
    setSearchAddress('');
    setAddressSuggestions([]);
  };

  // Effet pour la permission de localisation au chargement
  useEffect(() => {
    const getLocationPermission = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        setLocationPermission(status === 'granted');
        if (status === 'granted') {
          getCurrentPosition();
        } else {
          setShowPermissionRequest(true);
        }
      } catch (error) {
        console.error("Erreur lors de la demande de permission:", error);
      }
    };

    getLocationPermission();
  }, [getCurrentPosition]);

  // Effet pour charger les églises
  useEffect(() => {
    setLoading(true);
    axios
      .get(`${API_URL}/Api/egliselist.php?map=1`)
      .then((response) => {
        setEglises(response.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Erreur lors de la récupération des églises:", error);
        setLoading(false);
        setCoordsLoading(false);
      });
  }, []);

  // Effet pour ouvrir le panneau quand une église est sélectionnée
  useEffect(() => {
    if (selectedEglise) {
      const targetPosition = height * 0.45;
      lastPanelPosition.current = targetPosition;
      
      Animated.spring(panelAnimation, {
        toValue: targetPosition,
        useNativeDriver: true,
        bounciness: 6,
      }).start();

      if (userLocation || searchCoordinates) {
        calculateRoute();
      }
    }
  }, [selectedEglise]);

  // Effet pour géocoder les églises
  useEffect(() => {
    const fetchCoordinates = async () => {
      setCoordsLoading(true);

      const savedCoordinates = await getCoordinatesFromLocalStorage();
      const newCoordinates = {};

      const updatedEglises = [...eglises];
      const totalEglises = updatedEglises.length;

      for (let i = 0; i < updatedEglises.length; i++) {
        const eglise = updatedEglises[i];
        const adresseKey = eglise.Adresse ? eglise.Adresse.trim() : '';

        setLoadingProgress(Math.floor((i / totalEglises) * 100));

        if (savedCoordinates[adresseKey]) {
          updatedEglises[i] = {
            ...eglise,
            latitude: savedCoordinates[adresseKey].latitude,
            longitude: savedCoordinates[adresseKey].longitude,
          };
          continue;
        }

        if (!eglise.latitude || !eglise.longitude) {
          try {
            if (i > 0) await new Promise(resolve => setTimeout(resolve, 1500));

            const coordinates = await getCoordinatesFromAddress(eglise.Adresse);
            updatedEglises[i] = {
              ...eglise,
              latitude: coordinates.latitude,
              longitude: coordinates.longitude,
            };

            newCoordinates[adresseKey] = coordinates;
          } catch (error) {
            console.error(`Erreur pour l'église ${eglise.NomEglise}: ${error.message}`);
            updatedEglises[i] = {
              ...eglise,
              latitude: null,
              longitude: null,
            };
          }
        }
      }

      if (Object.keys(newCoordinates).length > 0) {
        await saveCoordinatesToLocalStorage(newCoordinates);
      }

      setEglises(updatedEglises);
      setCoordsLoading(false);
      setLoadingProgress(100);
    };

    if (eglises.length > 0) {
      fetchCoordinates();
    } else {
      setCoordsLoading(false);
    }
  }, [eglises.length]);

  return {
    // États
    eglises,
    loading,
    coordsLoading,
    loadingProgress,
    selectedEglise,
    region,
    userLocation,
    locationPermission,
    showPermissionRequest,
    searchAddress,
    searchingNearby,
    addressSuggestions,
    searchCoordinates,
    searchMarker,
    routeCoordinates,
    routeDistance,
    routeDuration,
    showFiltersModal,
    filters,
    
    // Refs
    mapRef,
    searchInputRef,
    panelAnimation,
    panResponder,
    
    // Actions
    setShowPermissionRequest,
    setShowFiltersModal,
    setFilters,
    handleAddressChange,
    selectAddressSuggestion,
    clearSearch,
    onMarkerPress,
    closeDetailPanel,
    copyAddressToClipboard,
    calculateRoute,
    zoomToUserLocation,
    resetView,
    requestLocationPermission,
  };
};
