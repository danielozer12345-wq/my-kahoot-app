const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "http://localhost:5173", methods: ["GET", "POST"] },
});

const roomScores = {}; 

io.on('connection', (socket) => {
  socket.on('create_room', () => {
    const pin = Math.floor(100000 + Math.random() * 900000).toString();
    roomScores[pin] = {}; 
    socket.join(pin);
    socket.emit('room_created', { pin });
  });

  socket.on('join_room', (data) => {
    const { pin, nickname } = data;
    socket.join(pin);
    if (!roomScores[pin]) roomScores[pin] = {};
    if (!roomScores[pin][nickname]) roomScores[pin][nickname] = 0;
    io.to(pin).emit('player_joined', { nickname, scores: roomScores[pin] });
  });

  socket.on('send_question', (data) => {
    const { pin, question } = data;
    io.to(pin).emit('receive_question', { question });
  });

  socket.on('submit_answer', (data) => {
    const { pin, nickname, isCorrect } = data;
    if (isCorrect && roomScores[pin] !== undefined) {
      roomScores[pin][nickname] += 100;
    }
    io.to(pin).emit('update_scores', { scores: roomScores[pin] });
  });

  // --- הוספנו את זה: הודעה שהמשחק נגמר ---
  socket.on('end_game', (data) => {
    const { pin } = data;
    io.to(pin).emit('game_over');
  });

  socket.on('disconnect', () => {});
});

server.listen(3001, () => {
  console.log('השרת רץ ומוכן על פורט 3001 🚀');
});