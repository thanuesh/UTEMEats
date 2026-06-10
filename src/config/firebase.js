import { initializeApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from "firebase/firestore";
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyBoY6FcKYEz8jloLm4hAUDnW7-HWEscC4Q",
  authDomain: "utemeats.firebaseapp.com",
  projectId: "utemeats",
  storageBucket: "utemeats.firebasestorage.app",
  messagingSenderId: "568174357516",
  appId: "1:568174357516:web:b25147133b0078ac1d5229",
  measurementId: "G-FSHG81THTW"
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});
export const db = getFirestore(app);

