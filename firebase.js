// firebase.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyAPGuuebCFSpxv8aykAtv2unvLk8h1xzEw",
  authDomain: "delivery-sys-4f6ae.firebaseapp.com",
  projectId: "delivery-sys-4f6ae",
  storageBucket: "delivery-sys-4f6ae.firebasestorage.app",
  messagingSenderId: "875780416984",
  appId: "1:875780416984:web:255551a58a6e3ad1a0bead"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app); // ✅ THIS WAS MISSING





