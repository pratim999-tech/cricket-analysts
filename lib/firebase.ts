import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDrHJ-09YvPOJKUmygrg6RXOmAf0IP9-_s",
  authDomain: "cricket-dashboard-4c0f4.firebaseapp.com",
  projectId: "cricket-dashboard-4c0f4",
  storageBucket: "cricket-dashboard-4c0f4.firebasestorage.app",
  messagingSenderId: "941850311076",
  appId: "1:941850311076:web:ee29928269fef64d506931"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
