import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  initializeAuth, 
  getReactNativePersistence, 
  getAuth 
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";
import AsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyCKO4ylij4Gy-ax87-RTIMGyEzDwCms2MM",
  authDomain: "hussein-academy.firebaseapp.com",
  databaseURL: "https://hussein-academy-default-rtdb.firebaseio.com",
  projectId: "hussein-academy",
  storageBucket: "hussein-academy.firebasestorage.app",
  messagingSenderId: "267298430114",
  appId: "1:267298430114:web:193305dc8e67258d70cbfb"
};

// 1. تهيئة التطبيق بشكل آمن
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// 2. تهيئة الـ Auth مع خاصية الحفظ (Persistence) عشان المستخدم م يخرجش
let auth;
if (getApps().length > 0) {
    try {
        auth = getAuth(app);
    } catch {
        auth = initializeAuth(app, {
            persistence: getReactNativePersistence(AsyncStorage)
        });
    }
} else {
    auth = initializeAuth(app, {
        persistence: getReactNativePersistence(AsyncStorage)
    });
}

export const db = getFirestore(app);
export const database = getDatabase(app);
export { auth };