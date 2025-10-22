import { GoogleGenerativeAI } from "@google/generative-ai";
import { updateMusicPlayer } from './musicPlayer.js';

const genAI = new GoogleGenerativeAI("AIzaSyBayvNtOVz-ZYNmw7I9hXqwgfYF_QeiwDc");
const spotifyClientId = "0fdd28f097c64ef6abdd97406ab29dab";
const spotifyClientSecret = "be2dc611ff6042989eadc509867dd097";

let spotifyToken = null;

async function getSpotifyToken() {
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': 'Basic ' + btoa(spotifyClientId + ':' + spotifyClientSecret)
    },
    body: 'grant_type=client_credentials'
  });
  
  const data = await response.json();
  return data.access_token;
}

async function searchSpotifySong(query) {
  if (!spotifyToken) {
    spotifyToken = await getSpotifyToken();
  }

  let response = await fetch(`https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track&limit=1`, {
    headers: {
      'Authorization': `Bearer ${spotifyToken}`
    }
  });

  if (response.status === 401) { // Token expired, refresh and retry
    spotifyToken = await getSpotifyToken();
    response = await fetch(`https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track&limit=1`, {
      headers: {
        'Authorization': `Bearer ${spotifyToken}`
      }
    });
  }

  const data = await response.json();
  if (data.tracks && data.tracks.items.length > 0) {
    const track = data.tracks.items[0];
    return {
      title: track.name,
      artist: track.artists[0].name,
      cover: track.album.images[0].url
    };
  }
  return null;
}

async function generateResponse(userInput) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    
    const prompt = `As a music expert, recommend a song based on this input: "${userInput}". 
      Respond in this exact format:
      SONG: <song name>
      ARTIST: <artist name>
      REASON: <brief reason for recommendation>`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text().trim();

    // Improved parsing (more robust)
    const songMatch = text.match(/SONG:\s*(.+)/i);
    const artistMatch = text.match(/ARTIST:\s*(.+)/i);
    const reasonMatch = text.match(/REASON:\s*(.+)/i);
    
    if (!songMatch || !artistMatch || !reasonMatch) {
      throw new Error('Invalid AI response format');
    }
    
    return {
      song: songMatch[1].trim(),
      artist: artistMatch[1].trim(),
      reason: reasonMatch[1].trim()
    };
  } catch (error) {
    console.error('AI Generation error:', error);
    throw error;
  }
}

export async function handleChatInput(userInput, chatMessages) {
  try {
    // Add user message
    chatMessages.insertAdjacentHTML('beforeend', `
      <div class="chat-message user-message">
        <div class="message-content">${userInput}</div>
      </div>
    `);

    // Show typing indicator
    chatMessages.insertAdjacentHTML('beforeend', `
      <div class="chat-message bot-message typing">
        <div class="typing-indicator">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    `);

    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // Get AI recommendation
    const recommendation = await generateResponse(userInput);
    
    // Remove typing indicator
    const typingIndicator = chatMessages.querySelector('.typing');
    if (typingIndicator) {
      typingIndicator.remove();
    }

    // Search for the song on Spotify
    const songDetails = await searchSpotifySong(`${recommendation.song} ${recommendation.artist}`);

    // Add bot response
    chatMessages.insertAdjacentHTML('beforeend', `
      <div class="chat-message bot-message">
        <div class="message-content">
          <p>I recommend: <strong>${recommendation.song}</strong> by ${recommendation.artist}</p>
          <p>${recommendation.reason}</p>
          ${songDetails ? `
            <button class="btn btn-primary btn-sm mt-2 play-recommendation" data-song='${JSON.stringify(songDetails)}'>
              <i class="bi bi-play-fill"></i> Play
            </button>
          ` : ''}
        </div>
      </div>
    `);

    // Safely add click handler
    const playButton = chatMessages.querySelector('.play-recommendation:last-child');
    if (playButton) {
      playButton.addEventListener('click', (e) => {
        const button = e.target.closest('.play-recommendation');
        if (button) {
          const songData = JSON.parse(button.dataset.song);
          updateMusicPlayer(songData);
        }
      });
    }

    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;

  } catch (error) {
    console.error('Chat error:', error);
    chatMessages.insertAdjacentHTML('beforeend', `
      <div class="chat-message bot-message">
        <div class="message-content error">Sorry, I encountered an error. Please try again.</div>
      </div>
    `);
  }
}
