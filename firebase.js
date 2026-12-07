import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAAKTlweMwKTHLDlI0F5gmYqdhvmWgx5iI",
  authDomain: "fitbuddy-9d50b.firebaseapp.com",
  projectId: "fitbuddy-9d50b",
  storageBucket: "fitbuddy-9d50b.firebasestorage.app",
  messagingSenderId: "541284129470",
  appId: "1:541284129470:web:746296a26123444e6adcef"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

console.log("FITBUDDY Firebase Connected!");

