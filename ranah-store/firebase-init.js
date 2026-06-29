import { initializeApp } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, updateProfile, updatePassword, reauthenticateWithCredential, EmailAuthProvider } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";
import { initializeFirestore, collection, doc, getDocs, getDoc, setDoc, addDoc, updateDoc, deleteDoc, query, where, orderBy, onSnapshot } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCWKGmvHEcEIOeLv_Hxdv5UOzDY9LsS-R4",
  authDomain: "store-eb86e.firebaseapp.com",
  projectId: "store-eb86e",
  storageBucket: "store-eb86e.firebasestorage.app",
  messagingSenderId: "854855653949",
  appId: "1:854855653949:web:8b74ef316376ff5d99e854",
  measurementId: "G-N7F7X0D6FQ"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Use initializeFirestore with long polling enabled to prevent WebSocket connection failures inside secure sandbox iframes
const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
  useFetchStreams: false
});

window.firebaseAuth = auth;
window.firebaseDb = db;
window.firestore = {
    collection, doc, getDocs, getDoc, setDoc, addDoc, updateDoc, deleteDoc, query, where, orderBy, onSnapshot
};

window.signInUser = signInWithEmailAndPassword;
window.createUser = createUserWithEmailAndPassword;
window.signOutUser = signOut;
window.updateProfileText = updateProfile;
window.updateUserPassword = updatePassword;
window.reauthenticateUser = reauthenticateWithCredential;
window.emailAuthProvider = EmailAuthProvider;
window.ADMIN_EMAILS = ['admin@ranah.com', 'abdulazizalshamairi4@gmail.com'];

// Helper to check if logged in
window.requireLogin = function(actionCallback) {
    if (auth.currentUser) {
        actionCallback();
    } else {
        alert("يرجى تسجيل الدخول للقيام بهذا الإجراء!");
        window.location.href = "login.html";
    }
};

onAuthStateChanged(auth, async (user) => {
    if (user) {
        let role = 'user';
        let customName = null;
        let city = '-';
        let branch = '-';
        
        try {
            // Fetch dynamic admin settings configuration
            let superAdminEmail = 'abdulazizalshamairi4@gmail.com';
            
            const fetchWithTimeout = (promise, ms) => {
                return Promise.race([
                    promise,
                    new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))
                ]);
            };

            const configDoc = await fetchWithTimeout(getDoc(doc(db, "settings", "admin_config")), 10000);
            if (configDoc.exists() && configDoc.data().superAdminEmail) {
                superAdminEmail = configDoc.data().superAdminEmail;
            }

            if (user.email === superAdminEmail) {
                role = 'admin';
                city = 'القطيف';
                branch = 'الفرع الرئيسي';
                
                // Try to get custom fields if they exist
                const userDoc = await fetchWithTimeout(getDoc(doc(db, "users", user.uid)), 10000);
                if (userDoc.exists()) {
                    const data = userDoc.data();
                    if (data.name) customName = data.name;
                    if (data.city) city = data.city;
                    if (data.branch) branch = data.branch;
                }
            } else {
                const userDoc = await fetchWithTimeout(getDoc(doc(db, "users", user.uid)), 10000);
                if (userDoc.exists()) {
                    const data = userDoc.data();
                    if (data.role) role = data.role;
                    if (data.name) customName = data.name;
                    city = data.city || '-';
                    branch = data.branch || '-';
                } else if (user.email === 'admin@ranah.com') {
                    role = 'supervisor';
                    city = 'القطيف';
                    branch = 'الفرع الرئيسي';
                }
            }
        } catch (err) {
            console.warn("Error fetching user data from firestore", err);
            if (user.email === 'abdulazizalshamairi4@gmail.com') {
                role = 'admin';
                city = 'القطيف';
                branch = 'الفرع الرئيسي';
            } else if (user.email === 'admin@ranah.com') {
                role = 'supervisor';
                city = 'القطيف';
                branch = 'الفرع الرئيسي';
            }
        }
        
        const name = customName || user.displayName || user.email.split('@')[0];
        localStorage.setItem('currentUser', JSON.stringify({ 
            uid: user.uid,
            email: user.email, 
            name, 
            role,
            city,
            branch
        }));
    } else {
        localStorage.removeItem('currentUser');
    }
    
    // Dispatch event to trigger UI update in script.js
    window.dispatchEvent(new Event('authStateUpdate'));
});

export { auth, db, collection, doc, getDocs, getDoc, setDoc, addDoc, updateDoc, deleteDoc, query, where, orderBy, onSnapshot };
