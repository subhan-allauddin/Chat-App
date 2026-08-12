// Enhanced Chat Application with better UX and error handling
class ChatApp {
  constructor() {
    this.socket = null;
    this.userName = '';
    this.isConnected = false;
    this.typingTimeout = null;
    this.isTyping = false;
    
    this.initializeElements();
    this.initializeSocket();
    this.setupEventListeners();
    this.getUserName();
  }

  initializeElements() {
    this.form = document.getElementById('send-container');
    this.messageInput = document.getElementById('messageInp');
    this.messageContainer = document.getElementById('messageContainer');
    this.clearChatBtn = document.getElementById('clearChatBtn');
    this.connectionStatus = document.getElementById('connectionStatus');
    this.loadingIndicator = document.getElementById('loadingIndicator');
  }

  initializeSocket() {
    try {
      this.socket = io("http://localhost:8000", {
        transports: ['websocket', 'polling'],
        timeout: 20000,
        forceNew: true
      });

      this.setupSocketListeners();
    } catch (error) {
      console.error('Failed to initialize socket:', error);
      this.updateConnectionStatus(false, 'Connection failed');
    }
  }

  setupSocketListeners() {
    // Connection events
    this.socket.on('connect', () => {
      this.isConnected = true;
      this.updateConnectionStatus(true, 'Connected');
      console.log('Connected to server');
    });

    this.socket.on('disconnect', () => {
      this.isConnected = false;
      this.updateConnectionStatus(false, 'Disconnected');
      console.log('Disconnected from server');
    });

    this.socket.on('connect_error', (error) => {
      this.isConnected = false;
      this.updateConnectionStatus(false, 'Connection error');
      console.error('Connection error:', error);
    });

    // Chat events
    this.socket.on('user-joined', (name) => {
      this.appendSystemMessage(`${name} joined the chat`);
    });

    this.socket.on('receive', (data) => {
      this.appendMessage(`${data.name}: ${data.message}`, 'left');
    });

    this.socket.on('left', (data) => {
      this.appendSystemMessage(`${data.name} left the chat`);
    });

    this.socket.on('typing', (data) => {
      this.showTypingIndicator(data.name);
    });

    this.socket.on('stop-typing', (data) => {
      this.hideTypingIndicator();
    });
  }

  setupEventListeners() {
    // Form submission
    this.form.addEventListener("submit", (e) => {
      e.preventDefault();
      this.sendMessage();
    });

    // Typing indicators
    this.messageInput.addEventListener('input', () => {
      this.handleTyping();
    });

    this.messageInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.sendMessage();
      }
    });

    // Clear chat
    this.clearChatBtn.addEventListener('click', () => {
      this.clearChat();
    });

    // Auto-scroll to bottom when new messages arrive
    this.messageContainer.addEventListener('DOMNodeInserted', () => {
      this.scrollToBottom();
    });

    // Handle page visibility changes
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.socket?.emit('stop-typing', { name: this.userName });
      }
    });

    // Handle beforeunload
    window.addEventListener('beforeunload', () => {
      this.socket?.emit('stop-typing', { name: this.userName });
    });
  }

  getUserName() {
    const storedName = localStorage.getItem('chatUserName');
    if (storedName) {
      this.userName = storedName;
      this.joinChat();
    } else {
      this.userName = prompt("Enter Your Name To Join") || "Anonymous";
      if (this.userName) {
        localStorage.setItem('chatUserName', this.userName);
        this.joinChat();
      }
    }
  }

  joinChat() {
    if (this.socket && this.userName) {
      this.socket.emit('new-user-joined', this.userName);
    }
  }

  sendMessage() {
    const message = this.messageInput.value.trim();
    
    if (!message) return;
    
    if (!this.isConnected) {
      this.showNotification('Not connected to server', 'error');
      return;
    }

    if (message.length > 500) {
      this.showNotification('Message too long (max 500 characters)', 'error');
      return;
    }

    // Add user's message immediately for better UX
    this.appendMessage(`You: ${message}`, 'right');
    
    // Send to server
    this.socket.emit("send", message);
    
    // Clear input and stop typing indicator
    this.messageInput.value = "";
    this.socket.emit('stop-typing', { name: this.userName });
    this.isTyping = false;
    
    // Focus back to input
    this.messageInput.focus();
  }

  handleTyping() {
    if (!this.isConnected || this.isTyping) return;

    this.isTyping = true;
    this.socket.emit('typing', { name: this.userName });

    // Clear existing timeout
    if (this.typingTimeout) {
      clearTimeout(this.typingTimeout);
    }

    // Stop typing after 2 seconds of inactivity
    this.typingTimeout = setTimeout(() => {
      this.socket.emit('stop-typing', { name: this.userName });
      this.isTyping = false;
    }, 2000);
  }

  appendMessage(message, position) {
    const messageElement = document.createElement('div');
    messageElement.className = `message ${position}`;
    
    // Add timestamp
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    messageElement.innerHTML = `
      <div class="message-content">${this.escapeHtml(message)}</div>
      <div class="message-time">${timestamp}</div>
    `;
    
    this.messageContainer.appendChild(messageElement);
    this.scrollToBottom();
  }

  appendSystemMessage(message) {
    const messageElement = document.createElement('div');
    messageElement.className = 'message system';
    messageElement.textContent = message;
    this.messageContainer.appendChild(messageElement);
    this.scrollToBottom();
  }

  showTypingIndicator(name) {
    // Remove existing typing indicator
    this.hideTypingIndicator();
    
    const typingElement = document.createElement('div');
    typingElement.className = 'typing-indicator';
    typingElement.id = 'typing-indicator';
    typingElement.innerHTML = `
      <span>${name} is typing</span>
      <div class="typing-dots">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    `;
    
    this.messageContainer.appendChild(typingElement);
    this.scrollToBottom();
  }

  hideTypingIndicator() {
    const existingIndicator = document.getElementById('typing-indicator');
    if (existingIndicator) {
      existingIndicator.remove();
    }
  }

  clearChat() {
    if (confirm('Are you sure you want to clear all messages?')) {
      this.messageContainer.innerHTML = '';
      this.hideTypingIndicator();
      this.showNotification('Chat cleared', 'success');
    }
  }

  scrollToBottom() {
    this.messageContainer.scrollTop = this.messageContainer.scrollHeight;
  }

  updateConnectionStatus(connected, message) {
    this.connectionStatus.textContent = message;
    this.connectionStatus.className = `connection-status ${connected ? 'connected' : 'disconnected'}`;
  }

  showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 80px;
      right: 20px;
      background: ${type === 'error' ? '#f44336' : type === 'success' ? '#4caf50' : '#2196f3'};
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      z-index: 1001;
      animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
      notification.remove();
    }, 3000);
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Initialize the chat app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new ChatApp();
});

// Handle service worker registration for better performance (optional)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    // Service worker can be added here for offline functionality
  });
}
