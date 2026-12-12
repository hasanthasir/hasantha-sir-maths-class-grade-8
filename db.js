/* =========================================================================
   Firebase (Firestore + Authentication) දත්ත ස්ථරය
   Collections: players (ක්‍රීඩක ප්‍රතිඵල), lessons (පාඩම් + ප්‍රශ්න)
   Admin ලොගින් වීම: Firebase Authentication (Email/Password) - ADMIN_EMAIL පරිශීලකයා
   ========================================================================= */
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
import { getFirestore, collection, doc, getDocs, setDoc, deleteDoc, writeBatch } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged, updatePassword, reauthenticateWithCredential, EmailAuthProvider } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyDtx8Pbq8slo0dGhBGgKeGQL4g0yVov92M",
    authDomain: "hasantha-sir-maths-site.firebaseapp.com",
    projectId: "hasantha-sir-maths-site",
    storageBucket: "hasantha-sir-maths-site.firebasestorage.app",
    messagingSenderId: "2317191002",
    appId: "1:2317191002:web:e13cf25f70e1e11e645563"
};
const ADMIN_EMAIL = "admin@hsmc.lk";   // Firebase Console හි Admin පරිශීලකයා සාදන Email එක

const app = initializeApp(firebaseConfig);
const fs = getFirestore(app);
const auth = getAuth(app);

const all = async name => (await getDocs(collection(fs, name))).docs.map(d => ({ ...d.data(), id: d.id }));
const wipe = async (name, ids) => {
    for (let i = 0; i < ids.length; i += 400) {
        const b = writeBatch(fs);
        ids.slice(i, i + 400).forEach(id => b.delete(doc(fs, name, id)));
        await b.commit();
    }
};

window.DB = {
    savePlayer: async r => { await setDoc(doc(fs, 'players', r.id), r); return true; },
    getAll: () => all('players'),
    remove: id => deleteDoc(doc(fs, 'players', id)),
    clear: async () => wipe('players', (await all('players')).map(r => r.id)),

    getLessons: async () => (await all('lessons')).sort((a, b) => (a.order || 0) - (b.order || 0)),
    saveLesson: l => setDoc(doc(fs, 'lessons', l.id), l),
    deleteLesson: id => deleteDoc(doc(fs, 'lessons', id)),

    login: pw => signInWithEmailAndPassword(auth, ADMIN_EMAIL, pw),
    logout: () => signOut(auth),
    onAuth: cb => onAuthStateChanged(auth, cb),
    changePassword: async (current, next) => {
        const u = auth.currentUser;
        await reauthenticateWithCredential(u, EmailAuthProvider.credential(ADMIN_EMAIL, current));
        await updatePassword(u, next);
    }
};
