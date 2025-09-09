const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const multer = require('multer');
const QRCode = require('qrcode');
const bonjour = require('bonjour')();
const os = require('os');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('uploads'));

// File upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp|mp4|avi|mov|pdf|txt/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only images, videos, and documents are allowed!'));
    }
  }
});

// Create uploads directory
const fs = require('fs');
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

// Aura identity generator
const auraColors = [
  'crimson', 'azure', 'emerald', 'golden', 'violet', 'silver', 'coral', 'indigo',
  'jade', 'ruby', 'sapphire', 'amber', 'rose', 'teal', 'bronze', 'pearl'
];

const auraNames = [
  'flame', 'wave', 'storm', 'breeze', 'spark', 'shadow', 'light', 'mist',
  'thunder', 'whisper', 'echo', 'glow', 'pulse', 'drift', 'vortex', 'prism'
];

const auraEmojis = [
  '🔥', '🌊', '⚡', '🌟', '💫', '🌙', '☀️', '🌈', 
  '💎', '🎨', '🦋', '🌸', '🍃', '❄️', '🌺', '✨'
];

function generateAura() {
  const color = auraColors[Math.floor(Math.random() * auraColors.length)];
  const name = auraNames[Math.floor(Math.random() * auraNames.length)];
  const emoji = auraEmojis[Math.floor(Math.random() * auraEmojis.length)];

  return {
    id: uuidv4(),
    name: `${color.charAt(0).toUpperCase() + color.slice(1)} ${name.charAt(0).toUpperCase() + name.slice(1)}`,
    color: color,
    emoji: emoji,
    colorCode: getColorCode(color)
  };
}

function getColorCode(color) {
  const colorMap = {
    'crimson': '#DC143C', 'azure': '#007FFF', 'emerald': '#50C878', 'golden': '#FFD700',
    'violet': '#8A2BE2', 'silver': '#C0C0C0', 'coral': '#FF7F50', 'indigo': '#4B0082',
    'jade': '#00A86B', 'ruby': '#E0115F', 'sapphire': '#0F52BA', 'amber': '#FFBF00',
    'rose': '#FF007F', 'teal': '#008080', 'bronze': '#CD7F32', 'pearl': '#F8F6F0'
  };
  return colorMap[color] || '#6B7280';
}

// Store connected users and messages
let connectedUsers = new Map();
let chatMessages = [];
let messageReactions = new Map();

// Routes
app.get('/', (req, res) => {
  res.json({ 
    message: 'AuraNet Server is running!',
    users: connectedUsers.size,
    localAccess: `http://auranet.local:${PORT}`,
    ipAccess: `http://${getLocalIP()}:${PORT}`
  });
});

app.get('/qr', async (req, res) => {
  try {
    const localIP = getLocalIP();
    const urls = [
      `http://auranet.local:${PORT}`,
      `http://${localIP}:${PORT}`
    ];

    const qrCodes = {};
    for (const url of urls) {
      qrCodes[url] = await QRCode.toDataURL(url);
    }

    res.json({ qrCodes, urls });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate QR code' });
  }
});

app.get('/status', (req, res) => {
  res.json({
    users: Array.from(connectedUsers.values()),
    messages: chatMessages.length,
    uptime: process.uptime(),
    localAccess: `http://auranet.local:${PORT}`,
    ipAccess: `http://${getLocalIP()}:${PORT}`
  });
});

app.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const fileInfo = {
    id: uuidv4(),
    filename: req.file.filename,
    originalname: req.file.originalname,
    mimetype: req.file.mimetype,
    size: req.file.size,
    url: `/uploads/${req.file.filename}`,
    uploadedAt: new Date().toISOString()
  };

  res.json(fileInfo);
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log(`🌟 New connection: ${socket.id}`);

  socket.on('join', (callback) => {
    const aura = generateAura();
    connectedUsers.set(socket.id, {
      ...aura,
      socketId: socket.id,
      joinedAt: new Date().toISOString()
    });

    // Send user their aura identity
    callback({ aura });

    // Broadcast updated user list
    io.emit('users_updated', Array.from(connectedUsers.values()));

    // Send recent messages to new user
    socket.emit('message_history', chatMessages.slice(-50)); // Last 50 messages

    console.log(`✨ ${aura.name} joined the chat`);
  });

  socket.on('send_message', (data) => {
    const user = connectedUsers.get(socket.id);
    if (!user) return;

    const message = {
      id: uuidv4(),
      text: data.text,
      user: user,
      timestamp: new Date().toISOString(),
      reactions: []
    };

    chatMessages.push(message);
    messageReactions.set(message.id, []);

    // Broadcast message to all users
    io.emit('new_message', message);

    console.log(`💬 ${user.name}: ${data.text}`);
  });

  socket.on('send_file', (data) => {
    const user = connectedUsers.get(socket.id);
    if (!user) return;

    const fileMessage = {
      id: uuidv4(),
      type: 'file',
      file: data.file,
      user: user,
      timestamp: new Date().toISOString(),
      reactions: []
    };

    chatMessages.push(fileMessage);
    messageReactions.set(fileMessage.id, []);

    // Broadcast file message to all users
    io.emit('new_message', fileMessage);

    console.log(`📎 ${user.name} shared a file: ${data.file.originalname}`);
  });

  socket.on('add_reaction', (data) => {
    const user = connectedUsers.get(socket.id);
    if (!user) return;

    const { messageId, emoji } = data;
    let reactions = messageReactions.get(messageId) || [];

    // Check if user already reacted with this emoji
    const existingReaction = reactions.find(r => r.userId === user.id && r.emoji === emoji);

    if (existingReaction) {
      // Remove reaction
      reactions = reactions.filter(r => !(r.userId === user.id && r.emoji === emoji));
    } else {
      // Add reaction
      reactions.push({
        userId: user.id,
        userName: user.name,
        emoji: emoji,
        timestamp: new Date().toISOString()
      });
    }

    messageReactions.set(messageId, reactions);

    // Update message in chat history
    const messageIndex = chatMessages.findIndex(m => m.id === messageId);
    if (messageIndex !== -1) {
      chatMessages[messageIndex].reactions = reactions;
    }

    // Broadcast reaction update
    io.emit('reaction_updated', { messageId, reactions });
  });

  socket.on('disconnect', () => {
    const user = connectedUsers.get(socket.id);
    if (user) {
      connectedUsers.delete(socket.id);
      io.emit('users_updated', Array.from(connectedUsers.values()));
      console.log(`👋 ${user.name} left the chat`);
    }
  });
});

// Utility function to get local IP
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const interface of interfaces[name]) {
      if (interface.family === 'IPv4' && !interface.internal) {
        return interface.address;
      }
    }
  }
  return 'localhost';
}

// Start server
server.listen(PORT, '0.0.0.0', async () => {
  const localIP = getLocalIP();

  console.log('\n🚀 AuraNet Server Started!\n');
  console.log('📍 Access URLs:');
  console.log(`   • Local: http://auranet.local:${PORT}`);
  console.log(`   • IP:    http://${localIP}:${PORT}\n`);

  // Generate and display QR codes in terminal
  try {
    const qrLocal = await QRCode.toString(`http://auranet.local:${PORT}`, { type: 'terminal' });
    const qrIP = await QRCode.toString(`http://${localIP}:${PORT}`, { type: 'terminal' });

    console.log('📱 QR Code for auranet.local:');
    console.log(qrLocal);
    console.log('\n📱 QR Code for IP access:');
    console.log(qrIP);
  } catch (err) {
    console.log('❌ QR Code generation failed:', err.message);
  }

  // Publish mDNS service
  bonjour.publish({
    name: 'AuraNet',
    type: 'http',
    port: PORT,
    txt: {
      path: '/',
      description: 'Local WiFi Chat Application'
    }
  });

  console.log('\n🌐 mDNS service published as "auranet.local"');
  console.log('\n📊 Status endpoint: /status');
  console.log('📱 QR codes endpoint: /qr');
  console.log('\n🎯 Ready for hackathon demo!\n');
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n👋 Shutting down AuraNet server...');
  bonjour.unpublishAll(() => {
    bonjour.destroy();
    process.exit(0);
  });
});