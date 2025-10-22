import { initAuth, signOut, onAuthStateChanged, getCurrentUser } from './auth.js';
import { initializeSidebar } from './sidebar.js';

class WebRTCHandler {
  constructor() {
    this.peerConnection = null;
    this.dataChannel = null;
    this.localStream = null;
    this.remoteStream = null;
  }

  async initializePeerConnection() {
    this.peerConnection = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' }
      ]
    });

    // Handle ICE candidates
    this.peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        // Send the candidate to the remote peer
        console.log('New ICE candidate:', event.candidate);
      }
    };

    // Handle connection state changes
    this.peerConnection.onconnectionstatechange = () => {
      console.log('Connection state:', this.peerConnection.connectionState);
    };

    // Handle receiving remote stream
    this.peerConnection.ontrack = (event) => {
      this.remoteStream = event.streams[0];
      console.log('Received remote stream');
    };
  }

  async startLocalStream(videoEnabled = true) {
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: videoEnabled
      });
      return this.localStream;
    } catch (error) {
      console.error('Error accessing media devices:', error);
      throw error;
    }
  }

  async createOffer() {
    try {
      const offer = await this.peerConnection.createOffer();
      await this.peerConnection.setLocalDescription(offer);
      return offer;
    } catch (error) {
      console.error('Error creating offer:', error);
      throw error;
    }
  }

  async handleAnswer(answer) {
    try {
      await this.peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
    } catch (error) {
      console.error('Error handling answer:', error);
      throw error;
    }
  }

  createDataChannel(label) {
    this.dataChannel = this.peerConnection.createDataChannel(label);
    this.setupDataChannelHandlers();
    return this.dataChannel;
  }

  setupDataChannelHandlers() {
    this.dataChannel.onopen = () => {
      console.log('Data channel is open');
    };

    this.dataChannel.onmessage = (event) => {
      console.log('Received message:', event.data);
    };

    this.dataChannel.onerror = (error) => {
      console.error('Data channel error:', error);
    };

    this.dataChannel.onclose = () => {
      console.log('Data channel is closed');
    };
  }

  cleanup() {
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop());
    }
    if (this.peerConnection) {
      this.peerConnection.close();
    }
    if (this.dataChannel) {
      this.dataChannel.close();
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Firebase Authentication
  initAuth();

  // Initialize sidebar
  initializeSidebar();

  // Initialize WebRTC handler
  const webRTCHandler = new WebRTCHandler();

  // DOM Elements
  const createListenRoom = document.getElementById('createListenRoom');
  const joinListenRoom = document.getElementById('joinListenRoom');
  const startStream = document.getElementById('startStream');
  const joinStream = document.getElementById('joinStream');
  const createParty = document.getElementById('createParty');
  const joinParty = document.getElementById('joinParty');
  const streamModal = document.getElementById('streamModal');

  // Bootstrap modal instance
  const streamModalInstance = new bootstrap.Modal(streamModal);

  // Event Listeners
  createListenRoom.addEventListener('click', async () => {
    try {
      await webRTCHandler.initializePeerConnection();
      const dataChannel = webRTCHandler.createDataChannel('music');
      const offer = await webRTCHandler.createOffer();
      console.log('Created listen room with offer:', offer);
      // Here you would send the offer to the other peer
    } catch (error) {
      console.error('Error creating listen room:', error);
    }
  });

  startStream.addEventListener('click', () => {
    // Hide the modal
    streamModalInstance.hide();
    // Navigate to stream page
    window.location.href = 'stream.html';
  });

  createParty.addEventListener('click', async () => {
    try {
      await webRTCHandler.initializePeerConnection();
      const stream = await webRTCHandler.startLocalStream(true);
      const dataChannel = webRTCHandler.createDataChannel('party');
      const offer = await webRTCHandler.createOffer();
      console.log('Created party with offer:', offer);
      // Here you would send the offer to the other peer
    } catch (error) {
      console.error('Error creating party:', error);
    }
  });

  // Auth state listener
  onAuthStateChanged((user) => {
    if (!user) {
      window.location.href = '/';
    }
  });

  // Cleanup on page unload
  window.addEventListener('beforeunload', () => {
    webRTCHandler.cleanup();
  });
});