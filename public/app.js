const socket = io();

let gameState = {
  roomCode: null,
  text: '',
  typed: '',
  gameStarted: false,
  finished: false,
  startTime: null,
  opponentId: null,
  singlePlayer: false,
  currentWordIndex: 0,
  stats: {
    wpm: 0,
    accuracy: 100,
    progress: 0,
    position: 0
  },
  opponentStats: {
    wpm: 0,
    accuracy: 100,
    progress: 0,
    position: 0
  }
};

const screens = {
  join: document.getElementById('join-screen'),
  waiting: document.getElementById('waiting-screen'),
  game: document.getElementById('game-screen'),
  result: document.getElementById('result-screen')
};

const elements = {
  roomCode: document.getElementById('room-code'),
  privateRoom: document.getElementById('private-room'),
  multiplayerBtn: document.getElementById('multiplayer-btn'),
  singleplayerBtn: document.getElementById('singleplayer-btn'),
  joinBtn: document.getElementById('join-btn'),
  roomDisplay: document.getElementById('room-code-display'),
  typingInput: document.getElementById('typing-input'),
  textContainer: document.getElementById('text-container'),
  opponentCursor: document.getElementById('opponent-cursor'),
  countdown: document.getElementById('countdown'),
  gameContainer: document.getElementById('game-container'),
  opponentPanel: document.getElementById('opponent-panel'),
  vsLabel: document.getElementById('vs-label'),
  yourWpm: document.getElementById('your-wpm'),
  yourAccuracy: document.getElementById('your-accuracy'),
  yourProgress: document.getElementById('your-progress'),
  oppWpm: document.getElementById('opp-wpm'),
  oppAccuracy: document.getElementById('opp-accuracy'),
  oppProgress: document.getElementById('opp-progress'),
  resultTitle: document.getElementById('result-title'),
  finalYourWpm: document.getElementById('final-your-wpm'),
  finalYourAccuracy: document.getElementById('final-your-accuracy'),
  finalOppWpm: document.getElementById('final-opp-wpm'),
  finalOppAccuracy: document.getElementById('final-opp-accuracy'),
  opponentStats: document.getElementById('opponent-stats'),
  rematchBtn: document.getElementById('rematch-btn'),
  exitBtn: document.getElementById('exit-btn')
};

function showScreen(screenName) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[screenName].classList.add('active');
}

function generateRoomCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

elements.multiplayerBtn.addEventListener('click', () => {
  gameState.singlePlayer = false;
  elements.multiplayerBtn.classList.add('active');
  elements.singleplayerBtn.classList.remove('active');
});

elements.singleplayerBtn.addEventListener('click', () => {
  gameState.singlePlayer = true;
  elements.singleplayerBtn.classList.add('active');
  elements.multiplayerBtn.classList.remove('active');
});

elements.joinBtn.addEventListener('click', () => {
  let room = elements.roomCode.value.trim() || generateRoomCode();
  gameState.roomCode = room;
  elements.roomDisplay.textContent = room;
  showScreen('waiting');
  socket.emit('join-room', { room, private: elements.privateRoom.checked, singlePlayer: gameState.singlePlayer });
});

socket.on('player-joined', (data) => {
  gameState.text = data.text;
  gameState.singlePlayer = data.singlePlayer;
  gameState.opponentId = data.players.find(id => id !== socket.id);
  renderText();
  
  if (gameState.singlePlayer) {
    elements.opponentPanel.style.display = 'none';
    elements.vsLabel.style.display = 'none';
  } else {
    elements.opponentPanel.style.display = 'block';
    elements.vsLabel.style.display = 'block';
  }
  
  if (data.singlePlayer || data.players.length === 2) {
    showScreen('game');
  }
});

socket.on('start-countdown', () => {
  gameState.gameStarted = true;
  gameState.startTime = Date.now();
  gameState.typed = '';
  elements.typingInput.value = '';
  elements.typingInput.focus();
  
  let count = 3;
  const countdownInterval = setInterval(() => {
    if (count > 0) {
      elements.countdown.textContent = count;
      elements.countdown.classList.add('show');
      setTimeout(() => elements.countdown.classList.remove('show'), 900);
      count--;
    } else {
      clearInterval(countdownInterval);
      elements.countdown.textContent = 'GO!';
      elements.countdown.classList.add('show');
      setTimeout(() => elements.countdown.classList.remove('show'), 900);
    }
  }, 1000);
});

function renderText() {
  const words = gameState.text.split(' ');
  const typedWords = gameState.typed.split(' ');
  
  let html = '';
  let charIndex = 0;
  let typedCharIndex = 0;
  
  words.forEach((word, wordIdx) => {
    const typedWord = typedWords[wordIdx] || '';
    const isCurrentWord = typedWords.length - 1 === wordIdx;
    const isPastWord = wordIdx < typedWords.length - 1;
    
    html += `<span class="word ${isCurrentWord ? 'current' : ''} ${isPastWord ? 'past' : ''}">`;
    
    for (let i = 0; i < word.length; i++) {
      const char = word[i];
      const typedChar = typedWord[i];
      let className = 'letter';
      
      if (isCurrentWord && i === typedWord.length) {
        className += ' current';
      } else if (typedChar) {
        className += typedChar === char ? ' correct' : ' wrong';
      }
      
      html += `<span class="${className}">${char}</span>`;
    }
    
    html += '</span> ';
  });
  
  elements.textContainer.innerHTML = html;
}

function calculateStats() {
  const timeElapsed = (Date.now() - gameState.startTime) / 1000 / 60;
  const wordsTyped = gameState.typed.trim().split(/\s+/).length;
  gameState.stats.wpm = Math.round(wordsTyped / timeElapsed) || 0;
  
  let correct = 0;
  for (let i = 0; i < gameState.typed.length; i++) {
    if (gameState.typed[i] === gameState.text[i]) correct++;
  }
  gameState.stats.accuracy = Math.round((correct / gameState.typed.length) * 100) || 100;
  gameState.stats.progress = Math.round((gameState.typed.length / gameState.text.length) * 100);
}

elements.typingInput.addEventListener('input', (e) => {
  if (!gameState.gameStarted || gameState.finished) return;
  
  let input = e.target.value;
  const words = gameState.text.split(' ');
  const typedWords = input.split(' ');
  
  // Prevent skipping words - can't have more words than typed correctly
  let validWords = 0;
  for (let i = 0; i < typedWords.length - 1; i++) {
    if (typedWords[i] === words[i]) {
      validWords++;
    } else {
      break;
    }
  }
  
  // Prevent going back to previous words
  if (typedWords.length - 1 < gameState.currentWordIndex) {
    e.target.value = gameState.typed;
    return;
  }
  
  gameState.typed = input;
  gameState.currentWordIndex = validWords;
  calculateStats();
  renderText();
  
  elements.yourWpm.textContent = gameState.stats.wpm;
  elements.yourAccuracy.textContent = gameState.stats.accuracy + '%';
  elements.yourProgress.style.width = gameState.stats.progress + '%';
  
  socket.emit('typing', {
    progress: gameState.stats.progress,
    wpm: gameState.stats.wpm,
    accuracy: gameState.stats.accuracy,
    position: gameState.currentWordIndex
  });
  
  if (gameState.typed.length === gameState.text.length) {
    gameState.finished = true;
    elements.typingInput.disabled = true;
    socket.emit('finish');
    if (gameState.singlePlayer) {
      setTimeout(() => showResult(), 500);
    }
  }
});

socket.on('update-progress', (data) => {
  if (data.playerId === gameState.opponentId) {
    gameState.opponentStats = {
      wpm: data.wpm,
      accuracy: data.accuracy,
      progress: data.progress,
      position: data.position
    };
    
    elements.oppWpm.textContent = data.wpm;
    elements.oppAccuracy.textContent = data.accuracy + '%';
    elements.oppProgress.style.width = data.progress + '%';
    
    updateOpponentCursor(data.position);
  }
});

function updateOpponentCursor(wordIndex) {
  const words = gameState.text.split(' ');
  if (wordIndex >= words.length) {
    elements.opponentCursor.style.display = 'none';
    return;
  }
  
  setTimeout(() => {
    const allWords = document.querySelectorAll('.word');
    if (allWords[wordIndex]) {
      const wordElement = allWords[wordIndex];
      const displayRect = elements.textContainer.parentElement.getBoundingClientRect();
      const wordRect = wordElement.getBoundingClientRect();
      
      const relativeLeft = wordRect.left - displayRect.left;
      const relativeTop = wordRect.top - displayRect.top;
      
      elements.opponentCursor.style.left = relativeLeft + 'px';
      elements.opponentCursor.style.top = relativeTop + 'px';
      elements.opponentCursor.style.display = 'block';
    }
  }, 5);
}

socket.on('player-finished', (data) => {
  if (data.playerId !== socket.id && !gameState.finished) {
    gameState.finished = true;
    elements.typingInput.disabled = true;
  }
  
  if (data.playerId === gameState.opponentId) {
    gameState.opponentStats.wpm = data.wpm;
    gameState.opponentStats.accuracy = data.accuracy;
  }
  
  setTimeout(() => showResult(), 500);
});

socket.on('all-finished', (data) => {
  gameState.finished = true;
  elements.typingInput.disabled = true;
  
  const opponent = data.players.find(p => p.id === gameState.opponentId);
  if (opponent) {
    gameState.opponentStats.wpm = opponent.wpm;
    gameState.opponentStats.accuracy = opponent.accuracy;
  }
  
  setTimeout(() => showResult(), 500);
});

function showResult() {
  if (gameState.singlePlayer) {
    elements.resultTitle.textContent = 'Race Complete! 🏁';
    elements.opponentStats.style.display = 'none';
  } else {
    const youWon = gameState.stats.wpm > gameState.opponentStats.wpm;
    elements.resultTitle.textContent = youWon ? 'You Won! 🎉' : 'You Lost! 😢';
    elements.opponentStats.style.display = 'grid';
    elements.finalOppWpm.textContent = gameState.opponentStats.wpm;
    elements.finalOppAccuracy.textContent = gameState.opponentStats.accuracy + '%';
  }
  
  elements.finalYourWpm.textContent = gameState.stats.wpm;
  elements.finalYourAccuracy.textContent = gameState.stats.accuracy + '%';
  
  showScreen('result');
}

elements.rematchBtn.addEventListener('click', () => {
  gameState.typed = '';
  gameState.finished = false;
  gameState.stats = { wpm: 0, accuracy: 100, progress: 0 };
  gameState.opponentStats = { wpm: 0, accuracy: 100, progress: 0 };
  
  elements.typingInput.value = '';
  elements.typingInput.disabled = false;
  elements.yourWpm.textContent = '0';
  elements.yourAccuracy.textContent = '100%';
  elements.yourProgress.style.width = '0%';
  elements.oppWpm.textContent = '0';
  elements.oppAccuracy.textContent = '100%';
  elements.oppProgress.style.width = '0%';
  
  socket.emit('rematch');
});

socket.on('rematch-ready', (data) => {
  gameState.text = data.text;
  renderText();
  showScreen('game');
});

elements.exitBtn.addEventListener('click', () => {
  location.reload();
});

socket.on('room-full', () => {
  alert('Room is full! Try another room code.');
  showScreen('join');
});

socket.on('player-left', () => {
  alert('Opponent left the game!');
  location.reload();
});
