import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/messaging';
import 'firebase/compat/firestore';

const firebaseConfig = {
    apiKey: "AIzaSyAoLBze8FSRcAAmNGwVyy83xJ5PfV2xEVA",
    authDomain: "servicesaver-ai.firebaseapp.com",
    projectId: "servicesaver-ai",
    storageBucket: "servicesaver-ai.firebasestorage.app",
    messagingSenderId: "973978973257",
    appId: "1:973978973257:web:e69c5e95b649a55a16fb98"
};

// Initialize Firebase
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
    console.log('Firebase initialized with config:', firebaseConfig);
} else {
    firebase.app(); // if already initialized, use that one
    console.log('Firebase already initialized');
}

// Initialize services with error handling
const messaging = firebase.messaging();
const auth = firebase.auth();
const firestore = firebase.firestore();
const db = firebase.firestore();

// Configure Firestore settings
db.settings({
    cacheSizeBytes: firebase.firestore.CACHE_SIZE_UNLIMITED,
    ignoreUndefinedProperties: true
});

// Correct the environment variable handling for Firebase mode
const USE_LOCAL_FIREBASE = process.env.REACT_APP_USE_LOCAL_FIREBASE === "true";

if (USE_LOCAL_FIREBASE) {
    console.log("Using local Firebase emulator...");
    db.useEmulator("localhost", 8082);
    auth.useEmulator("http://localhost:9099");
} else {
    console.log("Using cloud Firebase...");
}

// Enable offline persistence (optional)
try {
    db.enablePersistence({ synchronizeTabs: true })
        .catch((err) => {
            if (err.code === 'failed-precondition') {
                console.warn('Firestore persistence failed: Multiple tabs open');
            } else if (err.code === 'unimplemented') {
                console.warn('Firestore persistence not available');
            }
        });
} catch (err) {
    console.warn('Firestore persistence setup failed:', err);
}

async function getFCMToken()
{
    try {
        // For web, we don't need VAPID key for basic FCM functionality
        return await messaging.getToken();
    } catch (error) {
        console.error('Error getting FCM token:', error);
        return null;
    }
}

export { firebase, auth, messaging, firestore, db, getFCMToken };