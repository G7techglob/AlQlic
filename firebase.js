
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { startPresence } from "./presence.js";

import {
  getAuth,
  setPersistence,
  browserLocalPersistence,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
  getFirestore
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

import {
  getStorage
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-storage.js";

import {
  getFunctions
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-functions.js";

import {
  getDatabase
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-database.js";


// ========================================
// FIREBASE CONFIGURATION
// ========================================

const firebaseConfig = {
  apiKey: "AIzaSyCVdy9nJLp3YDV9PNB9kfR3HiQCdFdvGmg",
  authDomain: "matchconnect-44a3e.firebaseapp.com",
  projectId: "matchconnect-44a3e",
  storageBucket: "matchconnect-44a3e.firebasestorage.app",
  messagingSenderId: "283382943870",
  appId: "1:283382943870:web:ee1d08c65bcbac400cc82f"
};


// ========================================
// INITIALIZE FIREBASE
// ========================================

export const app = initializeApp(firebaseConfig);


// ========================================
// AUTHENTICATION
// ========================================

export const auth = getAuth(app);

setPersistence(auth, browserLocalPersistence)
  .then(() => {
    console.log("Firebase Auth persistence enabled");
  })
  .catch((error) => {
    console.error("Auth persistence error:", error);
  });


// ========================================
// FIRESTORE
// ========================================

export const db = getFirestore(app);


// ========================================
// FIREBASE STORAGE
// ========================================

export const storage = getStorage(app);


// ========================================
// REALTIME DATABASE
// ========================================

export const rtdb = getDatabase(
  app,
  "https://matchconnect-44a3e-default-rtdb.europe-west1.firebasedatabase.app"
);


// ========================================
// CLOUD FUNCTIONS
// ========================================

export const functions = getFunctions(app);


// ========================================
// OPTIONAL DEBUG
// ========================================

window.auth = auth;
window.db = db;
window.storage = storage;
window.rtdb = rtdb;


// ========================================
// ALQLIC USER PRESENCE TRACKING
// ========================================

let stopCurrentPresence = null;

onAuthStateChanged(auth, (user) => {

  if (stopCurrentPresence) {
    stopCurrentPresence();
    stopCurrentPresence = null;
  }

  if (user && user.emailVerified) {

    stopCurrentPresence = startPresence(
      user,
      db,
      rtdb
    );

    console.log(
      "AlQlic presence tracking started:",
      user.email
    );

  } else {

    console.log("No verified user logged in.");

  }

});
