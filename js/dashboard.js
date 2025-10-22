import { initAuth, signOut, onAuthStateChanged } from './auth.js';
import { updateMusicPlayer } from './musicPlayer.js';
import { handleChatInput } from './chat.js';
import { initializeSidebar } from './sidebar.js';
import { initializeSongPopup, fetchLyrics, showSongPopup } from './songPopup.js';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Firebase Authentication
  initAuth();

  // Initialize sidebar
  initializeSidebar();

  // Initialize song popup
  initializeSongPopup();

  // Add click handlers for song cards
  const songCards = document.querySelectorAll('.song-card');
  songCards.forEach(card => {
    card.addEventListener('click', () => {
      const songData = {
        title: card.querySelector('.song-title').textContent,
        artist: card.querySelector('.song-artist').textContent,
        cover: card.querySelector('.song-cover').src
      };
      showSongPopup(songData);
    });
  });

  // DOM Elements
  const dashboardSignOutBtn = document.getElementById('dashboardSignOutBtn');
  const chatLink = document.querySelector('a[href="#"].nav-link:has(.bi-chat)');
  const chatContainer = document.querySelector('.chat-container');
  const chatClose = document.querySelector('.chat-close');
  const chatForm = document.getElementById('chatForm');
  const chatMessages = document.querySelector('.chat-messages');

  // Load and display playlists
  function displayPlaylists() {
    const playlistsSection = document.querySelector('.content-body');
    const playlists = JSON.parse(localStorage.getItem('playlists') || '[]');

    if (playlists.length > 0) {
      const playlistsHTML = `
        <h2 class="section-title mt-5">Your Playlists</h2>
        <div class="song-grid">
          ${playlists.map((playlist, index) => `
            <div class="song-card">
              <div class="position-relative">
                <img src="${playlist.coverImage ? URL.createObjectURL(new Blob([playlist.coverImage])) : 'https://images.pexels.com/photos/1626481/pexels-photo-1626481.jpeg'}" 
                     alt="${playlist.name}" 
                     class="song-cover">
                <button class="btn btn-danger btn-sm position-absolute top-0 end-0 m-2 delete-playlist" data-index="${index}">
                  <i class="bi bi-trash"></i>
                </button>
              </div>
              <div class="p-3">
                <h3 class="song-title">${playlist.name}</h3>
                <p class="song-artist">${playlist.songs.length} songs</p>
              </div>
            </div>
          `).join('')}
        </div>
      `;
      playlistsSection.insertAdjacentHTML('beforeend', playlistsHTML);

      // Add delete handlers
      document.querySelectorAll('.delete-playlist').forEach(button => {
        button.addEventListener('click', (e) => {
          e.stopPropagation();
          const index = parseInt(button.dataset.index);
          const playlists = JSON.parse(localStorage.getItem('playlists') || '[]');
          playlists.splice(index, 1);
          localStorage.setItem('playlists', JSON.stringify(playlists));
          window.location.reload();
        });
      });
    }
  }

  // Display playlists on page load
  displayPlaylists();

  // Slider Elements
  const songGrid = document.querySelector('.song-grid');
  const prevButton = document.querySelector('.slide-prev');
  const nextButton = document.querySelector('.slide-next');
  const cardWidth = 274; // 250px card width + 24px gap

  // Slider Navigation
  if (prevButton && nextButton) {
    prevButton.addEventListener('click', () => {
      songGrid.scrollLeft -= cardWidth;
    });

    nextButton.addEventListener('click', () => {
      songGrid.scrollLeft += cardWidth;
    });
  }

  // Chat functionality
  if (chatLink) {
    chatLink.addEventListener('click', (e) => {
      e.preventDefault();
      chatContainer.classList.toggle('show');
    });
  }

  if (chatClose) {
    chatClose.addEventListener('click', () => {
      chatContainer.classList.remove('show');
    });
  }

  if (chatForm) {
    chatForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = chatForm.querySelector('input');
      const message = input.value.trim();
      
      if (message) {
        input.value = '';
        await handleChatInput(message, chatMessages);
      }
    });
  }

  // Auth state listener
  onAuthStateChanged((user) => {
    if (!user) {
      window.location.href = '/';
    }
  });

  // Event Listeners
  if (dashboardSignOutBtn) {
    dashboardSignOutBtn.addEventListener('click', () => {
      signOut()
        .then(() => {
          window.location.href = '/';
        })
        .catch((error) => {
          console.error('Sign out error:', error);
        });
    });
  }
});