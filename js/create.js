import { initAuth, signOut, onAuthStateChanged, getCurrentUser } from './auth.js';
import { initializeSidebar } from './sidebar.js';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Firebase Authentication
  initAuth();

  // Initialize sidebar
  initializeSidebar();

  // DOM Elements
  const createPlaylistForm = document.getElementById('createPlaylistForm');
  const coverImage = document.getElementById('coverImage');
  const selectedSongs = document.getElementById('selectedSongs');
  const songCheckboxes = document.querySelectorAll('.song-item input[type="checkbox"]');

  // Handle file selection for cover image
  coverImage.addEventListener('change', (e) => {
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

      // Remove any existing preview
      const existingPreview = parent.querySelector('img');
      if (existingPreview) {
        existingPreview.remove();
      }
      parent.appendChild(preview);
    }
  });

  // Handle song selection
  songCheckboxes.forEach(checkbox => {
    checkbox.addEventListener('change', () => {
      updateSelectedSongs();
    });
  });

  function updateSelectedSongs() {
    selectedSongs.innerHTML = '';
    const selectedItems = document.querySelectorAll('.song-item input[type="checkbox"]:checked');
    
    selectedItems.forEach(item => {
      const songItem = item.closest('.song-item');
      const title = songItem.querySelector('h6').textContent;
      const artist = songItem.querySelector('small').textContent;
      const image = songItem.querySelector('img').src;

      const selectedSong = document.createElement('div');
      selectedSong.className = 'selected-song d-flex align-items-center p-2 border-bottom';
      selectedSong.innerHTML = `
        <img src="${image}" alt="${title}" class="rounded" style="width: 40px; height: 40px; object-fit: cover;">
        <div class="ms-3">
          <h6 class="mb-0">${title}</h6>
          <small class="text-muted">${artist}</small>
        </div>
        <button type="button" class="btn btn-link text-danger ms-auto remove-song">
          <i class="bi bi-x-lg"></i>
        </button>
      `;

      selectedSongs.appendChild(selectedSong);
    });
  }

  // Handle form submission
  createPlaylistForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const playlistData = {
      name: document.getElementById('playlistName').value,
      description: document.getElementById('description').value,
      privacy: document.querySelector('input[name="privacy"]:checked').value,
      coverImage: coverImage.files[0],
      songs: Array.from(document.querySelectorAll('.song-item input[type="checkbox"]:checked')).map(checkbox => {
        const songItem = checkbox.closest('.song-item');
        return {
          title: songItem.querySelector('h6').textContent,
          artist: songItem.querySelector('small').textContent,
          cover: songItem.querySelector('img').src
        };
      })
    };

    // Store playlist in localStorage for now
    const playlists = JSON.parse(localStorage.getItem('playlists') || '[]');
    playlists.push(playlistData);
    localStorage.setItem('playlists', JSON.stringify(playlists));

    // Redirect to dashboard
    window.location.href = '/dashboard.html';
  });

  // Auth state listener
  onAuthStateChanged((user) => {
    if (!user) {
      window.location.href = '/';
    }
  });

  // Sign out handler
  const signOutBtn = document.getElementById('dashboardSignOutBtn');
  signOutBtn.addEventListener('click', () => {
    signOut()
      .then(() => {
        window.location.href = '/';
      })
      .catch((error) => {
        console.error('Sign out error:', error);
      });
  });
});