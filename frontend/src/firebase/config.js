// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth} from "firebase/auth";
import { getStorage } from "firebase/storage";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDMQRCuIGQhAkFHR8aaA4enPdS1Wk2Teu8",
  authDomain: "personal-budget-tracker-92c95.firebaseapp.com",
  projectId: "personal-budget-tracker-92c95",
  storageBucket: "personal-budget-tracker-92c95.firebasestorage.app",
  messagingSenderId: "229562958065",
  appId: "1:229562958065:web:dd14d04479ef7b499ce950"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const storage = getStorage(app);