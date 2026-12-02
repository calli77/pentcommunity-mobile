import React from "react";
import MapView, { PROVIDER_GOOGLE, Polyline } from "react-native-maps";
import { StyleSheet, View, StatusBar, TouchableOpacity, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";

// Composants
import LoadingScreen from '../components/map/LoadingScreen';
import SearchBar from '../components/map/SearchBar';
import ActiveFiltersIndicator from '../components/map/ActiveFiltersIndicator';
import StatsContainer from '../components/map/StatsContainer';
import FloatingButtons from '../components/map/FloatingButtons';
import PermissionRequest from '../components/map/PermissionRequest';
import ChurchDetailPanel from '../components/map/ChurchDetailPanel';
import FiltersModal from '../components/map/FiltersModal';
import ChurchMarker from '../components/map/ChurchMarker';
import SearchMarker from '../components/map/SearchMarker';

// Configuration et logique
import {
  COLORS,
  mapStyle,
  hasActiveFilters,
  getActiveFilterLabels,
  countFilteredEglises,
  matchesFilters,
  hasValidCoordinates,
  DEFAULT_FILTERS,
} from '../components/map/config';
import { useMapLogic } from '../components/map/useMapLogic';

const MapScreen = ({ navigation }) => {
  const {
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
    addressSuggestions,
    searchMarker,
    routeCoordinates,
    routeDistance,
    routeDuration,
    showFiltersModal,
    filters,
    searchCoordinates,
    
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
  } = useMapLogic();

  // Calculer les valeurs dérivées
  const isFiltersActive = hasActiveFilters(filters);
  const filterLabels = getActiveFilterLabels(filters);
  const filteredCount = countFilteredEglises(eglises, filters);

  // Écran de chargement
  if (loading || coordsLoading) {
    return <LoadingScreen loading={loading} loadingProgress={loadingProgress} />;
  }

  // Rendu des marqueurs d'églises
  const renderChurchMarkers = () => {
    try {
      return eglises
        .filter(eglise => hasValidCoordinates(eglise) && matchesFilters(eglise, filters))
        .map((eglise) => (
          <ChurchMarker
            key={`marker-${eglise.IdEglise}`}
            eglise={eglise}
            isSelected={selectedEglise?.IdEglise === eglise.IdEglise}
            onPress={onMarkerPress}
          />
        ));
    } catch (error) {
      console.error('Erreur lors du rendu des marqueurs:', error);
      return null;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

      {/* Carte */}
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={region}
        showsUserLocation={locationPermission}
        showsMyLocationButton={false}
        showsCompass
        showsScale
        mapType="standard"
        customMapStyle={mapStyle}
      >
        {renderChurchMarkers()}
        <SearchMarker coordinate={searchMarker} />
        
        {routeCoordinates.length > 0 && (
          <Polyline
            coordinates={routeCoordinates}
            strokeWidth={4}
            strokeColor={COLORS.route}
            lineDashPattern={[0]}
          />
        )}
      </MapView>

      {/* Bouton retour */}
      <TouchableOpacity 
        style={styles.backButton} 
        onPress={() => navigation.goBack()}
        activeOpacity={0.8}
      >
        <Ionicons name="arrow-back" size={22} color="#1f2d3d" />
      </TouchableOpacity>

      {/* Barre de recherche */}
      <SearchBar
        searchInputRef={searchInputRef}
        searchAddress={searchAddress}
        onSearchChange={handleAddressChange}
        onClear={clearSearch}
        addressSuggestions={addressSuggestions}
        onSelectSuggestion={selectAddressSuggestion}
        hasActiveFilters={isFiltersActive}
        filtersCount={filters.languages.length}
        onOpenFilters={() => setShowFiltersModal(true)}
      />

      {/* Indicateur de filtres actifs */}
      {isFiltersActive && !addressSuggestions.length && (
        <ActiveFiltersIndicator
          filterLabels={filterLabels}
          count={filteredCount}
          onClear={() => setFilters(DEFAULT_FILTERS)}
        />
      )}

      {/* Compteur d'assemblées */}
      <StatsContainer count={filteredCount} />

      {/* Boutons flottants */}
      <FloatingButtons
        onOpenFilters={() => setShowFiltersModal(true)}
        onZoomToUser={zoomToUserLocation}
        onResetView={resetView}
        hasActiveFilters={isFiltersActive}
        filtersCount={filters.languages.length}
      />

      {/* Modal des filtres */}
      <FiltersModal
        visible={showFiltersModal}
        onClose={() => setShowFiltersModal(false)}
        filters={filters}
        onFiltersChange={setFilters}
      />

      {/* Demande de permission de localisation */}
      {showPermissionRequest && (
        <PermissionRequest
          onAllow={requestLocationPermission}
          onDismiss={() => setShowPermissionRequest(false)}
        />
      )}

      {/* Panneau de détails de l'église */}
      <ChurchDetailPanel
        eglise={selectedEglise}
        panelAnimation={panelAnimation}
        panResponder={panResponder}
        onClose={closeDetailPanel}
        onCopyAddress={copyAddressToClipboard}
        onCalculateRoute={calculateRoute}
        routeDistance={routeDistance}
        routeDuration={routeDuration}
        userLocation={userLocation}
        searchCoordinates={searchCoordinates}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  backButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : StatusBar.currentHeight + 10,
    left: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
    zIndex: 100,
  },
});

export default MapScreen;