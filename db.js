/* =========================================================================
   Firebase (Firestore + Authentication) දත්ත ස්ථරය
   Collections: players (ක්‍රීඩක ප්‍රතිඵල), lessons (පාඩම් + ප්‍රශ්න)
   Admin ලොගින් වීම: Firebase Authentication (Email/Password) - ADMIN_EMAIL පරිශීලකයා
   සටහන: සාමාන්‍ය (classic) script එකක් ලෙස ලියා ඇත - Firebase පමණක් dynamic import කරයි.
   ========================================================================= */
(function () {
    const BASE = 'https://www.gstatic.com/firebasejs/13.5.0/';
    const firebaseConfig = {
        apiKey: "AIzaSyDtx8Pbq8slo0dGhBGgKeGQL4g0yVov92M",
        authDomain: "hasantha-sir-maths-site.firebaseapp.com",
        projectId: "hasantha-sir-maths-site",
        storageBucket: "hasantha-sir-maths-site.firebasestorage.app",
        messagingSenderId: "2317191002",
        appId: "1:2317191002:web:e13cf25f70e1e11e645563"
    };
    const ADMIN_EMAIL = "admin@hsmc.lk";   // Firebase Console හි Admin පරිශීලකයා සාදන Email එක

    let M = null;
    const ready = (async () => {
        const [a, f, au] = await Promise.all([
            import(BASE + 'firebase-app.js'), import(BASE + 'firebase-firestore.js'), import(BASE + 'firebase-auth.js')
        ]);
        const app = a.initializeApp(firebaseConfig);
        M = { f, au, fs: f.getFirestore(app), auth: au.getAuth(app) };
    })();
    ready.catch(e => console.error('Firebase load failed', e));
    const m = async () => { await ready; return M; };

    const all = async name => {
        const { f, fs } = await m();
        return (await f.getDocs(f.collection(fs, name))).docs.map(d => ({ ...d.data(), id: d.id }));
    };
    const wipe = async (name, ids) => {
        const { f, fs } = await m();
        for (let i = 0; i < ids.length; i += 400) {
            const b = f.writeBatch(fs);
            ids.slice(i, i + 400).forEach(id => b.delete(f.doc(fs, name, id)));
            await b.commit();
        }
    };

    window.DB = {
        savePlayer: async r => { const { f, fs } = await m(); await f.setDoc(f.doc(fs, 'players', r.id), r); return true; },
        getAll: () => all('players'),
        remove: async id => { const { f, fs } = await m(); return f.deleteDoc(f.doc(fs, 'players', id)); },
        clear: async () => wipe('players', (await all('players')).map(r => r.id)),

        getLessons: async () => (await all('lessons')).sort((a, b) => (a.order || 0) - (b.order || 0)),
        saveLesson: async l => { const { f, fs } = await m(); return f.setDoc(f.doc(fs, 'lessons', l.id), l); },
        deleteLesson: async id => { const { f, fs } = await m(); return f.deleteDoc(f.doc(fs, 'lessons', id)); },

        login: async pw => { const { au, auth } = await m(); return au.signInWithEmailAndPassword(auth, ADMIN_EMAIL, pw); },
        logout: async () => { const { au, auth } = await m(); return au.signOut(auth); },
        onAuth: async cb => { const { au, auth } = await m(); return au.onAuthStateChanged(auth, cb); },
        changePassword: async (current, next) => {
            const { au, auth } = await m(); const u = auth.currentUser;
            await au.reauthenticateWithCredential(u, au.EmailAuthProvider.credential(ADMIN_EMAIL, current));
            await au.updatePassword(u, next);
        }
    };
})();
