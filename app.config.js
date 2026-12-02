// Expo configuration. Keys and project identifiers are read from environment
// variables (see .env.example) so that no credential is committed to the repo.
const EAS_PROJECT_ID = process.env.EAS_PROJECT_ID;
const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;

module.exports = {
  expo: {
    name: "PentCommunity",
    slug: "pentleader",
    version: "1.7.0",
    orientation: "portrait",
    icon: "./assets/logo.png",
    userInterfaceStyle: "light",
    splash: {
      image: "./assets/logo.png",
      resizeMode: "contain",
      backgroundColor: "#0068b5",
    },
    assetBundlePatterns: ["**/*"],
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.calli77.pentleader",
      buildNumber: "36",
      // Download your own file from the Firebase console (not committed)
      googleServicesFile: process.env.GOOGLE_SERVICES_PLIST || "./GoogleService-Info.plist",
      config: {
        googleMapsApiKey: GOOGLE_MAPS_API_KEY,
      },
      infoPlist: {
        NSLocationWhenInUseUsageDescription:
          "Cette application utilise votre position pour afficher les églises à proximité et calculer des itinéraires.",
        NSLocationAlwaysAndWhenInUseUsageDescription:
          "Cette application utilise votre position en arrière-plan pour vous fournir des notifications basées sur votre localisation.",
        NSLocationAlwaysUsageDescription:
          "Cette application utilise votre position en arrière-plan pour vous fournir des notifications basées sur votre localisation.",
        NSLocationTemporaryUsageDescriptionDictionary: {
          Purpose1: "Utilisé pour fournir des directions précises vers les églises",
          Purpose2: "Utilisé pour trouver les églises les plus proches de vous",
        },
        NSPrivacyAccessedAPIs: {
          NSPrivacyAccessedAPICategorySystemBootTime: [
            "Cette fonctionnalité est utilisée pour planifier les notifications et les rappels des événements à venir, garantissant ainsi que les membres de l'église ne manquent aucun culte ou réunion importante en tenant compte du temps de démarrage du système.",
          ],
          NSPrivacyAccessedAPICategoryDiskSpace: [
            "Cette fonctionnalité est utilisée pour stocker localement les informations sur les événements à venir, les ministères et les localisations des églises PIWC en France, assurant ainsi une expérience fluide même avec une grande quantité de données",
          ],
          NSPrivacyAccessedAPICategoryFileTimestamp: [
            "Cette fonctionnalité est utilisée pour synchroniser les mises à jour des programmes d'église et des informations sur les ministères avec les serveurs, garantissant ainsi que les informations sont constamment à jour et accessibles à tous les membres de l'église, sur toutes les plateformes.",
          ],
          NSPrivacyAccessedAPICategoryUserDefaults: [
            "Cette fonctionnalité est utilisée pour stocker de manière sécurisée l'identifiant de l'utilisateur, permettant ainsi une authentification automatique à chaque utilisation de l'application sans nécessiter une connexion répétée, offrant ainsi une expérience fluide et pratique pour les membres de l'église.",
          ],
        },
        ITSAppUsesNonExemptEncryption: false,
      },
    },
    android: {
      permissions: ["ACCESS_FINE_LOCATION", "ACCESS_COARSE_LOCATION", "NOTIFICATIONS"],
      config: {
        googleMaps: {
          apiKey: GOOGLE_MAPS_API_KEY,
        },
      },
      adaptiveIcon: {
        foregroundImage: "./assets/logo_android.png",
        backgroundColor: "#ffffff",
      },
      package: "com.calli77.pentleader",
      versionCode: 131,
      // Download your own file from the Firebase console (not committed)
      googleServicesFile: process.env.GOOGLE_SERVICES_JSON || "./google-services.json",
    },
    web: {
      favicon: "./assets/favicon.png",
    },
    plugins: [
      [
        "expo-build-properties",
        {
          android: { newArchEnabled: false },
          ios: { useFrameworks: "static" },
        },
      ],
      [
        "expo-notifications",
        {
          icon: "./assets/logo_android.png",
          color: "#4376ab",
          defaultChannel: "default",
        },
      ],
      "expo-video",
      "@react-native-community/datetimepicker",
    ],
    notification: {
      icon: "./assets/logo_android.png",
      color: "#4376ab",
      androidMode: "default",
      androidCollapsedTitle: "PentCommunity",
    },
    extra: {
      eas: {
        projectId: EAS_PROJECT_ID,
      },
    },
    updates: EAS_PROJECT_ID ? { url: `https://u.expo.dev/${EAS_PROJECT_ID}` } : undefined,
  },
};
