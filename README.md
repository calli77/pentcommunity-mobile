# PentCommunity (mobile app)

PentCommunity is a community mobile app for local Christian congregations in France. It helps members stay connected with their church, learn together and take part in community activities, all in one place.

It is built and maintained on a voluntary basis. The goal is to give local communities, which often lack the technical and financial resources to build their own tools, a free, modern and accessible app.

> This repository holds the source code of the **mobile client** (Expo / React Native). The backend API is a separate private project and is not included here.

## Features

- **Bible Challenge**: timed Bible quizzes with individual and per-congregation leaderboards, podium, rank badges, tie-breaking on answer time and basic anti-cheat (the quiz ends if the user leaves the app).
- **Sunday Challenge**: weekly quizzes linked to the Sunday service, filterable by congregation.
- **Multilingual content**: quizzes and challenge screens available in several languages (French / English).
- **Church map**: interactive map of congregations, with search, filters, details panel and directions from the user's location.
- **Church life**: news feed, events, calendar, service programmes (with a step-by-step programme editor for leaders), ministries and leaders.
- **Bible studies & sermons**: study library with an integrated audio player and a persistent mini-player.
- **Messaging**: one-to-one conversations between members, with push notifications.
- **Events & tickets**: event registration, tickets and waiting list.
- **Push notifications**: Expo notifications for messages, events and announcements.

## Tech stack

- [Expo](https://expo.dev/) SDK 53, React Native 0.79, React 19
- React Navigation 7 (stack, bottom tabs, drawer)
- TanStack Query, axios
- react-native-maps, expo-location
- expo-notifications, expo-av / expo-video
- EAS Build for Android and iOS releases

## Project structure

```
app/
  components/   UI components, grouped by feature (bible-challenge, map, etude, programme, ...)
  screens/      App screens
  services/     Notification service
  context/      Audio player context
  config/       API base URL, Firebase config, colors, styles
assets/         Icons, splash and images
App.js          Entry point and navigation
app.config.js   Expo configuration (reads keys from environment variables)
```

## Getting started

Requirements: Node.js LTS and the Expo tooling.

```bash
npm install
cp .env.example .env   # then fill in your own values
npx expo start
```

The app expects a backend that exposes the same endpoints as the PentCommunity API (`EXPO_PUBLIC_API_URL`). Firebase native config files (`google-services.json`, `GoogleService-Info.plist`) are not committed; download your own from the Firebase console.

## Status

The app is published on the Google Play Store and the Apple App Store and is used by congregations across France. This repository is a public snapshot of the mobile client; development continues in a private repository.

## License

[MIT](LICENSE)
