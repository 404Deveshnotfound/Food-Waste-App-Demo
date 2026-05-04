import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAsfcGjNqRDrDKchoHwQ78WM998S-vVb24",
  authDomain: "food-waste-appp.firebaseapp.com",
  projectId: "food-waste-appp",
  storageBucket: "food-waste-appp.firebasestorage.app",
  messagingSenderId: "325494078426",
  appId: "1:325494078426:web:45bc9a473c66778e2a9ee3"
};

const app = initializeApp(firebaseConfig);

/* 🔥 ONLY THIS MATTERS */
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();