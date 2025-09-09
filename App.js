import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import { Send, Users, Upload, Smile, Wifi, WifiOff, Download } from 'lucide-react';
import QRCode from 'react-qr-code';
import './App.css';

function App() {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [messageText, setMessageText] = useState('');
  const [showUsers, setShowUsers] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [qrData, setQrData] = useState(null);
  const [uploadingFile, setUploadingFile] = useState(false);

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const EMOJI_OPTIONS = ['❤️', '😂', '😮', '😢', '😡', '👍', '👎', '🔥', '💯', '✨'];

  useEffect(() => {
    // Connect to server
    const newSocket = io(process.env.NODE_ENV === 'production' ? window.location.origin : 'http://localhost:3001');

    newSocket.on('connect', () => {
      console.log('Connected to AuraNet server');
      setConnected(true);
      setSocket(newSocket);

      // Join chat and get aura identity
      newSocket.emit('join', (response) => {
        setCurrentUser(response.aura);
        console.log('Received aura identity:', response.aura);
      });
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from server');
      setConnected(false);
    });

    newSocket.on('users_updated', (usersList) => {
      setUsers(usersList);
    });

    newSocket.on('message_history', (history) => {
      setMessages(history);
    });

    newSocket.on('new_message', (message) => {
      setMessages(prev => [...prev, message]);
    });

    newSocket.on('reaction_updated', ({ messageId, reactions }) => {
      setMessages(prev => prev.map(msg => 
        msg.id === messageId ? { ...msg, reactions } : msg
      ));
    });

    // Fetch QR codes
    fetch('/qr')
      .then(res => res.json())
      .then(data => setQrData(data))
      .catch(err => console.log('QR fetch failed:', err));

    return () => {
      newSocket.disconnect();
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const sendMessage = () => {
    if (!messageText.trim() || !socket || !currentUser) return;

    socket.emit('send_message', { text: messageText });
    setMessageText('');
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file || !socket) return;

    setUploadingFile(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/upload', {
        method: 'POST',
        body: formData
      });

      if (response.ok) {
        const fileInfo = await response.json();
        socket.emit('send_file', { file: fileInfo });
      } else {
        alert('File upload failed. Please try again.');
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('File upload failed. Please try again.');
    } finally {
      setUploadingFile(false);
      event.target.value = '';
    }
  };

  const addReaction = (messageId, emoji) => {
    if (!socket) return;
    socket.emit('add_reaction', { messageId, emoji });
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getFileIcon = (mimetype) => {
    if (mimetype.startsWith('image/')) return '🖼️';
    if (mimetype.startsWith('video/')) return '🎥';
    if (mimetype.includes('pdf')) return '📄';
    return '📎';
  };

  const renderMessage = (message) => {
    const isFile = message.type === 'file';
    const isCurrentUser = currentUser && message.user.id === currentUser.id;

    return (
      <div
        key={message.id}
        className={`chat-message mb-4 ${isCurrentUser ? 'ml-auto' : ''} message-bubble`}
      >
        <div className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}>
          <div className={`max-w-full ${isCurrentUser ? 'order-2' : ''}`}>
            {/* User info */}
            <div className={`flex items-center mb-1 ${isCurrentUser ? 'justify-end' : ''}`}>
              <span className={`text-xs`} style={{ color: message.user.colorCode }}>
                {message.user.emoji} {message.user.name}
              </span>
              <span className="text-xs text-gray-400 ml-2">{formatTime(message.timestamp)}</span>
            </div>

            {/* Message content */}
            <div
              className={`rounded-2xl p-3 ${
                isCurrentUser
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-700 text-gray-100'
              }`}
            >
              {isFile ? (
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">{getFileIcon(message.file.mimetype)}</span>
                    <span className="font-medium">{message.file.originalname}</span>
                  </div>

                  {message.file.mimetype.startsWith('image/') && (
                    <img
                      src={`/uploads/${message.file.filename}`}
                      alt={message.file.originalname}
                      className="max-w-full h-auto rounded-lg"
                    />
                  )}

                  {message.file.mimetype.startsWith('video/') && (
                    <video
                      controls
                      className="max-w-full h-auto rounded-lg"
                      src={`/uploads/${message.file.filename}`}
                    />
                  )}

                  <a
                    href={`/uploads/${message.file.filename}`}
                    download={message.file.originalname}
                    className="inline-flex items-center text-sm text-blue-300 hover:text-blue-200"
                  >
                    <Download className="w-4 h-4 mr-1" />
                    Download ({(message.file.size / 1024).toFixed(1)} KB)
                  </a>
                </div>
              ) : (
                <p className="text-sm">{message.text}</p>
              )}
            </div>

            {/* Reactions */}
            {message.reactions && message.reactions.length > 0 && (
              <div className="flex flex-wrap mt-1 space-x-1">
                {EMOJI_OPTIONS.map(emoji => {
                  const reactions = message.reactions.filter(r => r.emoji === emoji);
                  if (reactions.length === 0) return null;

                  const hasUserReacted = currentUser && reactions.some(r => r.userId === currentUser.id);

                  return (
                    <button
                      key={emoji}
                      onClick={() => addReaction(message.id, emoji)}
                      className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                        hasUserReacted
                          ? 'bg-indigo-600 text-white'
                          : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                      } transition-colors duration-200`}
                    >
                      {emoji} {reactions.length}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Reaction buttons */}
            <div className="flex space-x-1 mt-2 opacity-0 hover:opacity-100 transition-opacity duration-200">
              {EMOJI_OPTIONS.slice(0, 5).map(emoji => (
                <button
                  key={emoji}
                  onClick={() => addReaction(message.id, emoji)}
                  className="reaction-button text-sm hover:scale-110 transition-transform duration-200"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-indigo-900">
      {/* Header */}
      <header className="glass-effect border-b border-gray-700 p-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className={`w-3 h-3 rounded-full ${connected ? 'bg-green-500 pulse-glow' : 'bg-red-500'}`} />
          <h1 className="text-xl font-bold text-white">AuraNet</h1>
          <div className="px-3 py-1 bg-orange-600 text-white text-xs rounded-full font-medium">
            LOCAL ONLY - NO INTERNET REQUIRED
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowQR(!showQR)}
            className="p-2 text-gray-300 hover:text-white transition-colors"
            title="Show QR Code"
          >
            📱
          </button>
          <button
            onClick={() => setShowUsers(!showUsers)}
            className="flex items-center space-x-2 p-2 text-gray-300 hover:text-white transition-colors"
            title="Who's Online"
          >
            <Users className="w-5 h-5" />
            <span className="text-sm">{users.length}</span>
          </button>
          {connected ? <Wifi className="w-5 h-5 text-green-500" /> : <WifiOff className="w-5 h-5 text-red-500" />}
        </div>
      </header>

      {/* QR Code Modal */}
      {showQR && qrData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-white">Join AuraNet</h3>
              <button onClick={() => setShowQR(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>

            <div className="space-y-4">
              {qrData.urls?.map(url => (
                <div key={url} className="text-center">
                  <p className="text-sm text-gray-300 mb-2">{url}</p>
                  <div className="bg-white p-4 rounded-lg">
                    <QRCode value={url} size={200} />
                  </div>
                </div>
              ))}
            </div>

            <p className="text-xs text-gray-400 text-center mt-4">
              Scan with your phone camera to join the chat
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        {/* Users Sidebar */}
        {showUsers && (
          <div className="w-64 glass-effect border-r border-gray-700 p-4 overflow-y-auto">
            <h3 className="text-lg font-semibold text-white mb-4">Who's Online ({users.length})</h3>
            <div className="space-y-2">
              {users.map(user => (
                <div key={user.id} className="flex items-center space-x-3 p-2 rounded-lg bg-gray-700/50">
                  <span className="text-2xl">{user.emoji}</span>
                  <div>
                    <p className="text-sm font-medium" style={{ color: user.colorCode }}>
                      {user.name}
                    </p>
                    <p className="text-xs text-gray-400">
                      {user.id === currentUser?.id ? 'You' : 'Guest'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Main Chat Area */}
        <main className="flex-1 flex flex-col">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {currentUser && (
              <div className="text-center py-8">
                <div className="inline-flex items-center space-x-2 bg-gray-700/50 rounded-full px-4 py-2">
                  <span className="text-2xl">{currentUser.emoji}</span>
                  <span className="text-sm">
                    You are <span style={{ color: currentUser.colorCode }} className="font-semibold">
                      {currentUser.name}
                    </span>
                  </span>
                </div>
              </div>
            )}

            {messages.map(renderMessage)}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="glass-effect border-t border-gray-700 p-4">
            <div className="flex items-center space-x-2">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                className="hidden"
                accept="image/*,video/*,.pdf,.txt"
              />

              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingFile || !connected}
                className="p-2 text-gray-400 hover:text-white transition-colors disabled:opacity-50"
                title="Upload file"
              >
                <Upload className="w-5 h-5" />
              </button>

              <input
                type="text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                placeholder={connected ? "Type a message..." : "Connecting..."}
                disabled={!connected}
                className="flex-1 bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
              />

              <button
                onClick={sendMessage}
                disabled={!messageText.trim() || !connected}
                className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>

            {uploadingFile && (
              <div className="mt-2 text-center text-sm text-gray-400">
                Uploading file...
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;