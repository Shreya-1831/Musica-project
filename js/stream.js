import { initAuth, getCurrentUser } from './auth.js';
import { initializeSidebar } from './sidebar.js';

class StreamHandler {
  constructor() {
    this.stream = null;
    this.isVideoEnabled = true;
    this.isAudioEnabled = true;
    this.viewerCount = 0;
    
    // DOM Elements
    this.videoElement = document.getElementById('localVideo');
    this.toggleVideoBtn = document.getElementById('toggleVideo');
    this.toggleAudioBtn = document.getElementById('toggleAudio');
    this.endStreamBtn = document.getElementById('endStream');
    this.viewerCountElement = document.getElementById('viewerCount');
    this.commentsSection = document.querySelector('.comments-section');
    this.commentsToggle = document.querySelector('.comments-toggle');
    this.commentsContainer = document.querySelector('.comments-container');
    this.commentForm = document.getElementById('commentForm');

    this.initializeEventListeners();
  }

  async startStream() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      
      this.videoElement.srcObject = this.stream;
      this.updateViewerCount(1); // Initialize with 1 viewer (the streamer)
    } catch (error) {
      console.error('Error accessing media devices:', error);
      alert('Unable to access camera or microphone. Please check your permissions.');
    }
  }

  initializeEventListeners() {
    // Video toggle
    this.toggleVideoBtn.addEventListener('click', () => {
      this.isVideoEnabled = !this.isVideoEnabled;
      this.stream.getVideoTracks().forEach(track => {
        track.enabled = this.isVideoEnabled;
      });
      this.toggleVideoBtn.classList.toggle('active');
      this.toggleVideoBtn.innerHTML = this.isVideoEnabled ? 
        '<i class="bi bi-camera-video-fill"></i>' : 
        '<i class="bi bi-camera-video-off-fill"></i>';
    });

    // Audio toggle
    this.toggleAudioBtn.addEventListener('click', () => {
      this.isAudioEnabled = !this.isAudioEnabled;
      this.stream.getAudioTracks().forEach(track => {
        track.enabled = this.isAudioEnabled;
      });
      this.toggleAudioBtn.classList.toggle('active');
      this.toggleAudioBtn.innerHTML = this.isAudioEnabled ? 
        '<i class="bi bi-mic-fill"></i>' : 
        '<i class="bi bi-mic-mute-fill"></i>';
    });

    // End stream
    this.endStreamBtn.addEventListener('click', () => {
      if (confirm('Are you sure you want to end the stream?')) {
        this.endStream();
        window.location.href = 'collab.html';
      }
    });

    // Comments toggle
    this.commentsToggle.addEventListener('click', () => {
      this.commentsSection.classList.toggle('show');
    });

    // Comment form
    this.commentForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = this.commentForm.querySelector('input');
      const message = input.value.trim();
      
      if (message) {
        this.addComment(message);
        input.value = '';
      }
    });
  }

  updateViewerCount(count) {
    this.viewerCount = count;
    this.viewerCountElement.textContent = count;
  }

  addComment(message) {
    const user = getCurrentUser();
    const commentElement = document.createElement('div');
    commentElement.className = 'comment';
    commentElement.innerHTML = `
      <div class="d-flex align-items-center gap-2 mb-2">
        <img src="${user.photoURL || 'https://images.pexels.com/photos/1105666/pexels-photo-1105666.jpeg'}" 
             alt="${user.displayName}" 
             class="rounded-circle"
             width="24" height="24">
        <strong>${user.displayName || 'User'}</strong>
      </div>
      <p class="mb-0">${message}</p>
    `;
    
    this.commentsContainer.appendChild(commentElement);
    this.commentsContainer.scrollTop = this.commentsContainer.scrollHeight;
  }

  endStream() {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.videoElement.srcObject = null;
    }
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  // Initialize Firebase Authentication
  initAuth();

  // Initialize sidebar
  initializeSidebar();

  // Initialize stream handler
  const streamHandler = new StreamHandler();
  await streamHandler.startStream();

  // Cleanup on page unload
  window.addEventListener('beforeunload', () => {
    streamHandler.endStream();
  });
});