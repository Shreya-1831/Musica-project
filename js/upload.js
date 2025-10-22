import { initAuth, signOut, onAuthStateChanged } from './auth.js';
import { handleChatInput } from './chat.js';
import { initializeSidebar } from './sidebar.js';
import { updateMusicPlayer } from './musicPlayer.js';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Firebase Authentication & sidebar
  initAuth();
  initializeSidebar();

  // DOM Elements
  const dashboardSignOutBtn = document.getElementById('dashboardSignOutBtn');
  const uploadForm = document.getElementById('uploadForm');
  const coverImage = document.getElementById('coverImage');
  const audioFileInput = document.getElementById('audioFile');

  // Chat Elements
  const chatLink = document.querySelector('a[href="#"].nav-link:has(.bi-chat)');
  const chatContainer = document.querySelector('.chat-container');
  const chatClose = document.querySelector('.chat-close');
  const chatForm = document.getElementById('chatForm');
  const chatMessages = document.querySelector('.chat-messages');

  // Update upload count in profile
  function updateUploadCount() {
    const uploadedSongs = JSON.parse(localStorage.getItem('uploadedSongs') || '[]');
    const uploadCountElements = document.querySelectorAll('.stat-number');
    uploadCountElements.forEach(element => {
      if (element.nextElementSibling?.textContent.includes('Uploaded Songs')) {
        element.textContent = uploadedSongs.length;
      }
    });
  }

  // Create blob URL from file
  function createBlobUrl(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const blob = new Blob([reader.result], { type: file.type });
        const url = URL.createObjectURL(blob);
        resolve(url);
      };
      reader.readAsArrayBuffer(file);
    });
  }

  // Chat toggle handlers
  chatLink?.addEventListener('click', (e) => {
    e.preventDefault();
    chatContainer.classList.toggle('show');
  });

  chatClose?.addEventListener('click', () => {
    chatContainer.classList.remove('show');
  });

  chatForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = chatForm.querySelector('input');
    const message = input.value.trim();
    if (message) {
      input.value = '';
      await handleChatInput(message, chatMessages);
    }
  });

  // Auth state listener
  onAuthStateChanged((user) => {
    if (!user) {
      window.location.href = '/';
    }
  });

  // Sign out
  dashboardSignOutBtn?.addEventListener('click', () => {
    signOut()
      .then(() => {
        window.location.href = '/';
      })
      .catch((error) => {
        console.error('Sign out error:', error);
      });
  });

  // Cover image preview
  coverImage?.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const parent = e.target.parentElement;
      const preview = document.createElement('img');
      preview.className = 'mt-3 rounded';
      preview.style.maxWidth = '200px';
      preview.style.maxHeight = '200px';

      const reader = new FileReader();
      reader.onload = (e) => {
        preview.src = e.target.result;
      };
      reader.readAsDataURL(file);

      const existingPreview = parent.querySelector('img');
      if (existingPreview) existingPreview.remove();
      parent.appendChild(preview);
    }
  });

  // Audio file info display
  audioFileInput?.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const parent = e.target.parentElement;
      const fileInfo = document.createElement('p');
      fileInfo.className = 'mt-3 mb-0 text-success';
      fileInfo.textContent = `Selected: ${file.name}`;

      const existingInfo = parent.querySelector('p.text-success');
      if (existingInfo) existingInfo.remove();
      parent.appendChild(fileInfo);
    }
  });

  // Handle upload form submission
  uploadForm?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const audioFile = audioFileInput.files[0];
    if (!audioFile) {
      alert('Please select an audio file');
      return;
    }

    try {
      // Generate blob URLs for audio and cover
      const audioUrl = await createBlobUrl(audioFile);
      const coverFile = coverImage.files[0];
      const coverUrl = coverFile
        ? await createBlobUrl(coverFile)
        : 'https://images.pexels.com/photos/1626481/pexels-photo-1626481.jpeg';

      // Gather song data
      const songData = {
        title: document.getElementById('title').value,
        artist: document.getElementById('artist').value,
        language: document.getElementById('language').value,
        genre: document.getElementById('genre').value,
        cover: coverUrl,
        audioUrl: audioUrl,
        uploadDate: new Date().toISOString(),
      };

      // Save song in localStorage
      const uploadedSongs = JSON.parse(localStorage.getItem('uploadedSongs') || '[]');
      uploadedSongs.push(songData);
      localStorage.setItem('uploadedSongs', JSON.stringify(uploadedSongs));

      // Update upload count UI
      updateUploadCount();

      // Play uploaded song immediately
      await updateMusicPlayer(songData);

      alert('Song uploaded successfully!');
      uploadForm.reset();

      // Remove preview and info
      const coverPreview = document.querySelector('.upload-box img');
      const fileInfo = document.querySelector('.upload-box p.text-success');
      if (coverPreview) coverPreview.remove();
      if (fileInfo) fileInfo.remove();

      // Re-bind click events for new songs if you add dynamic song cards (optional)

    } catch (error) {
      console.error('Error uploading song:', error);
      alert('Error uploading song. Please try again.');
    }
  });

  // Play song on card click
  function setupSongCardClicks() {
    document.querySelectorAll('.song-card').forEach(card => {
      card.removeEventListener('click', onSongCardClick); // avoid duplicate listeners
      card.addEventListener('click', onSongCardClick);
    });
  }

  function onSongCardClick(event) {
    const card = event.currentTarget;
    const songCover = card.querySelector('.song-cover').src;
    const songTitle = card.querySelector('.song-title').textContent;
    const songArtist = card.querySelector('.song-artist').textContent;
    const audioUrl = card.dataset.audioUrl;

    if (audioUrl) {
      updateMusicPlayer({
        title: songTitle,
        artist: songArtist,
        cover: songCover,
        audioUrl: audioUrl
      });
    }
  }

  setupSongCardClicks();

  // Initialize upload count on page load
  updateUploadCount();
});
