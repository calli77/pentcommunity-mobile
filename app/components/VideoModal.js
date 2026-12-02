import React from 'react';
import {
  Modal,
  View,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Dimensions,
} from 'react-native';
import { Video } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

const VideoModal = ({ visible, videoUrl, onClose }) => {
  const videoRef = React.useRef(null);

  const handleClose = () => {
    // Pause la vidéo avant de fermer
    if (videoRef.current) {
      videoRef.current.pauseAsync();
    }
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={handleClose}
    >
      <StatusBar hidden />
      <View style={styles.container}>
        {/* Bouton de fermeture */}
        <TouchableOpacity 
          style={styles.closeButton} 
          onPress={handleClose}
        >
          <Ionicons name="close" size={30} color="white" />
        </TouchableOpacity>

        {/* Lecteur vidéo */}
        <Video
          ref={videoRef}
          source={{ uri: videoUrl }}
          style={styles.video}
          useNativeControls
          resizeMode="contain"
          shouldPlay={visible} // Auto-play quand le modal s'ouvre
          isLooping={false}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
    justifyContent: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
    padding: 8,
  },
  video: {
    width: width,
    height: height * 0.6,
    alignSelf: 'center',
  },
});

export default VideoModal;