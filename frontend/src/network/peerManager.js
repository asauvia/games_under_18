import Peer from 'peerjs';

const PEER_PREFIX = 'cmu-monopoly-';
const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
];

/**
 * Generates a readable 6-character alphanumeric Session ID (e.g. "7K4P9M")
 */
export function generateSessionId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let id = '';
  for (let i = 0; i < 6; i += 1) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

/**
 * Unified P2P transport manager supporting:
 * 1. 'webrtc': PeerJS WebRTC DataChannels (cross-device / internet / multi-tab)
 * 2. 'local': BroadcastChannel API (zero-network same-browser multi-tab fallback)
 */
export class PeerManager {
  constructor() {
    this.peer = null;
    this.hostConn = null;
    this.clientConns = new Map(); // playerId -> DataConnection
    this.channel = null;
    this.mode = 'webrtc';
    this.role = null; // 'host' | 'guest'
    this.sessionId = null;
    this.localPlayerId = null;
    this.handlers = {
      onReady: () => {},
      onMessage: () => {},
      onPeerDisconnect: () => {},
      onError: () => {},
    };
  }

  setHandlers(handlers) {
    this.handlers = { ...this.handlers, ...handlers };
  }

  startHost({ sessionId, playerId, mode = 'webrtc' }) {
    this.cleanup();
    this.mode = mode;
    this.role = 'host';
    this.sessionId = sessionId;
    this.localPlayerId = playerId;

    if (mode === 'local') {
      this._initBroadcastChannel(sessionId);
      this.handlers.onReady(sessionId);
      return;
    }

    const peerId = `${PEER_PREFIX}${sessionId}`;
    this.peer = new Peer(peerId, {
      debug: 1,
      config: { iceServers: ICE_SERVERS },
    });

    this.peer.on('open', () => {
      this.handlers.onReady(sessionId);
    });

    this.peer.on('connection', (conn) => {
      conn.on('data', (payload) => {
        if (payload?.senderId) {
          this.clientConns.set(payload.senderId, conn);
        }
        this.handlers.onMessage(payload, conn);
      });

      conn.on('close', () => {
        for (const [pId, storedConn] of this.clientConns.entries()) {
          if (storedConn === conn) {
            this.clientConns.delete(pId);
            this.handlers.onPeerDisconnect(pId);
            break;
          }
        }
      });

      conn.on('error', (err) => {
        this.handlers.onError(err?.message || 'Peer connection error');
      });
    });

    this.peer.on('error', (err) => {
      const msg =
        err?.type === 'unavailable-id'
          ? `Session ID "${sessionId}" is already in use.`
          : err?.message || 'Failed to initialize WebRTC host.';
      this.handlers.onError(msg);
    });
  }

  joinSession({ sessionId, playerId, playerName, mode = 'webrtc' }) {
    this.cleanup();
    this.mode = mode;
    this.role = 'guest';
    this.sessionId = sessionId;
    this.localPlayerId = playerId;

    if (mode === 'local') {
      this._initBroadcastChannel(sessionId);
      this.sendToHost({
        type: 'JOIN_REQUEST',
        senderId: playerId,
        player: { id: playerId, name: playerName },
      });
      this.handlers.onReady(sessionId);
      return;
    }

    this.peer = new Peer(undefined, {
      debug: 1,
      config: { iceServers: ICE_SERVERS },
    });

    this.peer.on('open', () => {
      const hostPeerId = `${PEER_PREFIX}${sessionId}`;
      const conn = this.peer.connect(hostPeerId, { reliable: true });
      this.hostConn = conn;

      const timeout = setTimeout(() => {
        if (!conn.open) {
          this.handlers.onError(
            `Could not reach session "${sessionId}". Verify the Session ID or try Local Tab Mode.`
          );
        }
      }, 10000);

      conn.on('open', () => {
        clearTimeout(timeout);
        this.sendToHost({
          type: 'JOIN_REQUEST',
          senderId: playerId,
          player: { id: playerId, name: playerName },
        });
        this.handlers.onReady(sessionId);
      });

      conn.on('data', (payload) => {
        this.handlers.onMessage(payload, conn);
      });

      conn.on('close', () => {
        this.handlers.onError('Host closed the session.');
      });

      conn.on('error', (err) => {
        clearTimeout(timeout);
        this.handlers.onError(err?.message || 'Connection to host failed.');
      });
    });

    this.peer.on('error', (err) => {
      this.handlers.onError(err?.message || 'WebRTC signaling error.');
    });
  }

  _initBroadcastChannel(sessionId) {
    this.channel = new BroadcastChannel(`${PEER_PREFIX}${sessionId}`);
    this.channel.onmessage = (event) => {
      const payload = event.data;
      if (!payload || payload.senderId === this.localPlayerId) return;
      this.handlers.onMessage(payload, null);
    };
  }

  broadcast(payload) {
    const message = { ...payload, senderId: this.localPlayerId };
    if (this.mode === 'local' && this.channel) {
      this.channel.postMessage(message);
      return;
    }

    for (const conn of this.clientConns.values()) {
      if (conn.open) {
        conn.send(message);
      }
    }
  }

  sendToHost(payload) {
    const message = { ...payload, senderId: this.localPlayerId };
    if (this.mode === 'local' && this.channel) {
      this.channel.postMessage(message);
      return;
    }

    if (this.hostConn && this.hostConn.open) {
      this.hostConn.send(message);
    }
  }

  cleanup() {
    if (this.channel) {
      this.channel.close();
      this.channel = null;
    }
    if (this.hostConn) {
      this.hostConn.close();
      this.hostConn = null;
    }
    for (const conn of this.clientConns.values()) {
      conn.close();
    }
    this.clientConns.clear();
    if (this.peer) {
      this.peer.destroy();
      this.peer = null;
    }
  }
}
