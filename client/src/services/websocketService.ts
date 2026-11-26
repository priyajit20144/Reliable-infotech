type WebSocketEventHandler = (payload: any) => void;

class WebSocketService {
  private ws: WebSocket | null = null;
  private listeners: Map<string, Set<WebSocketEventHandler>> = new Map();
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
  private pingInterval: ReturnType<typeof setInterval> | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private isExplicitlyClosed = false;
  private lastPingTime = 0;
  private latency = 0;
  private currentUser: { id?: string; role?: string } | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.connect();
    }
  }

  private getWebSocketUrl(): string {
    const customWs = import.meta.env.VITE_WS_URL || '';
    if (customWs.startsWith('ws://') || customWs.startsWith('wss://')) {
      return customWs;
    }

    const customApi = import.meta.env.VITE_API_URL || '';
    if (customApi.startsWith('http')) {
      try {
        const url = new URL(customApi);
        const protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
        return `${protocol}//${url.host}/ws`;
      } catch {
        // Ignore invalid VITE_API_URL
      }
    }

    // Always use same-origin /ws so Vite dev proxy and production TLS/reverse-proxy work uniformly
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${protocol}//${window.location.host}/ws`;
  }

  public connect(user?: { id?: string; role?: string }) {
    if (user) {
      this.currentUser = user;
    }

    if (
      this.ws &&
      (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)
    ) {
      if (user && this.ws.readyState === WebSocket.OPEN) {
        this.identify(user);
      }
      return;
    }

    this.isExplicitlyClosed = false;

    try {
      const baseUrl = this.getWebSocketUrl();
      const params = new URLSearchParams();
      if (this.currentUser?.id) params.set('userId', this.currentUser.id);
      if (this.currentUser?.role) params.set('role', this.currentUser.role);

      const fullUrl = `${baseUrl}${params.toString() ? `?${params.toString()}` : ''}`;
      this.ws = new WebSocket(fullUrl);

      this.ws.onopen = () => {
        this.reconnectAttempts = 0;
        this.startHeartbeat();
        this.sendPing();
        this.emit('STATUS_CHANGE', { connected: true, latency: this.latency });

        if (this.currentUser) {
          this.identify(this.currentUser);
        }
      };

      this.ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          if (message.type === 'PONG') {
            const clientTs = message.payload?.clientTimestamp ?? this.lastPingTime;
            this.latency = clientTs ? Math.max(1, Date.now() - Number(clientTs)) : this.latency;
            this.emit('PONG', { latency: this.latency });
            this.emit('STATUS_CHANGE', { connected: true, latency: this.latency });
            return;
          }

          if (message.type) {
            this.emit(message.type, message.payload);
          }
        } catch {
          // Non-JSON message
        }
      };

      this.ws.onclose = () => {
        this.stopHeartbeat();
        this.emit('STATUS_CHANGE', { connected: false, latency: 0 });
        if (!this.isExplicitlyClosed) {
          this.scheduleReconnect();
        }
      };

      this.ws.onerror = () => {
        // Handled cleanly by onclose reconnect cycle
      };
    } catch {
      this.scheduleReconnect();
    }
  }

  public identify(user: { id?: string; role?: string }) {
    this.currentUser = user;
    this.send('IDENTIFY', { userId: user.id, role: user.role });
  }

  public resetIdentity() {
    this.currentUser = null;
    this.send('IDENTIFY', { userId: null, role: 'GUEST' });
  }

  public sendTyping(
    conversationId: string,
    isTyping: boolean,
    senderName?: string,
    recipientId?: string
  ) {
    this.send('TYPING', {
      conversationId,
      isTyping,
      senderName,
      recipientId,
      userId: this.currentUser?.id,
      role: this.currentUser?.role,
    });
  }

  public send(type: string, payload: any) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type, payload }));
    }
  }

  public sendPing() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.lastPingTime = Date.now();
      this.ws.send(JSON.stringify({ type: 'PING', payload: { clientTimestamp: this.lastPingTime } }));
    }
  }

  private startHeartbeat() {
    this.stopHeartbeat();
    this.pingInterval = setInterval(() => {
      this.sendPing();
    }, 25000);
  }

  private stopHeartbeat() {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
  }

  private scheduleReconnect() {
    if (this.reconnectTimeout) return;
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      return;
    }

    const delay = Math.min(1000 * Math.pow(1.5, this.reconnectAttempts), 10000);
    this.reconnectAttempts++;

    this.reconnectTimeout = setTimeout(() => {
      this.reconnectTimeout = null;
      this.connect();
    }, delay);
  }

  public subscribe(eventType: string, handler: WebSocketEventHandler): () => void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }
    this.listeners.get(eventType)!.add(handler);

    return () => {
      this.listeners.get(eventType)?.delete(handler);
    };
  }

  private emit(eventType: string, payload: any) {
    const handlers = this.listeners.get(eventType);
    if (handlers) {
      handlers.forEach((handler) => {
        try {
          handler(payload);
        } catch (err) {
          console.error(`[WebSocket] Error in handler for event "${eventType}":`, err);
        }
      });
    }

    const wildcardHandlers = this.listeners.get('*');
    if (wildcardHandlers) {
      wildcardHandlers.forEach((handler) => {
        try {
          handler({ type: eventType, payload });
        } catch {}
      });
    }
  }

  public isConnected(): boolean {
    return Boolean(this.ws && this.ws.readyState === WebSocket.OPEN);
  }

  public getLatency(): number {
    return this.latency;
  }

  public disconnect() {
    this.isExplicitlyClosed = true;
    this.stopHeartbeat();
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}

export const websocketService = new WebSocketService();
