import { fetchAudioFile } from './fetchAudioFile.js';

// Audio player instance
const audioPlayer = new Audio();

// Add error listener to catch audio loading/playing issues
audioPlayer.addEventListener('error', (e) => {
  console.error('Audio playback error:', e);
});

// Get initial state from localStorage or use default
const getInitialState = () => {
  const savedState = localStorage.getItem('musicPlayerState');
  if (savedState) {
    return JSON.parse(savedState);
  }
  return {
    currentSong: {
      title: 'Select a song',
      artist: '',
      cover: 'https://images.pexels.com/photos/1626481/pexels-photo-1626481.jpeg',
      audioUrl: null
    },
    isPlaying: false,
    volume: 70,
    progress: 0
  };
};


const musicPlayerState = getInitialState();

const MUSIC_PLAYER_UPDATE = 'musicPlayerUpdate';

export async function updateMusicPlayer(song) {
  try {
    console.log('Requested song:', song.title);

    // If audioUrl already present (like user-uploaded cover), use it
    // Else fetch the file URL
    const audioUrl = song.audioUrl || await fetchAudioFile(song.title);

    if (!audioUrl) {
      throw new Error(`Audio file not found for: ${song.title}`);
    }

    musicPlayerState.currentSong = {
      ...song,
      audioUrl
    };
    musicPlayerState.isPlaying = true;

    console.log('Setting audio source:', audioUrl);
    audioPlayer.src = audioUrl;
    await audioPlayer.play();

    localStorage.setItem('musicPlayerState', JSON.stringify(musicPlayerState));

    const event = new CustomEvent(MUSIC_PLAYER_UPDATE, { detail: musicPlayerState });
    document.dispatchEvent(event);

    updatePlayerUI();
  } catch (err) {
    console.error('Failed to load audio:', err.message);
    alert(`Oops! Could not find the song: ${song.title}`);
  }
}

export function togglePlayPause() {
  musicPlayerState.isPlaying = !musicPlayerState.isPlaying;

  if (musicPlayerState.isPlaying && musicPlayerState.currentSong.audioUrl) {
    audioPlayer.play().catch(error => console.error('Playback failed:', error));
  } else {
    audioPlayer.pause();
  }

  localStorage.setItem('musicPlayerState', JSON.stringify(musicPlayerState));
  updatePlayerUI();
}

function updatePlayerUI() {
  const playerImage = document.querySelector('.music-player img');
  const playerTitle = document.querySelector('.music-player h6');
  const playerArtist = document.querySelector('.music-player small');
  const playButton = document.querySelector('.music-player .btn-primary i');

  if (playerImage && playerTitle && playerArtist && playButton) {
    playerImage.src = musicPlayerState.currentSong.cover;
    playerTitle.textContent = musicPlayerState.currentSong.title;
    playerArtist.textContent = musicPlayerState.currentSong.artist;
    playButton.className = musicPlayerState.isPlaying ? 'bi bi-pause-fill' : 'bi bi-play-fill';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  audioPlayer.volume = musicPlayerState.volume / 100;

  audioPlayer.addEventListener('timeupdate', () => {
    if (!audioPlayer.duration) return;
    const progress = (audioPlayer.currentTime / audioPlayer.duration) * 100;
    const progressBar = document.querySelector('.music-player .progress-bar');
    if (progressBar) {
      progressBar.style.width = `${progress}%`;
    }
  });

  audioPlayer.addEventListener('ended', () => {
    musicPlayerState.isPlaying = false;
    updatePlayerUI();
  });

  const playButton = document.querySelector('.music-player .btn-primary');
  if (playButton) {
    playButton.addEventListener('click', togglePlayPause);
  }

  const volumeControl = document.querySelector('.music-player .col-md-3 .progress');
  if (volumeControl) {
    volumeControl.addEventListener('click', (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const width = rect.width;
      const volume = Math.round((x / width) * 100);

      musicPlayerState.volume = volume;
      audioPlayer.volume = volume / 100;

      const volumeBar = volumeControl.querySelector('.progress-bar');
      if (volumeBar) {
        volumeBar.style.width = `${volume}%`;
      }

      localStorage.setItem('musicPlayerState', JSON.stringify(musicPlayerState));
    });
  }

  const progressControl = document.querySelector('.music-player .col-md-6 .progress');
  if (progressControl) {
    progressControl.addEventListener('click', (e) => {
      if (!audioPlayer.duration) return;

      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const width = rect.width;
      const progress = (x / width);

      audioPlayer.currentTime = audioPlayer.duration * progress;
    });
  }

  // Restore last played song
  if (musicPlayerState.currentSong.audioUrl) {
    audioPlayer.src = musicPlayerState.currentSong.audioUrl;
    if (musicPlayerState.isPlaying) {
      audioPlayer.play().catch(error => console.error('Playback failed:', error));
    }
  }

  updatePlayerUI();
});
