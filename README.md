# Typing Battle - Multiplayer Typing Race Game

A real-time multiplayer typing battle game built with Node.js, Express, Socket.io, and Vanilla JavaScript.

## Features

✅ **Real-time Multiplayer** - 2 players compete in live typing races
✅ **Live Stats** - WPM, Accuracy, and Progress updated in real-time
✅ **Split Screen UI** - See both players' progress simultaneously
✅ **Neon Cyberpunk Theme** - Modern dark theme with glowing effects
✅ **Instant Feedback** - Mistakes highlighted in red, correct letters in green
✅ **Room System** - Auto-generate or use custom room codes
✅ **Rematch System** - Play again without reconnecting
✅ **Countdown** - 3-2-1-GO! before each race starts

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Start the Server
```bash
npm start
```

The server will run on `http://localhost:3000`

### Step 3: Open in Browser
- Open two browser windows/tabs to `http://localhost:3000`
- Enter the same room code in both (or leave blank for auto-generated)
- Click "Join Battle"
- Wait for opponent to join
- Race begins with countdown!

## How to Play

1. **Join a Room** - Enter a room code or generate one automatically
2. **Wait for Opponent** - Once 2 players join, countdown starts
3. **Type the Text** - Match the displayed text exactly
4. **Real-time Competition** - See opponent's progress live
5. **Win Condition** - First to finish with highest WPM wins
6. **View Results** - See stats comparison and rematch option

## Game Mechanics

- **WPM (Words Per Minute)** - Calculated in real-time
- **Accuracy** - Percentage of correctly typed characters
- **Progress Bar** - Visual representation of completion
- **Mistake Highlighting** - Wrong characters shown in red
- **Current Position** - Current word and letter highlighted

## File Structure

```
typing-battle/
├── server.js              # Node.js + Express + Socket.io backend
├── package.json           # Dependencies
├── public/
│   ├── index.html         # Main HTML file
│   ├── style.css          # Styling (neon theme)
│   └── app.js             # Frontend JavaScript logic
└── README.md              # This file
```

## Technical Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Real-time Communication**: Socket.io
- **Styling**: CSS3 with animations and gradients

## Customization

### Change Game Texts
Edit the `TEXTS` array in `server.js`:
```javascript
const TEXTS = [
  "Your custom text here",
  "Another text to type",
  // Add more texts...
];
```

### Modify Theme Colors
Edit CSS variables in `public/style.css`:
- Primary color: `#00ff88` (neon green)
- Secondary color: `#00ccff` (neon cyan)
- Background: Dark gradient

### Change Port
In `server.js`, modify:
```javascript
server.listen(3000, () => { ... });
```

## Troubleshooting

**Port 3000 already in use?**
```bash
# Change port in server.js or kill the process
lsof -i :3000
kill -9 <PID>
```

**Socket.io connection issues?**
- Ensure both players are on the same network
- Check browser console for errors
- Verify server is running

**Opponent not appearing?**
- Refresh the page
- Use the same room code
- Check network connection

## Future Enhancements

- Power-ups (slow opponent, speed boost)
- Difficulty levels (easy, medium, hard)
- Leaderboard system
- User accounts and statistics
- Sound effects
- Spectator mode
- Mobile optimization

## License

MIT License - Feel free to use and modify!

## Support

For issues or suggestions, check the console for error messages and ensure:
1. Node.js is installed
2. Dependencies are installed (`npm install`)
3. Server is running (`npm start`)
4. Port 3000 is available
