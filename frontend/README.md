# CMU Monopoly — Frontend-Only P2P Multiplayer

Isolated React + Tailwind CSS + JavaScript multiplayer implementation inside `frontend/`. No custom backend is required.

## Architecture

- **Peer-to-Peer Transport (`src/network/peerManager.js`)**:
  - **WebRTC P2P (`webrtc`)**: Uses `PeerJS` (`RTCDataChannel` + Google STUN servers) in a host-authoritative star topology so 2–6 players can connect across different browsers or devices using a 6-character **Session ID**.
  - **Local Tabs (`local`)**: Uses the browser `BroadcastChannel` API for zero-network multi-tab testing on the same machine.
- **Game Engine (`src/engine/gameEngine.js`)**:
  - Pure, deterministic Monopoly state transitions (dice roll, movement, Start bonus, property purchase, rent, house building, Chance cards, AIV Jail, bankruptcy, and win detection).
  - Host validates every action and broadcasts `STATE_SYNC` to all connected peers in real time.
- **Board Data (`src/constants/boardData.js`)**:
  - Mirrors the 40 CMU Monopoly spaces from `monopoly/core/board.py`.

## Running Locally

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in two or more browser tabs/devices:
1. **Player 1 (Host):** Enter a name and click **Create Session** to generate a unique Session ID (or copy the invite link).
2. **Player 2+ (Guests):** Open the invite link or enter the Session ID and click **Join Session**.
3. **Host:** Click **Start Multiplayer Game** once at least 2 players are in the lobby.
