import { Platform } from 'react-native';

// Emulador Android enxerga o host em 10.0.2.2. Em celular físico, defina EXPO_PUBLIC_API_URL (veja .env.example).
const padrao = Platform.OS === 'android' ? 'http://10.0.2.2:3000/api/v1' : 'http://localhost:3000/api/v1';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? padrao).replace(/\/$/, '');
