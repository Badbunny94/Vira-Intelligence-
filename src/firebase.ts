import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAUan3wYv8vMe1IFPTcAWwREItNoX0n9qs",
  authDomain: "workshop-intelligence-agency.firebaseapp.com",
  projectId: "workshop-intelligence-agency",
  storageBucket: "workshop-intelligence-agency.firebasestorage.app",
  messagingSenderId: "568193406004",
  appId: "1:568193406004:web:bc1708129d995816d72661"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
