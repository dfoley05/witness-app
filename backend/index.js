require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const axios = require('axios');
const path = require('path');

const app = express();
const server = http.createServer(app);

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
const CORS_ORIGIN = process.env.NODE_ENV === 'production' ? FRONTEND_URL : '*';
const PORT = process.env.PORT || 3001;
const DAILY_API_KEY = process.env.DAILY_API_KEY;
const DAILY_API_BASE = 'https://api.daily.co/v1';

app.use(cors({ origin: CORS_ORIGIN, credentials: true }));
app.use(express.json());

// Serve built frontend in production
app.use(express.static(path.join(__dirname, '../frontend/dist')));

const io = new Server(server, {
  cors: { origin: CORS_ORIGIN, methods: ['GET', 'POST'] },
});

// Matchmaking queue: [{ socketId, intention }]
let queue = [];

async function createDailyRoom() {
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 4; // 4hr expiry
  const res = await axios.post(
    `${DAILY_API_BASE}/rooms`,
    { properties: { exp, enable_chat: false, start_video_off: false, start_audio_off: true } },
    { headers: { Authorization: `Bearer ${DAILY_API_KEY}` } }
  );
  return res.data.url;
}

async function deleteRoom(roomName) {
  try {
    await axios.delete(`${DAILY_API_BASE}/rooms/${roomName}`, {
      headers: { Authorization: `Bearer ${DAILY_API_KEY}` },
    });
  } catch (_) {}
}

io.on('connection', (socket) => {
  console.log(`connected: ${socket.id}`);

  socket.on('join_queue', async ({ intention }) => {
    const userIntention = (intention || 'something important').slice(0, 200);

    if (queue.length > 0) {
      // Match with first in queue
      const partner = queue.shift();
      try {
        const roomUrl = await createDailyRoom();
        io.to(partner.socketId).emit('matched', { roomUrl, partnerIntention: userIntention });
        socket.emit('matched', { roomUrl, partnerIntention: partner.intention });
        console.log(`matched: ${socket.id} <-> ${partner.socketId} room: ${roomUrl}`);
      } catch (err) {
        console.error('Daily room creation failed:', err.message);
        socket.emit('error', { message: 'Failed to create room. Try again.' });
        // Put partner back
        queue.unshift(partner);
      }
    } else {
      queue.push({ socketId: socket.id, intention: userIntention });
      console.log(`queued: ${socket.id} queue length: ${queue.length}`);
    }
  });

  socket.on('leave_queue', () => {
    queue = queue.filter((u) => u.socketId !== socket.id);
  });

  socket.on('disconnect', () => {
    queue = queue.filter((u) => u.socketId !== socket.id);
    console.log(`disconnected: ${socket.id}`);
  });
});

// Health check
app.get('/health', (_, res) => res.json({ ok: true, queue: queue.length }));

// SPA fallback
app.use((req, res) => res.sendFile(path.join(__dirname, '../frontend/dist/index.html')));

server.listen(PORT, () => console.log(`Witness backend running on port ${PORT}`));
