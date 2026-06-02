import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
    apiKey: "AIzaSyBrlsOxbezP7wfC9t3Bm1Ie9sw_ppv1g5c",
    authDomain: "househunt-bb69f.firebaseapp.com",
    projectId: "househunt-bb69f",
    storageBucket: "househunt-bb69f.firebasestorage.app",
    messagingSenderId: "693298899832",
    appId: "1:693298899832:web:906b18aad5b092dea7b68d"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
