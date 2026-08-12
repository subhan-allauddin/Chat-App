// Enhanced Node.js Chat Server with better error handling and performance
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    },
    transports: ['websocket', 'polling'],
    pingTimeout: 60000,
    pingInterval: 25000
});

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '../')));

// Store active users and their typing status
const users = new Map();
const typingUsers = new Set();

// Rate limiting for messages
const messageRateLimit = new Map();
const MESSAGE_RATE_LIMIT = 10; // messages per minute
const RATE_LIMIT_WINDOW = 60000; // 1 minute

// Utility functions
function isRateLimited(socketId) {
    const now = Date.now();
    const userMessages = messageRateLimit.get(socketId) || [];
    
    // Remove old messages outside the window
    const recentMessages = userMessages.filter(timestamp => now - timestamp < RATE_LIMIT_WINDOW);
    messageRateLimit.set(socketId, recentMessages);
    
    return recentMessages.length >= MESSAGE_RATE_LIMIT;
}

function addMessageToRateLimit(socketId) {
    const now = Date.now();
    const userMessages = messageRateLimit.get(socketId) || [];
    userMessages.push(now);
    messageRateLimit.set(socketId, userMessages);
}

function sanitizeInput(input) {
    if (typeof input !== 'string') return '';
    return input.trim().substring(0, 500); // Limit to 500 characters
}

function getOnlineUsersCount() {
    return users.size;
}

function broadcastOnlineUsersCount() {
    io.emit('online-users-count', getOnlineUsersCount());
}

// Socket.io connection handling
io.on('connection', (socket) => {
    console.log(`New connection: ${socket.id}`);
    
    // Send current online users count
    socket.emit('online-users-count', getOnlineUsersCount());
    
    // Handle new user joining
    socket.on('new-user-joined', (name) => {
        try {
            const sanitizedName = sanitizeInput(name) || 'Anonymous';
            
            // Check if name is already taken
            const existingNames = Array.from(users.values());
            let finalName = sanitizedName;
            let counter = 1;
            
            while (existingNames.includes(finalName)) {
                finalName = `${sanitizedName}${counter}`;
                counter++;
            }
            
            users.set(socket.id, finalName);
            socket.userName = finalName;
            
            console.log(`User joined: ${finalName} (${socket.id})`);
            
            // Notify other users
            socket.broadcast.emit('user-joined', finalName);
            broadcastOnlineUsersCount();
            
            // Send welcome message to the new user
            socket.emit('system-message', {
                type: 'welcome',
                message: `Welcome to the chat, ${finalName}!`,
                timestamp: new Date().toISOString()
            });
            
        } catch (error) {
            console.error('Error handling new user:', error);
            socket.emit('error', { message: 'Failed to join chat' });
        }
    });
    
    // Handle message sending
    socket.on('send', (message) => {
        try {
            const sanitizedMessage = sanitizeInput(message);
            
            if (!sanitizedMessage) {
                socket.emit('error', { message: 'Message cannot be empty' });
                return;
            }
            
            if (!users.has(socket.id)) {
                socket.emit('error', { message: 'Please join the chat first' });
                return;
            }
            
            // Check rate limiting
            if (isRateLimited(socket.id)) {
                socket.emit('error', { message: 'Message rate limit exceeded. Please slow down.' });
                return;
            }
            
            const userName = users.get(socket.id);
            const messageData = {
                message: sanitizedMessage,
                name: userName,
                timestamp: new Date().toISOString(),
                id: `${socket.id}-${Date.now()}`
            };
            
            // Add to rate limit
            addMessageToRateLimit(socket.id);
            
            // Broadcast message to all other users
            socket.broadcast.emit('receive', messageData);
            
            console.log(`Message from ${userName}: ${sanitizedMessage}`);
            
        } catch (error) {
            console.error('Error handling message:', error);
            socket.emit('error', { message: 'Failed to send message' });
        }
    });
    
    // Handle typing indicators
    socket.on('typing', (data) => {
        try {
            if (users.has(socket.id)) {
                const userName = users.get(socket.id);
                typingUsers.add(socket.id);
                socket.broadcast.emit('typing', { name: userName });
            }
        } catch (error) {
            console.error('Error handling typing:', error);
        }
    });
    
    socket.on('stop-typing', (data) => {
        try {
            if (typingUsers.has(socket.id)) {
                typingUsers.delete(socket.id);
                socket.broadcast.emit('stop-typing', { name: users.get(socket.id) });
            }
        } catch (error) {
            console.error('Error handling stop-typing:', error);
        }
    });
    
    // Handle user disconnect
    socket.on('disconnect', (reason) => {
        try {
            const userName = users.get(socket.id);
            
            if (userName) {
                console.log(`User disconnected: ${userName} (${socket.id}) - Reason: ${reason}`);
                
                // Remove from typing users
                typingUsers.delete(socket.id);
                
                // Notify other users
                socket.broadcast.emit('left', { name: userName });
                
                // Remove user
                users.delete(socket.id);
                messageRateLimit.delete(socket.id);
                
                // Update online users count
                broadcastOnlineUsersCount();
            }
        } catch (error) {
            console.error('Error handling disconnect:', error);
        }
    });
    
    // Handle errors
    socket.on('error', (error) => {
        console.error(`Socket error for ${socket.id}:`, error);
    });
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        onlineUsers: getOnlineUsersCount(),
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});

// API endpoint to get online users
app.get('/api/users', (req, res) => {
    res.json({
        onlineUsers: getOnlineUsersCount(),
        users: Array.from(users.values())
    });
});

// Serve the main HTML file
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully');
    server.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    console.log('SIGINT received, shutting down gracefully');
    server.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});

// Start server
const PORT = process.env.PORT || 8000;
server.listen(PORT, () => {
    console.log(`🚀 Chat server running on port ${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
    console.log(`👥 Users API: http://localhost:${PORT}/api/users`);
});

// Cleanup old rate limit entries every 5 minutes
setInterval(() => {
    const now = Date.now();
    for (const [socketId, timestamps] of messageRateLimit.entries()) {
        const recentTimestamps = timestamps.filter(timestamp => now - timestamp < RATE_LIMIT_WINDOW);
        if (recentTimestamps.length === 0) {
            messageRateLimit.delete(socketId);
        } else {
            messageRateLimit.set(socketId, recentTimestamps);
        }
    }
}, 300000); // 5 minutes
