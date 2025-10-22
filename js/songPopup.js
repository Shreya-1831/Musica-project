import { updateMusicPlayer } from './musicPlayer.js';

export function initializeSongPopup() {
  if (!document.getElementById('songPopupModal')) {
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.id = 'songPopupModal';
    modal.tabIndex = '-1';
    modal.innerHTML = `
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Now Playing</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <div class="row">
              <div class="col-md-4">
                <img id="popupSongCover" class="img-fluid rounded mb-3" alt="Song Cover">
                <h4 id="popupSongTitle" class="mb-2 fw-bold"></h4>
                <p id="popupSongArtist" class="text-muted mb-3"></p>
                <div class="player-controls text-center">
                  <div class="d-flex justify-content-center align-items-center mb-3">
                    <button class="btn btn-link text-dark" id="prevSongBtn">
                      <i class="bi bi-skip-start-fill fs-3"></i>
                    </button>
                    <button class="btn btn-primary rounded-circle mx-3" id="playPauseBtn">
                      <i class="bi bi-play-fill fs-4"></i>
                    </button>
                    <button class="btn btn-link text-dark" id="nextSongBtn">
                      <i class="bi bi-skip-end-fill fs-3"></i>
                    </button>
                  </div>
                  <div class="progress mb-3" style="height: 4px;">
                    <div class="progress-bar bg-primary" role="progressbar" style="width: 0%"></div>
                  </div>
                  <div class="volume-control d-flex align-items-center justify-content-center">
                    <i class="bi bi-volume-up me-2"></i>
                    <input type="range" class="form-range" id="volumeControl" min="0" max="100" value="70" style="width: 100px;">
                  </div>
                </div>
              </div>
              <div class="col-md-8">
                <div class="lyrics-container p-3 border rounded" style="max-height: 400px; overflow-y: auto; background-color: #f8f9fa;">
                  <div id="songLyrics" class="text-muted lyrics-text" style="white-space: pre-wrap; font-family: 'Poppins', sans-serif; font-size: 1rem; line-height: 1.5;"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }
}

export async function fetchLyrics(songTitle) {
  try {
    const formattedTitle = songTitle.toLowerCase().replace(/\s+/g, '-');
    const paths = [
      `/lyrics/${formattedTitle}.txt`
    ];

    for (const path of paths) {
      try {
        const response = await fetch(path);
        if (response.ok) {
          const lyrics = await response.text();
          return lyrics.trim();
        }
      } catch {
        continue;
      }
    }

    return '🎶 Lyrics not available for this song.';
  } catch (error) {
    console.error('Error fetching lyrics:', error);
    return '⚠️ Could not load lyrics due to an error.';
  }
}

export async function showSongPopup(songData) {
  const modal = document.getElementById('songPopupModal');
  if (!modal) return;

  modal.querySelector('#popupSongCover').src = songData.cover;
  modal.querySelector('#popupSongTitle').textContent = songData.title;
  modal.querySelector('#popupSongArtist').textContent = songData.artist;

  const lyricsContainer = modal.querySelector('#songLyrics');
  lyricsContainer.innerHTML = `
    <div class="text-center">
      <div class="spinner-border text-primary" role="status"></div>
      <p class="mt-2">Loading lyrics...</p>
    </div>
  `;

  // 💥 SHOW MODAL RIGHT AWAY
  new bootstrap.Modal(modal).show();
  updateMusicPlayer(songData); // Keep this close to the top too

  // 🎤 Load lyrics async after showing popup
  const lyrics = await fetchLyrics(songData.title);
  lyricsContainer.textContent = lyrics;

  try {
    const res = await fetch('http://localhost:5000/analyze_lyrics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lyrics })
    });

    if (!lyrics || lyrics === '🎶 Lyrics not available for this song.') {
      console.warn("⚠️ Lyrics unavailable, skipping mood analysis");
      return;
    }

    const data = await res.json();
    const mood = data.mood || 'neutral';
    console.log('🧠 Detected mood:', mood);

    const bgMap = {
      happy: '#FFF9C4',
      sad: '#B3E5FC',
      angry: '#FFCDD2',
      chill: '#C8E6C9',
      romantic: '#F8BBD0',
      energetic: '#FFECB3',
      neutral: '#E0E0E0'
    };

    const content = modal.querySelector('.modal-content');
    if (content) {
      content.style.setProperty('background-color', bgMap[mood], 'important');
      console.log(`🎨 Background updated to ${bgMap[mood]} for mood: ${mood}`);
    } else {
      console.warn('⚠️ .modal-content not found for background update');
    }
  } catch (error) {
    console.error('🚫 Mood detection failed:', error);
  }
}
