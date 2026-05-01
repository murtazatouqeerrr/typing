const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: { origin: '*' }
});

app.use(express.static(path.join(__dirname, 'public')));

const PARAGRAPHS = [
  "The quick brown fox jumps over the lazy dog and runs through the forest with incredible speed and agility while the other animals watch in amazement at such a magnificent display of athletic prowess and natural grace. The fox moves swiftly across the meadow leaping over obstacles with ease and demonstrating remarkable coordination. Every movement is calculated and precise as the fox navigates through the dense woodland terrain. The other creatures in the forest pause to observe this extraordinary display of skill and determination. This is truly a remarkable sight that showcases the beauty and power of nature in its purest form.",
  "JavaScript is a versatile programming language used for web development that powers interactive websites and applications across the internet enabling developers to create dynamic user experiences with real-time updates and responsive interfaces. It runs in web browsers and allows developers to manipulate the DOM and handle user interactions seamlessly. JavaScript has evolved significantly over the years with new features and frameworks making it more powerful than ever. Libraries like React Vue and Angular have revolutionized how developers build complex web applications. The language continues to grow and adapt to meet the changing needs of modern web development.",
  "Real-time multiplayer gaming is exciting and brings players together from around the world to compete and collaborate in virtual environments where teamwork strategy and quick reflexes determine success and victory. Players can communicate instantly through voice chat and text messaging while engaging in intense battles. The competitive nature of multiplayer gaming drives players to improve their skills and strategies continuously. Communities form around popular games creating lasting friendships and memorable experiences. The thrill of competing against real opponents creates an adrenaline rush that single player games cannot match.",
  "WebSockets enable instant communication between clients and servers allowing for bidirectional data transfer that powers chat applications live notifications and multiplayer games with minimal latency and maximum efficiency. Unlike traditional HTTP requests WebSockets maintain a persistent connection reducing overhead and enabling true real-time communication. This technology has become essential for building modern web applications that require instant updates. The protocol is standardized and supported by all major web browsers and servers. WebSockets have transformed how developers approach real-time web application development.",
  "Typing speed tests measure your accuracy and speed with precision helping users improve their keyboard skills through consistent practice and competitive challenges that track progress over time. These tests provide valuable metrics that show exactly where users need improvement and what areas they excel in. Regular practice with typing tests can significantly increase words per minute and reduce errors. Many professionals use typing tests to maintain and improve their productivity in the workplace. The competitive aspect of typing tests motivates users to push themselves harder and achieve better results.",
  "Practice makes perfect in competitive typing and improves your skills dramatically when you dedicate time to regular training sessions and focus on both speed and accuracy simultaneously. Consistency is key to developing muscle memory and improving your typing technique over time. Professional typists spend hours every day practicing to maintain their competitive edge and stay sharp. The combination of speed and accuracy is what separates average typists from exceptional ones. With dedication and proper training anyone can become a proficient and fast typist.",
  "Socket.io simplifies real-time web applications and reduces complexity by providing a robust framework for building scalable networked applications that handle thousands of concurrent connections. It abstracts away the complexities of WebSocket implementation and provides fallback mechanisms for older browsers. Socket.io makes it incredibly easy to emit and listen to events between clients and servers. The library handles reconnection logic and message queuing automatically making development much simpler. Many production applications rely on Socket.io for their real-time communication needs.",
  "Learning to code requires patience dedication and consistent practice as you master programming languages frameworks and best practices through hands-on projects and continuous learning. Every programmer started as a beginner and had to overcome challenges and frustrations along the way. The key to success is maintaining motivation and pushing through difficult concepts until they click. Building real projects is the best way to learn because it forces you to solve actual problems. The programming community is supportive and full of resources to help beginners get started.",
  "The internet connects billions of devices across the entire world enabling instant communication commerce entertainment and access to information on an unprecedented global scale. This global network has fundamentally changed how humans interact work and share information with each other. The speed and accessibility of the internet has democratized knowledge and created new opportunities for everyone. From social media to online shopping the internet has transformed nearly every aspect of modern life. The infrastructure supporting the internet is incredibly complex and involves millions of computers and networks.",
  "Artificial intelligence is transforming industries and creating new opportunities for innovation automation and problem solving in healthcare finance transportation and countless other sectors. Machine learning algorithms can now recognize patterns and make predictions with remarkable accuracy. AI assistants are becoming increasingly sophisticated and capable of understanding natural language and context. The ethical implications of AI development are important considerations for researchers and companies. As AI continues to advance it will likely reshape society in ways we cannot yet fully predict."
];

function generateCleanText() {
  const para = PARAGRAPHS[Math.floor(Math.random() * PARAGRAPHS.length)];
  return para.toLowerCase().replace(/[.,!?;:]/g, '').split(' ').map((word, i) => 
    i === 0 ? word.charAt(0).toUpperCase() + word.slice(1) : word
  ).join(' ');
}

const rooms = {};
const players = {};



io.on('connection', (socket) => {
  console.log('Player connected:', socket.id);

  socket.on('join-room', (data) => {
    const roomCode = typeof data === 'string' ? data : data.room;
    const isPrivate = typeof data === 'object' ? data.private : false;
    const isSinglePlayer = typeof data === 'object' ? data.singlePlayer : false;
    
    const room = rooms[roomCode] || { players: [], gameStarted: false, text: generateCleanText(), private: isPrivate, singlePlayer: isSinglePlayer };
    
    if (!isSinglePlayer && room.players.length >= 2) {
      socket.emit('room-full');
      return;
    }

    socket.join(roomCode);
    room.players.push(socket.id);
    rooms[roomCode] = room;
    players[socket.id] = { roomCode, progress: 0, wpm: 0, accuracy: 100, finished: false };

    io.to(roomCode).emit('player-joined', {
      players: room.players,
      text: room.text,
      gameStarted: room.gameStarted,
      singlePlayer: isSinglePlayer
    });

    if ((isSinglePlayer && room.players.length === 1) || (room.players.length === 2 && !room.gameStarted)) {
      room.gameStarted = true;
      io.to(roomCode).emit('start-countdown');
    }
  });

  socket.on('typing', (data) => {
    const player = players[socket.id];
    if (!player) return;

    const room = rooms[player.roomCode];
    player.progress = data.progress;
    player.wpm = data.wpm;
    player.accuracy = data.accuracy;

    io.to(player.roomCode).emit('update-progress', {
      playerId: socket.id,
      progress: data.progress,
      wpm: data.wpm,
      accuracy: data.accuracy
    });
  });

  socket.on('finish', () => {
    const player = players[socket.id];
    if (!player) return;

    player.finished = true;
    const room = rooms[player.roomCode];
    
    if (room.singlePlayer) {
      io.to(player.roomCode).emit('player-finished', {
        playerId: socket.id,
        wpm: player.wpm,
        accuracy: player.accuracy
      });
    } else {
      const allFinished = room.players.every(pid => players[pid].finished);
      if (allFinished) {
        io.to(player.roomCode).emit('all-finished', {
          players: room.players.map(pid => ({
            id: pid,
            wpm: players[pid].wpm,
            accuracy: players[pid].accuracy
          }))
        });
      }
    }
  });

  socket.on('rematch', () => {
    const player = players[socket.id];
    if (!player) return;

    const room = rooms[player.roomCode];
    room.text = generateCleanText();
    room.gameStarted = false;
    room.players.forEach(pid => {
      if (players[pid]) {
        players[pid].progress = 0;
        players[pid].wpm = 0;
        players[pid].accuracy = 100;
        players[pid].finished = false;
      }
    });

    io.to(player.roomCode).emit('rematch-ready', { text: room.text });
  });

  socket.on('disconnect', () => {
    const player = players[socket.id];
    if (player) {
      const room = rooms[player.roomCode];
      if (room) {
        room.players = room.players.filter(id => id !== socket.id);
        io.to(player.roomCode).emit('player-left');
        if (room.players.length === 0) {
          delete rooms[player.roomCode];
        }
      }
      delete players[socket.id];
    }
    console.log('Player disconnected:', socket.id);
  });
});

server.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});
