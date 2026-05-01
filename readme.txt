Create a real-time multiplayer typing battle game using HTML, CSS, and JavaScript (frontend) and WebSockets (Node.js + Socket.io for backend).

🎮 Core Concept

Two players join the same room and compete in a live typing race. The experience must feel instant (no noticeable delay) and visually engaging.

⚔️ Features & Mechanics
🧑‍🤝‍🧑 Multiplayer
2 players per room (auto-match or room code system)
Real-time sync using WebSockets (no refresh needed)
Both players see each other's progress live
⌨️ Typing System
Text appears word-by-word dynamically
Highlight:
Current word
Current letter
Mistakes shown in red instantly
Cannot skip ahead (must type correctly)
📊 Live Stats (for BOTH players)
WPM (Words Per Minute) updated in real-time
Accuracy %
Progress bar or race track visualization
Current position (like a racing game)
🏁 Competition UI
Split screen or dual panel:
Left = You
Right = Opponent
Animated cursor showing opponent typing position
Smooth transitions (no lag/jumps)
🎨 UI/UX (Unique Experience)
Neon / cyberpunk / minimal dark theme
Animated typing effects
Sound effects (optional keystroke, win/lose)
Countdown before race starts (3…2…1…)
🧠 Game Flow
Player joins → waits for opponent
Match starts with countdown
Both type same text
First to finish OR highest WPM wins
Show result screen:
Winner
Stats comparison
⚙️ Technical Requirements
Frontend: HTML + CSS + Vanilla JS
Backend: Node.js + Express + Socket.io
Real-time sync for:
Keystrokes
Progress
Stats
Optimize for low latency (emit minimal data)
🚀 Bonus Features (for uniqueness)
Power-ups (e.g. slow opponent for 1 sec)
Different difficulty levels
Random text generator (quotes, code, etc.)
Spectator mode
Rematch button
💡 Output Requirement

Provide:

Full frontend code (HTML, CSS, JS)
Backend server code (Node.js + Socket.io)
Instructions to run locally