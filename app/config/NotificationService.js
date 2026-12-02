// // NotificationService.js
// import messaging from '@react-native-firebase/messaging';

// export const initializeFirebase = async () => {
//   // Initialiser Firebase
//   await messaging().registerDeviceForRemoteMessages();
//   // Gérer les messages en arrière-plan
//   messaging().setBackgroundMessageHandler(async remoteMessage => {
//     console.log('Message handled in the background!', remoteMessage);
//   });
// };

// export const subscribeToNotifications = () => {
//   return messaging().onMessage(async remoteMessage => {
//     console.log('Message received', remoteMessage);
//     // Ajoutez votre logique de traitement des notifications ici
//   });
// };
