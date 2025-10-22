import { initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged as firebaseOnAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCog-9I92K9nJEk3q4nkiThikDfIj_Jk7c",
  authDomain: "musica-d70e1.firebaseapp.com",
  projectId: "musica-d70e1",
  storageBucket: "musica-d70e1.firebasestorage.app",
  messagingSenderId: "441626349187",
  appId: "1:441626349187:web:cd053721bea71008f015b6",
  measurementId: "G-W6TQ7M7SFG"
};

// Initialize Firebase
let app;
let auth;
let googleProvider;

export function initAuth() {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    googleProvider = new GoogleAuthProvider();
    
    // Configure Google Auth provider
    googleProvider.setCustomParameters({
      prompt: 'select_account'
    });
    
    // Update user avatar when auth state changes
    onAuthStateChanged((user) => {
      if (user) {
        updateUserAvatar(user);
      }
    });
    
    console.log('Firebase Auth initialized successfully');
    return true;
  } catch (error) {
    console.error('Error initializing Firebase Auth:', error);
    return false;
  }
}

function updateUserAvatar(user) {
  const avatarElements = document.querySelectorAll('.user-avatar');
  const defaultAvatar = 'https://images.pexels.com/photos/1105666/pexels-photo-1105666.jpeg';
  
  avatarElements.forEach(avatar => {
    avatar.src = user.photoURL || defaultAvatar;
    avatar.alt = user.displayName || 'User';
  });
}

export function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider)
    .then((result) => {
      // This gives you a Google Access Token
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const token = credential.accessToken;
      
      // The signed-in user info
      const user = result.user;
      updateUserAvatar(user);
      console.log('Google Sign In successful');
      return user;
    })
    .catch((error) => {
      throw error;
    });
}

export function signOut() {
  return firebaseSignOut(auth);
}

export function onAuthStateChanged(callback) {
  return firebaseOnAuthStateChanged(auth, callback);
}

export function getCurrentUser() {
  return auth.currentUser;
}