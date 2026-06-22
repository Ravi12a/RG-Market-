import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: "attendpro-4f5b4",
  appId: "1:87685621787:web:daab6fc49085e1d2f3f0be",
  apiKey: "AIzaSyBdt-lnXN7vhRFoloIEebTC4MG-M0WuHSo",
  authDomain: "attendpro-4f5b4.firebaseapp.com",
  messagingSenderId: "87685621787"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, "ai-studio-d742193a-a462-4923-be99-d6a62cf88186");
export const googleProvider = new GoogleAuthProvider();
