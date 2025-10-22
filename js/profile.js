import { initAuth, getCurrentUser, onAuthStateChanged } from './auth.js';
import { initializeSidebar } from './sidebar.js';
import { updateMusicPlayer } from './musicPlayer.js';
import { initializeSongPopup, fetchLyrics, showSongPopup } from './songPopup.js';


document.addEventListener('DOMContentLoaded', () => {
  // Initialize Firebase Authentication
  initAuth();

  // Initialize sidebar
  initializeSidebar();

  // Initialize song popup
  initializeSongPopup();

  // Display uploaded songs
  function displayUploadedSongs() {
    const uploadedSongsGrid = document.getElementById('uploadedSongsGrid');
    const uploadedSongs = JSON.parse(localStorage.getItem('uploadedSongs') || '[]');

    if (uploadedSongsGrid) {
      uploadedSongsGrid.innerHTML = uploadedSongs.map((song, index) => `
        <div class="song-card">
          <div class="position-relative">
            <img src="${song.coverImage ? URL.createObjectURL(new Blob([song.coverImage])) : 'https://images.pexels.com/photos/1626481/pexels-photo-1626481.jpeg'}" 
                 alt="${song.title}" 
                 class="song-cover">
            <button class="btn btn-danger btn-sm position-absolute top-0 end-0 m-2 delete-song" data-index="${index}">
              <i class="bi bi-trash"></i>
            </button>
          </div>
          <div class="p-3">
            <h3 class="song-title">${song.title}</h3>
            <p class="song-artist">${song.artist}</p>
          </div>
        </div>
      `).join('');

      // Add click handlers
      document.querySelectorAll('.song-card').forEach(card => {
        card.addEventListener('click', async (e) => {
          // Don't trigger if clicking delete button
          if (e.target.closest('.delete-song')) return;

          const title = card.querySelector('.song-title').textContent;
          const artist = card.querySelector('.song-artist').textContent;
          const cover = card.querySelector('.song-cover').src;

          const modal = document.getElementById('songPopupModal');
          if (modal) {
            // Update modal content
            modal.querySelector('#popupSongCover').src = cover;
            modal.querySelector('#popupSongTitle').textContent = title;
            modal.querySelector('#popupSongArtist').textContent = artist;

            // Fetch and display lyrics
            const lyrics = await fetchLyrics(title);
            modal.querySelector('#songLyrics').textContent = lyrics;

            // Update music player
            updateMusicPlayer({
              title,
              artist,
              cover
            });

            // Show modal
            const modalInstance = new bootstrap.Modal(modal);
            modalInstance.show();
          }
        });
      });

      // Add delete handlers
      document.querySelectorAll('.delete-song').forEach(button => {
        button.addEventListener('click', (e) => {
          e.stopPropagation();
          const index = parseInt(button.dataset.index);
          const uploadedSongs = JSON.parse(localStorage.getItem('uploadedSongs') || '[]');
          uploadedSongs.splice(index, 1);
          localStorage.setItem('uploadedSongs', JSON.stringify(uploadedSongs));
          displayUploadedSongs();
        });
      });

      // Update upload count in stats
      const uploadCountElement = document.querySelector('.stat-number');
      if (uploadCountElement) {
        uploadCountElement.textContent = uploadedSongs.length;
      }
    }
  }

  // Auth state listener
  onAuthStateChanged((user) => {
    if (!user) {
      window.location.href = '/';
    } else {
      // Update profile information
      document.getElementById('profileName').textContent = user.displayName || 'User';
      document.getElementById('profileEmail').textContent = user.email;
      if (user.photoURL) {
        document.getElementById('profileImage').src = user.photoURL;
      }
      
      // Display uploaded songs
      displayUploadedSongs();
    }
  });

  // Initialize listening activity chart with weekly data
  const ctx = document.getElementById('listeningChart').getContext('2d');
  
  // Get last 12 weeks
  const labels = Array.from({length: 12}, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - ((11 - i) * 7));
    return `Week ${i + 1}`;
  });

  // Generate realistic weekly listening data
  const generateListeningData = () => {
    return labels.map(() => {
      return Math.round((5 + Math.random() * 10) * 10) / 10;
    });
  };

  // Create gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, 400);
  gradient.addColorStop(0, 'rgba(138, 79, 255, 0.3)');
  gradient.addColorStop(1, 'rgba(138, 79, 255, 0)');

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: 'Hours Listened',
        data: generateListeningData(),
        borderColor: '#8a4fff',
        backgroundColor: gradient,
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#8a4fff',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          titleColor: '#333',
          bodyColor: '#666',
          bodyFont: {
            size: 14
          },
          titleFont: {
            size: 16,
            weight: 'bold'
          },
          padding: 12,
          borderColor: 'rgba(138, 79, 255, 0.1)',
          borderWidth: 1,
          displayColors: false,
          callbacks: {
            label: function(context) {
              return `${context.parsed.y} hours listened`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: 'rgba(0, 0, 0, 0.05)',
            drawBorder: false
          },
          ticks: {
            padding: 10,
            color: '#666',
            font: {
              size: 12
            },
            callback: function(value) {
              return value + 'h';
            }
          }
        },
        x: {
          grid: {
            display: false
          },
          ticks: {
            color: '#666',
            font: {
              size: 12
            }
          }
        }
      },
      interaction: {
        intersect: false,
        mode: 'index'
      }
    }
  });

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