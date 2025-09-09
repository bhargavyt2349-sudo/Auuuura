# 🌟 AuraNet - Local WiFi Chat Application

<p align="center">
  <img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License">
  <img src="https://img.shields.io/badge/Node.js-v16%2B-green.svg" alt="Node Version">
  <img src="https://img.shields.io/badge/React-18.2.0-61DAFB.svg" alt="React Version">
  <img src="https://img.shields.io/badge/Socket.IO-4.7.2-010101.svg" alt="Socket.IO Version">
  <img src="https://img.shields.io/badge/PWA-Ready-purple.svg" alt="PWA Ready">
</p>

**AuraNet** is a production-ready, hackathon-demo-ready local WiFi chat application that enables real-time communication between users on the same network without requiring internet connectivity. Built with Node.js, React, and Socket.IO, it features anonymous aura identities, file sharing, emoji reactions, and Progressive Web App (PWA) capabilities.

## ✨ Features

### 🔐 Privacy & Security
- **Local-Only Communication**: All messages stay within your WiFi network
- **Anonymous Aura Identities**: No signup required - users get random colorful identities like "Crimson Flame" or "Azure Wave"
- **Ephemeral Rooms**: Chat rooms disappear when the server shuts down (privacy-first)
- **No Data Persistence**: Messages are not stored permanently

### 🚀 Core Functionality
- **Real-Time Messaging**: Instant chat powered by WebSockets (Socket.IO)
- **File Sharing**: Share images, videos, documents up to 10MB (local network only)
- **Emoji Reactions**: React to messages with ❤️ 😂 🔥 and more
- **Who's Online**: Live sidebar showing all active users with their aura avatars
- **Smart Onboarding**: One-command setup with QR code generation

### 📱 Progressive Web App (PWA)
- **Install to Home Screen**: Works like a native app on mobile devices
- **Offline Capability**: Service worker caches assets for offline use
- **Mobile Optimized**: Responsive design with touch-friendly interface
- **Push Notifications**: Ready for future enhancements

### 🌐 Network Discovery
- **mDNS (Bonjour)**: Access via `auranet.local` instead of IP addresses
- **QR Code Generation**: Terminal and browser QR codes for instant joining
- **IP Fallback**: Automatic fallback to direct IP access if mDNS fails
- **Cross-Platform**: Works on Windows, macOS, Linux, iOS, Android

## 🚀 Quick Start

### Prerequisites
- **Node.js v16+** ([Download](https://nodejs.org/))
- **npm** (comes with Node.js)
- All devices must be on the **same WiFi network**

### Installation

1. **Clone or Download** the project:
```bash
# If using git
git clone <repository-url>
cd auranet

# Or extract downloaded zip file
```

2. **Install Dependencies** (one command installs everything):
```bash
npm run install-all
```

3. **Start the Application**:
```bash
npm start
```

4. **Join the Chat**:
   - The server will display QR codes in the terminal
   - Scan with any phone camera or visit `http://auranet.local:3001`
   - If mDNS doesn't work, use the displayed IP address

## 🎯 Hackathon Demo Flow

Perfect for live demonstrations:

1. **Host Setup** (30 seconds):
   ```bash
   npm run install-all  # First time only
   npm start           # Start server + client
   ```

2. **Terminal Display**:
   ```
   🚀 AuraNet Server Started!

   📍 Access URLs:
      • Local: http://auranet.local:3001
      • IP:    http://192.168.1.100:3001

   📱 QR Code for auranet.local:
   [ASCII QR CODE]

   📱 QR Code for IP access:
   [ASCII QR CODE]

   🌐 mDNS service published as "auranet.local"
   🎯 Ready for hackathon demo!
   ```

3. **Guest Joining**:
   - Guests scan QR code with phone camera
   - Instantly get random aura identity (e.g., "Golden Storm ⚡")
   - Start chatting immediately - no registration needed

4. **Live Demo Features**:
   - Show real-time messaging between devices
   - Demonstrate file sharing (drag & drop images)
   - Display emoji reactions in action
   - Toggle "Who's Online" sidebar
   - Show PWA install prompt on mobile

## 📁 Project Structure

```
auranet/
├── package.json              # Root package - runs both server & client
├── server/                   # Node.js Backend
│   ├── package.json         # Server dependencies
│   └── index.js            # Express + Socket.IO server
└── client/                  # React Frontend
    ├── package.json        # Client dependencies
    ├── tailwind.config.js  # Tailwind CSS configuration
    ├── public/
    │   ├── manifest.json   # PWA manifest
    │   ├── sw.js          # Service worker
    │   └── index.html     # HTML template
    └── src/
        ├── App.js         # Main React component
        ├── App.css        # Component styles
        ├── index.js       # React entry point + PWA setup
        └── index.css      # Global styles with Tailwind
```

## 🔧 Available Scripts

### Root Directory
- `npm start` - Start both server and client concurrently
- `npm run server` - Start only the backend server
- `npm run client` - Start only the frontend client
- `npm run install-all` - Install dependencies for root, server, and client
- `npm run build` - Build client for production

### Server Directory (`/server`)
- `npm start` - Start the Express server
- `npm run dev` - Start with nodemon for development

### Client Directory (`/client`) 
- `npm start` - Start React development server
- `npm run build` - Build for production
- `npm test` - Run tests

## 🌐 Network Configuration

### Accessing AuraNet

1. **Primary**: `http://auranet.local:3001` (requires mDNS support)
2. **Fallback**: `http://[YOUR_IP]:3001` (works on all devices)
3. **QR Codes**: Generated automatically for both URLs

### Supported Devices & Browsers

| Platform | Browser | mDNS Support | QR Scanning | PWA Install |
|----------|---------|--------------|-------------|-------------|
| **iOS Safari** | ✅ | ✅ | ✅ Camera | ✅ Add to Home Screen |
| **Android Chrome** | ✅ | ✅ | ✅ Camera | ✅ Install App |
| **Windows Chrome** | ✅ | ⚠️ Limited | ❌ | ✅ Install App |
| **macOS Safari** | ✅ | ✅ | ❌ | ⚠️ Limited |
| **Linux Firefox** | ✅ | ⚠️ Limited | ❌ | ❌ |

*✅ Full Support | ⚠️ Partial Support | ❌ Not Supported*

### Troubleshooting Network Issues

1. **mDNS not working?**
   - Use the IP address shown in terminal
   - On Windows: Install Bonjour Print Services
   - On Linux: Install `avahi-daemon`

2. **Can't connect?**
   - Ensure all devices are on the same WiFi network
   - Check firewall settings (allow port 3001)
   - Try disabling VPN if active

3. **QR code not scanning?**
   - Use a QR code scanner app instead of camera
   - Manually type the URL shown in terminal

## 🎨 Aura Identity System

AuraNet generates unique anonymous identities for each user:

### Colors (16 available)
Crimson, Azure, Emerald, Golden, Violet, Silver, Coral, Indigo, Jade, Ruby, Sapphire, Amber, Rose, Teal, Bronze, Pearl

### Names (16 available)  
Flame, Wave, Storm, Breeze, Spark, Shadow, Light, Mist, Thunder, Whisper, Echo, Glow, Pulse, Drift, Vortex, Prism

### Emojis (16 available)
🔥 🌊 ⚡ 🌟 💫 🌙 ☀️ 🌈 💎 🎨 🦋 🌸 🍃 ❄️ 🌺 ✨

**Example Identities**: "Crimson Thunder ⚡", "Azure Whisper 🌊", "Golden Spark 🌟"

## 📱 File Sharing

### Supported File Types
- **Images**: JPEG, PNG, GIF, WebP (auto-preview in chat)
- **Videos**: MP4, AVI, MOV (embedded player)
- **Documents**: PDF, TXT (download link provided)
- **Size Limit**: 10MB per file
- **Storage**: Files stored locally on server (ephemeral)

### Security Features
- File type validation on server
- Size limits enforced
- Local network only (no cloud upload)
- Automatic cleanup on server restart

## 🛠️ Development

### Environment Setup
```bash
# Clone repository
git clone <repo-url>
cd auranet

# Install all dependencies
npm run install-all

# Start development
npm start
```

### Technology Stack
- **Backend**: Node.js, Express, Socket.IO, Multer, QRCode, Bonjour
- **Frontend**: React 18, TailwindCSS, Socket.IO Client, Lucide Icons
- **Build Tools**: Create React App, PostCSS, Autoprefixer
- **PWA**: Service Worker, Web App Manifest, Install Prompts

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Server status and connection info |
| `GET` | `/qr` | QR code data for joining |
| `GET` | `/status` | Live server statistics |
| `POST` | `/upload` | File upload endpoint |
| `WebSocket` | `/socket.io/` | Real-time communication |

### WebSocket Events

| Event | Direction | Purpose |
|-------|-----------|---------|
| `join` | Client → Server | Join chat and get aura identity |
| `send_message` | Client → Server | Send text message |
| `send_file` | Client → Server | Share uploaded file |
| `add_reaction` | Client → Server | Add emoji reaction to message |
| `users_updated` | Server → Client | Broadcast online user list |
| `new_message` | Server → Client | Broadcast new messages |
| `reaction_updated` | Server → Client | Broadcast reaction changes |
| `message_history` | Server → Client | Send chat history to new users |

## 🔒 Security & Privacy

### Data Protection
- **No Personal Information**: No emails, phone numbers, or names required
- **Ephemeral Storage**: Messages deleted on server shutdown
- **Local Network Only**: Zero data sent to external servers
- **File Validation**: Server-side file type and size checking

### Network Security
- **Same Network Required**: Only works on shared WiFi
- **No Authentication**: Intentionally anonymous for simplicity
- **CORS Configured**: Prevents unauthorized cross-origin requests

## 🚀 Production Deployment

### Docker Deployment (Optional)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY . .
RUN npm run install-all
RUN npm run build
EXPOSE 3001
CMD ["npm", "run", "server"]
```

### PM2 Process Manager
```bash
# Install PM2
npm install -g pm2

# Start with PM2
pm2 start server/index.js --name "auranet"

# Auto-restart on reboot
pm2 startup
pm2 save
```

### Nginx Reverse Proxy
```nginx
server {
    listen 80;
    server_name auranet.local;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 🎪 Hackathon Presentation Tips

### Demo Script (3 minutes)
1. **Opening** (30s): "AuraNet lets anyone on your WiFi chat instantly - no signup, no internet needed"
2. **Setup** (30s): Show one-command startup and QR codes in terminal
3. **Joining** (60s): Have audience scan QR codes, show instant aura identities
4. **Features** (60s): Demonstrate messaging, file sharing, emoji reactions
5. **Closing** (30s): Emphasize privacy, local-only, PWA installation

### Key Selling Points
- ✅ **Zero Setup Friction**: One command starts everything
- ✅ **Privacy First**: Local-only, ephemeral, anonymous
- ✅ **Mobile Native**: PWA installs like native app
- ✅ **Network Smart**: mDNS + QR codes solve connection UX
- ✅ **Production Ready**: Error handling, responsive design, file validation

### Live Demo Checklist
- [ ] Test QR codes work on different phones
- [ ] Verify file upload/sharing works
- [ ] Check emoji reactions are responsive  
- [ ] Show PWA install prompt
- [ ] Demonstrate "Who's Online" sidebar
- [ ] Test connection status indicator

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 💡 Future Enhancements

### Planned Features
- [ ] Push notifications for new messages
- [ ] Voice message support
- [ ] Screen sharing capabilities
- [ ] Temporary chat room codes
- [ ] Message encryption for sensitive environments
- [ ] Custom aura avatar uploads
- [ ] Dark/light theme toggle
- [ ] Multi-language support

### Community Ideas
- Poll/voting system
- Temporary file sharing with auto-delete
- Location sharing within building/campus
- Integration with calendar apps for meeting rooms
- Whiteboard/drawing collaboration

---

**Built with ❤️ for local communities and hackathon demos**

*AuraNet - Bringing people together, one WiFi network at a time* 🌟