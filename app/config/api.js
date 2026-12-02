// Runtime configuration, read from environment variables (see .env.example).

// Base URL of the PentCommunity backend (private PHP API).
export const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://api.example.com';

// Legacy Native Notify credentials (push notifications)
export const NATIVE_NOTIFY_APP_ID = Number(process.env.EXPO_PUBLIC_NATIVE_NOTIFY_APP_ID) || 0;
export const NATIVE_NOTIFY_APP_TOKEN = process.env.EXPO_PUBLIC_NATIVE_NOTIFY_APP_TOKEN || '';
