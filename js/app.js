import { initAuth, signInWithGoogle, signOut, onAuthStateChanged } from './auth.js';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Firebase Authentication
  initAuth();

  // DOM Elements
  const signInBtn = document.getElementById('signInBtn');
  const signUpBtn = document.getElementById('signUpBtn');
  const signOutBtn = document.getElementById('signOutBtn');
  const googleAuthBtn = document.getElementById('googleAuthBtn');
  const authModal = new bootstrap.Modal(document.getElementById('authModal'));
  const authModalTitle = document.getElementById('authModalTitle');
  const authMessage = document.getElementById('authMessage');
  const startListeningBtn = document.getElementById('startListeningBtn');

  // Auth state listener
  onAuthStateChanged((user) => {
    if (user) {
      // User is signed in
      signInBtn.classList.add('d-none');
      signUpBtn.classList.add('d-none');
      signOutBtn.classList.remove('d-none');
      window.location.href = '/dashboard.html';
    } else {
      // User is signed out
      signInBtn.classList.remove('d-none');
      signUpBtn.classList.remove('d-none');
      signOutBtn.classList.add('d-none');
    }
  });

  // Event Listeners
  signInBtn.addEventListener('click', () => {
    authModalTitle.textContent = 'Sign In';
    authMessage.textContent = '';
    authModal.show();
  });

  signUpBtn.addEventListener('click', () => {
    authModalTitle.textContent = 'Sign Up';
    authMessage.textContent = '';
    authModal.show();
  });

  signOutBtn.addEventListener('click', () => {
    signOut()
      .then(() => {
        console.log('User signed out successfully');
      })
      .catch((error) => {
        console.error('Sign out error:', error);
      });
  });

  googleAuthBtn.addEventListener('click', () => {
    signInWithGoogle()
      .then(() => {
        authModal.hide();
      })
      .catch((error) => {
        authMessage.textContent = `Error: ${error.message}`;
        console.error('Google auth error:', error);
      });
  });

  startListeningBtn.addEventListener('click', () => {
    authModalTitle.textContent = 'Sign Up';
    authMessage.textContent = '';
    authModal.show();
  });
});