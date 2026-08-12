# Enhanced Real-Time Chat Application

A modern, responsive, and feature-rich real-time chat application built with Node.js, Socket.IO, and vanilla JavaScript.

## ✨ Features

### 🎨 Modern UI/UX
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile devices
- **Modern Glass-morphism Design**: Beautiful gradient backgrounds with backdrop blur effects
- **Smooth Animations**: Message slide-in animations and hover effects
- **Custom Scrollbar**: Styled scrollbar for better visual appeal

### 💬 Chat Features
- **Real-time Messaging**: Instant message delivery using Socket.IO
- **Typing Indicators**: See when other users are typing
- **Message Timestamps**: Each message shows the time it was sent
- **User Join/Leave Notifications**: Get notified when users join or leave
- **Message History**: View all messages in the current session
- **Clear Chat**: Option to clear all messages

### 🔧 Technical Features
- **Connection Status**: Visual indicator showing connection status
- **Error Handling**: Comprehensive error handling and user feedback
- **Rate Limiting**: Prevents spam with message rate limiting
- **Input Validation**: Sanitized inputs and character limits
- **Local Storage**: Remembers your username between sessions
- **Keyboard Shortcuts**: Press Enter to send messages
- **Accessibility**: ARIA labels and keyboard navigation support

### 🚀 Backend Features
- **Express.js Server**: Robust HTTP server with middleware
- **Health Check API**: Monitor server status
- **Users API**: Get online users count and list
- **Graceful Shutdown**: Proper cleanup on server shutdown
- **Memory Management**: Automatic cleanup of old data
- **Duplicate Name Handling**: Automatic name conflict resolution

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (version 14 or higher)
- npm (comes with Node.js)

### Installation Steps

1. **Navigate to the server directory:**
   ```bash
   cd nodeServer
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the server:**
   ```bash
   npm start
   ```
   
   Or for development with auto-restart:
   ```bash
   npm run dev
   ```

4. **Open your browser and go to:**
   ```
   http://localhost:8000
   ```

## 📱 Usage

1. **Enter your name** when prompted (or use the stored name from previous sessions)
2. **Start chatting** by typing messages in the input field
3. **Press Enter** or click Send to send messages
4. **See typing indicators** when other users are typing
5. **Monitor connection status** in the top-right corner
6. **Clear chat** using the Clear Chat button when needed

## 🎯 API Endpoints

- `GET /` - Main chat application
- `GET /health` - Server health check
- `GET /api/users` - Get online users information

## 🔧 Configuration

### Environment Variables
- `PORT` - Server port (default: 8000)

### Rate Limiting
- **Messages per minute**: 10 messages
- **Rate limit window**: 60 seconds
- **Message length limit**: 500 characters

## 📱 Responsive Breakpoints

- **Desktop**: 1200px and above
- **Tablet**: 768px - 1199px
- **Mobile**: 480px - 767px
- **Small Mobile**: Below 480px

## 🎨 Customization

### Colors
The app uses CSS custom properties for easy color customization. Main colors:
- Primary: `#667eea` to `#764ba2` (gradient)
- Success: `#4caf50`
- Error: `#f44336`
- Warning: `#ff9800`

### Fonts
- Primary: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif

## 🚀 Performance Features

- **WebSocket Optimization**: Efficient real-time communication
- **Memory Management**: Automatic cleanup of old rate limit data
- **Connection Pooling**: Optimized Socket.IO configuration
- **Static File Serving**: Express serves static files efficiently

## 🔒 Security Features

- **Input Sanitization**: All user inputs are sanitized
- **Rate Limiting**: Prevents spam and abuse
- **CORS Configuration**: Configurable cross-origin resource sharing
- **Error Handling**: Secure error messages without sensitive data

## 🐛 Troubleshooting

### Common Issues

1. **Connection Failed**
   - Ensure the server is running on port 8000
   - Check firewall settings
   - Verify no other application is using port 8000

2. **Messages Not Sending**
   - Check connection status indicator
   - Refresh the page and try again
   - Check browser console for errors

3. **Styling Issues**
   - Clear browser cache
   - Ensure CSS file is loading correctly
   - Check for JavaScript errors in console

## 📈 Future Enhancements

- [ ] Message persistence with database
- [ ] User authentication
- [ ] Private messaging
- [ ] File sharing
- [ ] Emoji support
- [ ] Message reactions
- [ ] User avatars
- [ ] Chat rooms
- [ ] Message search
- [ ] Push notifications

## 🤝 Contributing

Feel free to contribute to this project by:
1. Reporting bugs
2. Suggesting new features
3. Submitting pull requests
4. Improving documentation

## 📄 License

This project is licensed under the ISC License.

---

**Enjoy your enhanced chat experience! 🎉**
