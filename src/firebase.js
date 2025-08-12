import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  setPersistence,
  browserLocalPersistence
} from "firebase/auth";
import {
  getFirestore,
  doc,
  setDoc,
  serverTimestamp
} from "firebase/firestore";


const firebaseConfig = {
  apiKey: "AIzaSyD-tckGUlgBQuX8Hyn0T6BVckMUs1RU07U",
  authDomain: "tallerautenticacion-4dab2.firebaseapp.com",
  projectId: "tallerautenticacion-4dab2",
  storageBucket: "tallerautenticacion-4dab2.firebasestorage.app",
  messagingSenderId: "35077210289",
  appId: "1:35077210289:web:39c8304c11ecad66182290"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// Persistencia en localStorage
setPersistence(auth, browserLocalPersistence).catch((e) =>
  console.error("Persistencia:", e)
);

// Helpers de errores legibles
const asCode = (e) => (e && e.code) || "error/unknown";

// --- Email+Password: REGISTRO (con nombre y estado civil)
export async function registerWithEmail(email, password, name, maritalStatus) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName: name || "" });

  // Guarda extras
  await setDoc(doc(db, "users", cred.user.uid), {
    name: name || "",
    maritalStatus: maritalStatus || "",
    email,
    createdAt: serverTimestamp(),
  });

  return cred.user;
}

// --- Email+Password: LOGIN
export async function loginWithEmail(email, password) {
  const { user } = await signInWithEmailAndPassword(auth, email, password);
  return user;
}

// --- Google: LOGIN
export async function loginWithGoogle() {
  const { user } = await signInWithPopup(auth, googleProvider);
  // merge mínimos
  await setDoc(
    doc(db, "users", user.uid),
    { name: user.displayName || "", email: user.email || "", updatedAt: serverTimestamp() },
    { merge: true }
  );
  return user;
}

// --- LOGOUT
export async function logout() {
  await signOut(auth);
}

// Exports agrupados (compatibilidad con tus imports)
export default app;
