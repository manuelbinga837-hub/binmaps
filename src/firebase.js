import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCi1UUW-uV25sTNymLl7jaKGntMyWG5hHA",
  authDomain: "binmaps-6e7ee.firebaseapp.com",
  projectId: "binmaps-6e7ee",
  storageBucket: "binmaps-6e7ee.firebasestorage.app",
  messagingSenderId: "976143439693",
  appId: "1:976143439693:web:75d67eb076b0eb82b34904"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
