/* Athwala – Firebase store (Auth + Firestore) */
import { firebaseConfig, adminEmails } from "./config.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  GoogleAuthProvider, signInWithPopup, sendPasswordResetEmail, signOut, updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  doc, getDoc, setDoc, updateDoc, addDoc, deleteDoc, collection, onSnapshot, query, where, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
/* Offline cache: pages open instantly with the last data, then update live */
const fs = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });

const ADMINS = adminEmails.map(e => e.toLowerCase());
let current = null;

async function profileFor(u) {
  if (!u) return null;
  const snap = await getDoc(doc(fs, "users", u.uid)).catch(() => null);
  const p = snap && snap.exists() ? snap.data() : {};
  const isAdmin = ADMINS.includes((u.email || "").toLowerCase()) || p.role === "admin";
  if (!snap || !snap.exists()) {
    /* first Google sign-in: make the profile */
    await setDoc(doc(fs, "users", u.uid), { name: u.displayName || "", email: u.email || "", phone: "", role: "user", created: Date.now() }, { merge: true }).catch(() => {});
  }
  return { uid: u.uid, email: u.email || "", name: p.name || u.displayName || "", phone: p.phone || "", role: isAdmin ? "admin" : (p.role || "user"), isAdmin, blocked: !!p.blocked };
}

export function onUser(cb) {
  return onAuthStateChanged(auth, async u => { current = await profileFor(u); cb(current); });
}
export const currentUser = () => current;

export async function signUp({ name, email, pass, phone, role }) {
  const cred = await createUserWithEmailAndPassword(auth, email, pass);
  await updateProfile(cred.user, { displayName: name });
  await setDoc(doc(fs, "users", cred.user.uid), { name, email, phone: phone || "", role: role === "worker" ? "worker" : "user", created: Date.now() });
  current = await profileFor(cred.user);
  return current;
}
export async function signIn(email, pass) { const c = await signInWithEmailAndPassword(auth, email, pass); current = await profileFor(c.user); return current; }
export async function googleSignIn() { const c = await signInWithPopup(auth, new GoogleAuthProvider()); current = await profileFor(c.user); return current; }
export const resetPassword = email => sendPasswordResetEmail(auth, email);
export const logout = () => signOut(auth);
export async function setRole(role) {
  if (!current) throw new Error("not-signed-in");
  await updateDoc(doc(fs, "users", current.uid), { role });
  current = { ...current, role: current.isAdmin ? "admin" : role };
  return current;
}

const withId = d => ({ id: d.id, ...d.data() });
export async function get(col, id) { const s = await getDoc(doc(fs, col, id)); return s.exists() ? withId(s) : null; }
export const set = (col, id, data) => setDoc(doc(fs, col, id), data);
export const update = (col, id, data) => updateDoc(doc(fs, col, id), data);
export async function add(col, data) { const r = await addDoc(collection(fs, col), data); return r.id; }
export const remove = (col, id) => deleteDoc(doc(fs, col, id));
export function watch(col, cb, filter, onErr) {
  const ref = filter ? query(collection(fs, col), where(filter[0], filter[1], filter[2])) : collection(fs, col);
  return onSnapshot(ref, s => cb(s.docs.map(withId)), e => { console.warn(col, e); onErr && onErr(e); });
}
export const now = () => Date.now();
export { serverTimestamp };
