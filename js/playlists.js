import { initAuth, signOut, onAuthStateChanged, getCurrentUser } from './auth.js';
import { updateMusicPlayer } from './musicPlayer.js';
import { handleChatInput } from './chat.js';
import { initializeSidebar } from './sidebar.js';
import { initializeSongPopup, fetchLyrics, showSongPopup } from './songPopup.js';


// Language categories
const languages = [
    { id: 'tamil', name: 'Tamil', cover: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=300&h=300&fit=crop' },
    { id: 'english', name: 'English', cover: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop' },
    { id: 'hindi', name: 'Hindi', cover: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&h=300&fit=crop' }
];

// Genres for each language
const genres = {
    tamil: [
        { id: 'romance', name: 'Romance', songs: [
            { id: 't1', title: "Kannazhaga", artist: "Dhibu Ninan Thomas", cover: "https://images.unsplash.com/photo-1485579149621-3123dd979885?w=300&h=300&fit=crop", audio: "/audio/kannazhaga.mp3" },
            { id: 't2', title: "Thalli Pogathey", artist: "A.R. Rahman", cover: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=300&h=300&fit=crop", audio: "/audio/thalli-pogathey.mp3" }
        ]},
        { id: 'folk', name: 'Folk', songs: [
            { id: 't3', title: "Otha Solala", artist: "Yuvan Shankar Raja", cover: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=300&h=300&fit=crop", audio: "/audio/otha-solala.mp3" },
            { id: 't4', title: "Sengarattan Paaraiyula", artist: "Santhosh Narayanan", cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&h=300&fit=crop", audio: "/audio/sengarattan.mp3" }
        ]},
        { id: 'breakup', name: 'Breakup', songs: [
            { id: 't5', title: "Ennodu Nee Irundhaal", artist: "A.R. Rahman", cover: "https://images.unsplash.com/photo-1494232410401-ad00d5433cfa?w=300&h=300&fit=crop", audio: "/audio/ennodu-nee-irundhaal.mp3" },
            { id: 't6', title: "Kadhal En Kadhal", artist: "Yuvan Shankar Raja", cover: "https://images.unsplash.com/photo-1504898770365-14faca6a7320?w=300&h=300&fit=crop", audio: "/audio/kadhal-en-kadhal.mp3" }
        ]}
    ],
    english: [
        { id: 'romance', name: 'Romance', songs: [
            { id: 'e1', title: "Perfect", artist: "Ed Sheeran", cover: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=300&h=300&fit=crop", audio: "/audio/perfect.mp3" },
            { id: 'e2', title: "All of Me", artist: "John Legend", cover: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=300&h=300&fit=crop", audio: "/audio/all-of-me.mp3" }
        ]},
        { id: 'pop', name: 'Pop', songs: [
            { id: 'e3', title: "Blinding Lights", artist: "The Weeknd", cover: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop", audio: "/audio/blinding-lights.mp3" },
            { id: 'e4', title: "As It Was", artist: "Harry Styles", cover: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=300&h=300&fit=crop", audio: "/audio/as-it-was.mp3" }
        ]},
        { id: 'breakup', name: 'Breakup', songs: [
            { id: 'e5', title: "Someone Like You", artist: "Adele", cover: "https://images.unsplash.com/photo-1494232410401-ad00d5433cfa?w=300&h=300&fit=crop", audio: "/audio/someone-like-you.mp3" },
            { id: 'e6', title: "We Don't Talk Anymore", artist: "Charlie Puth", cover: "https://images.unsplash.com/photo-1504898770365-14faca6a7320?w=300&h=300&fit=crop", audio: "/audio/we-don't-talk-anymore.mp3" }
        ]}
    ],
    hindi: [
        { id: 'romance', name: 'Romance', songs: [
            { id: 'h1', title: "Tum Hi Ho", artist: "Arijit Singh", cover: "https://images.unsplash.com/photo-1485579149621-3123dd979885?w=300&h=300&fit=crop", audio: "/audio/tum-hi-ho.mp3" },
            { id: 'h2', title: "Kesariya", artist: "Arijit Singh", cover: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=300&h=300&fit=crop", audio: "/audio/kesariya.mp3" }
        ]},
        { id: 'folk', name: 'Folk', songs: [
            { id: 'h3', title: "Genda Phool", artist: "Badshah", cover: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=300&h=300&fit=crop", audio: "/audio/genda-phool.mp3" },
            { id: 'h4', title: "Dholida", artist: "Udit Narayan", cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&h=300&fit=crop", audio: "/audio/dholida.mp3" }
        ]},
        { id: 'breakup', name: 'Breakup', songs: [
            { id: 'h5', title: "Channa Mereya", artist: "Arijit Singh", cover: "https://images.unsplash.com/photo-1494232410401-ad00d5433cfa?w=300&h=300&fit=crop", audio: "/audio/channa-mereya.mp3" },
            { id: 'h6', title: "Kabira", artist: "Pritam", cover: "https://images.unsplash.com/photo-1504898770365-14faca6a7320?w=300&h=300&fit=crop", audio: "/audio/kabira.mp3" }
        ]}
    ]
};

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Firebase Authentication
    initAuth();

    // Initialize sidebar
    initializeSidebar();

    // Initialize song popup
    initializeSongPopup();

    // Auth state listener
    onAuthStateChanged((user) => {
        if (!user) {
            window.location.href = '/';
        }
    });

    // Sign out function
    const handleSignOut = () => {
        signOut()
            .then(() => {
                window.location.href = '/';
            })
            .catch((error) => {
                console.error('Sign out error:', error);
            });
    };

    // Event Listeners
    const dashboardSignOutBtn = document.getElementById('dashboardSignOutBtn');
    const profileSignOutBtn = document.getElementById('profileSignOutBtn');
    dashboardSignOutBtn?.addEventListener('click', handleSignOut);
    profileSignOutBtn?.addEventListener('click', handleSignOut);

    // Chat functionality
    const chatLink = document.querySelector('a[href="#"].nav-link:has(.bi-chat)');
    const chatContainer = document.querySelector('.chat-container');
    const chatClose = document.querySelector('.chat-close');
    const chatForm = document.getElementById('chatForm');
    const chatMessages = document.querySelector('.chat-messages');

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
});

// Show genres for selected language
function showGenres(languageId) {
    const mainContentTitle = document.querySelector('.section-title');
    const songsGrid = document.querySelector('.song-grid');
    
    mainContentTitle.textContent = `${languages.find(l => l.id === languageId).name} - Select Genre`;
    songsGrid.innerHTML = '';
    
    genres[languageId].forEach(genre => {
        const genreCard = document.createElement('div');
        genreCard.className = 'song-card';
        genreCard.innerHTML = `
            <img src="${genre.songs[0].cover}" alt="${genre.name}" class="song-cover">
            <div class="p-3">
                <h3 class="song-title">${genre.name}</h3>
            </div>
        `;
        genreCard.addEventListener('click', () => showGenreSongs(languageId, genre.id));
        songsGrid.appendChild(genreCard);
    });
}

// Show songs for selected genre
function showGenreSongs(languageId, genreId) {
    const mainContentTitle = document.querySelector('.section-title');
    const songsGrid = document.querySelector('.song-grid');
    const genre = genres[languageId].find(g => g.id === genreId);
    
    mainContentTitle.textContent = `${languages.find(l => l.id === languageId).name} - ${genre.name}`;
    songsGrid.innerHTML = '';
    
    genre.songs.forEach(song => {
        const songCard = document.createElement('div');
        songCard.className = 'song-card';
        songCard.dataset.songId = song.id;
        songCard.innerHTML = `
            <img src="${song.cover}" alt="${song.title}" class="song-cover">
            <div class="p-3">
                <h3 class="song-title">${song.title}</h3>
                <p class="song-artist">${song.artist}</p>
            </div>
        `;

        // Add click handler for song popup
        songCard.addEventListener('click', async () => {
            const modal = document.getElementById('songPopupModal');
            if (modal) {
                // Update modal content
                modal.querySelector('#popupSongCover').src = song.cover;
                modal.querySelector('#popupSongTitle').textContent = song.title;
                modal.querySelector('#popupSongArtist').textContent = song.artist;

                // Fetch and display lyrics
                const lyrics = await fetchLyrics(song.title);
                modal.querySelector('#songLyrics').textContent = lyrics;

                // Update music player
                updateMusicPlayer({
                    title: song.title,
                    artist: song.artist,
                    cover: song.cover,
                    audioUrl: song.audio
                });

                // Show modal
                const modalInstance = new bootstrap.Modal(modal);
                modalInstance.show();
            }
        });

        songsGrid.appendChild(songCard);
    });
}

// Make functions available globally
window.showGenres = showGenres;
window.showGenreSongs = showGenreSongs;