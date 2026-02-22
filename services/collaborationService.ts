import { ParticipantProfile } from "../types";

type MessageType = "join" | "sync" | "init" | "update" | "cursor" | "cursor_update" | "presence" | "kick" | "toggle_pause" | "error" | "status_change";

interface WSMessage {
  type: MessageType;
  roomId?: string;
  state?: ParticipantProfile[];
  userId?: string;
  targetUserId?: string;
  requesterId?: string;
  name?: string;
  x?: number;
  y?: number;
  action?: "join" | "leave";
  message?: string;
  isPaused?: boolean;
}

export class CollaborationService {
  private socket: WebSocket | null = null;
  private roomId: string | null = null;
  private userId: string | null = null;
  private name: string | null = null;
  private onUpdate: (state: ParticipantProfile[]) => void;
  private onCursorUpdate: (data: { userId: string, name: string, x: number, y: number }) => void;
  private onPresence: (data: { userId: string, name: string, action: "join" | "leave" }) => void;
  private onError: (message: string) => void;
  private onStatusChange: (isPaused: boolean) => void;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  constructor(
    onUpdate: (state: ParticipantProfile[]) => void,
    onCursorUpdate: (data: { userId: string, name: string, x: number, y: number }) => void,
    onPresence: (data: { userId: string, name: string, action: "join" | "leave" }) => void,
    onError: (message: string) => void,
    onStatusChange: (isPaused: boolean) => void
  ) {
    this.onUpdate = onUpdate;
    this.onCursorUpdate = onCursorUpdate;
    this.onPresence = onPresence;
    this.onError = onError;
    this.onStatusChange = onStatusChange;
  }

  connect(roomId: string, userId: string, name: string) {
    this.roomId = roomId;
    this.userId = userId;
    this.name = name;
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const host = window.location.host;
    this.socket = new WebSocket(`${protocol}//${host}`);

    this.socket.onopen = () => {
      console.log("Connected to collaboration server");
      this.reconnectAttempts = 0;
      this.send({ type: "join", roomId, userId, name });
    };

    this.socket.onmessage = (event) => {
      try {
        const message: WSMessage = JSON.parse(event.data);
        
        if (message.type === "init" || message.type === "update") {
          if (message.state) {
            this.onUpdate(message.state);
          }
        }

        if (message.type === "cursor_update") {
          const { userId, name, x, y } = message;
          if (userId && name && x !== undefined && y !== undefined) {
            this.onCursorUpdate({ userId, name, x, y });
          }
        }

        if (message.type === "presence") {
          const { userId, name, action } = message;
          if (userId && name && action) {
            this.onPresence({ userId, name, action });
          }
        }

        if (message.type === "error") {
          this.onError(message.message || "An error occurred");
        }

        if (message.type === "status_change") {
          this.onStatusChange(!!message.isPaused);
        }
      } catch (e) {
        console.error("WS Message Error:", e);
      }
    };

    this.socket.onclose = () => {
      console.log("Disconnected from collaboration server");
      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        this.reconnectAttempts++;
        setTimeout(() => {
          if (this.roomId && this.userId && this.name) {
            this.connect(this.roomId, this.userId, this.name);
          }
        }, 2000 * this.reconnectAttempts);
      }
    };

    this.socket.onerror = (error) => {
      console.error("WS Error:", error);
    };
  }

  sync(state: ParticipantProfile[]) {
    if (this.socket?.readyState === WebSocket.OPEN && this.roomId && this.userId) {
      this.send({ type: "sync", roomId: this.roomId, state, userId: this.userId });
    }
  }

  kickUser(targetUserId: string) {
    if (this.socket?.readyState === WebSocket.OPEN && this.roomId && this.userId) {
      this.send({ type: "kick", roomId: this.roomId, targetUserId, requesterId: this.userId });
    }
  }

  togglePauseUser(targetUserId: string) {
    if (this.socket?.readyState === WebSocket.OPEN && this.roomId && this.userId) {
      this.send({ type: "toggle_pause", roomId: this.roomId, targetUserId, requesterId: this.userId });
    }
  }

  sendCursor(userId: string, name: string, x: number, y: number) {
    if (this.socket?.readyState === WebSocket.OPEN && this.roomId) {
      this.send({ type: "cursor", roomId: this.roomId, userId, name, x, y });
    }
  }

  private send(message: WSMessage) {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(message));
    } else {
      // If not open, we could buffer or just ignore. 
      // For sync, it's important to send the latest state once open.
      if (message.type === "sync") {
        this.socket?.addEventListener('open', () => {
          this.socket?.send(JSON.stringify(message));
        }, { once: true });
      }
    }
  }

  disconnect() {
    this.socket?.close();
    this.socket = null;
    this.roomId = null;
    this.userId = null;
    this.name = null;
  }
}
