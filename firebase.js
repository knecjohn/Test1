import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyAAIKyh3xNr-PdJHiboLNj0xQGOH6TBD7A",
  authDomain: "onlinechat-3ee51.firebaseapp.com",
  projectId: "onlinechat-3ee51",
  storageBucket: "onlinechat-3ee51.appspot.com",
  messagingSenderId: "99809931996",
  appId: "1:99809931996:web:2d9d14f13ce17f5d09ba19"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);