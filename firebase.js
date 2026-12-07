
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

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

const email = document.getElementById("authEmail");
const password = document.getElementById("authPassword");
const message = document.getElementById("authMessage");

document.getElementById("authForm").addEventListener("submit", (e) => {
  e.preventDefault();
});

document.getElementById("signupBtn").addEventListener("click", async () => {
  try {
    await createUserWithEmailAndPassword(
      auth,
      email.value.trim(),
      password.value
    );
    message.textContent = "Account created successfully!";
  } catch (error) {
    message.textContent = error.message;
  }
});

document.getElementById("loginBtn").addEventListener("click", async () => {
  try {
    await signInWithEmailAndPassword(
      auth,
      email.value.trim(),
      password.value
    );
    message.textContent = "Login successful!";
  } catch (error) {
    message.textContent = error.message;
  }
});

document.getElementById("logoutBtn").addEventListener("click", async () => {
  try {
    await signOut(auth);
    message.textContent = "Logged out successfully!";
  } catch (error) {
    message.textContent = error.message;
  }
});

onAuthStateChanged(auth, (user) => {
  document.getElementById("logoutBtn").hidden = !user;

  if (user) {
    message.textContent = "Logged in: " + user.email;
  }
});

console.log("FITBUDDY Firebase Connected!");
