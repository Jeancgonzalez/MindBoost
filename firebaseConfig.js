// Importa las funciones necesarias del SDK
import { getAnalytics, isSupported } from "firebase/analytics"; // 🔹 Corrección para evitar errores en Expo
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore"; // 🔹 IMPORTANTE

// Configuración de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDs5wgYC1i4t3cyQX18Xm5CrQPsZr6XqkE",
  authDomain: "cuentas-mindboost.firebaseapp.com",
  databaseURL: "https://cuentas-mindboost-default-rtdb.firebaseio.com",
  projectId: "cuentas-mindboost",
  storageBucket: "cuentas-mindboost.firebasestorage.app",
  messagingSenderId: "846859493093",
  appId: "1:846859493093:web:65bfe5d8474d0423d6be0c",
  measurementId: "G-X5X08Y05S8",
};

// Inicializa Firebase
const app = initializeApp(firebaseConfig);

// Evita que falle Analytics en Expo o entornos sin soporte
let analytics;
isSupported().then((supported) => {
  if (supported) {
    analytics = getAnalytics(app);
  } else {
    console.warn("Firebase Analytics no es compatible en este entorno (Expo Go, por ejemplo).");
  }
});

// Inicializa Firestore
export const db = getFirestore(app);
export default app;
