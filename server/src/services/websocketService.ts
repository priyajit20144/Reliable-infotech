import { WebSocketServer, WebSocket } from 'ws';
import type { Server as HTTPServer } from 'http';
import url from 'url';

interface ConnectedClient {
  ws: WebSocket;
  userId?: string;
  role?: string;
  ip?: string;
  isAlive: boolean;
  connectedAt: Date;
}

const clients = new Set<ConnectedClient>();
let wssInstance: WebSocketServer | null = null;
let heartbeatInterval: NodeJS.Timeout | null = null;

/**
 * Initialize WebSocket Server attached to the HTTP server
 */
export const initWebSocketServer = (httpServer: HTTPServer): WebSocketServer => {
  if (wssInstance) {
    return wssInstance;
  }

  const wss = new WebSocketServer({
    noServer: false,
    server: httpServer,
    path: '/ws',
  });

  wssInstance = wss;

  wss.on('connection', (ws: WebSocket, req) => {
    // Parse query params for client identification: /ws?userId=...&role=...
    const parsedUrl = url.parse(req.url || '', true);
    const userId = (parsedUrl.query.userId as string) || undefined;
    const role = (parsedUrl.query.role as string) || 'GUEST';
    const ip = req.socket.remoteAddress;

    const client: ConnectedClient = {
      ws,
      userId,
      role,
      ip,
      isAlive: true,
      connectedAt: new Date(),
    };

    clients.add(client);
    console.log(`[WebSocket] Client connected (Total: ${clients.size}) | User: ${userId || 'guest'} | Role: ${role}`);

    // Send welcome / initial handshake acknowledgement
    try {
      ws.send(
        JSON.stringify({
          type: 'CONNECTED',
          payload: {
            status: 'online',
            serverTime: new Date().toISOString(),
            totalActiveClients: clients.size,
          },
        })
      );
    } catch (e) {}

    // Handle incoming client messages / ping
    ws.on('message', (data: string) => {
      try {
        const message = JSON.parse(data.toString());
        if (message.type === 'PING') {
          client.isAlive = true;
          const clientTs = message.payload?.clientTimestamp ?? message.clientTimestamp ?? Date.now();
          ws.send(
            JSON.stringify({
              type: 'PONG',
              payload: { clientTimestamp: clientTs },
              timestamp: Date.now(),
            })
          );
          return;
        }

        if (message.type === 'IDENTIFY') {
          const payload =
            message.payload && typeof message.payload === 'object' ? message.payload : message;
          client.userId = payload.userId ? String(payload.userId) : undefined;
          client.role = payload.role ? String(payload.role) : 'GUEST';
          console.log(`[WebSocket] Client identified as ${client.userId || 'guest'} (${client.role})`);
          try {
            ws.send(
              JSON.stringify({
                type: 'IDENTIFIED',
                payload: { userId: client.userId || null, role: client.role },
                timestamp: new Date().toISOString(),
              })
            );
          } catch {}
          return;
        }

        if (message.type === 'TYPING') {
          const payload =
            message.payload && typeof message.payload === 'object' ? message.payload : message;
          const recipientIds: string[] = [];
          if (payload.recipientId) recipientIds.push(String(payload.recipientId));
          const convId = payload.conversationId ? String(payload.conversationId) : '';
          if (convId.startsWith('conv_') && !convId.startsWith('conv_contact_')) {
            recipientIds.push(convId.replace(/^conv_/, ''));
          }
          sendToTargets(
            'TYPING',
            {
              conversationId: convId,
              senderId: client.userId || payload.userId || '',
              senderName: payload.senderName || payload.name || 'User',
              senderRole: client.role || payload.role || 'USER',
              isTyping: Boolean(payload.isTyping),
            },
            { includeAdmins: true, userIds: recipientIds, excludeWs: ws }
          );
        }
      } catch (err) {
        // Non-JSON or raw text
      }
    });

    ws.on('pong', () => {
      client.isAlive = true;
    });

    ws.on('close', () => {
      clients.delete(client);
      console.log(`[WebSocket] Client disconnected (Remaining: ${clients.size})`);
    });

    ws.on('error', (err) => {
      console.warn(`[WebSocket] Client error:`, err.message);
      clients.delete(client);
    });
  });

  // Setup 30s heartbeat to purge dead sockets
  if (!heartbeatInterval) {
    heartbeatInterval = setInterval(() => {
      for (const client of clients) {
        if (!client.isAlive) {
          try {
            client.ws.terminate();
          } catch (e) {}
          clients.delete(client);
          continue;
        }
        client.isAlive = false;
        try {
          client.ws.ping();
        } catch (e) {
          clients.delete(client);
        }
      }
    }, 30000);
  }

  return wss;
};

/**
 * Broadcast event to all active clients
 */
export const broadcast = (type: string, payload: any) => {
  const data = JSON.stringify({ type, payload, timestamp: new Date().toISOString() });
  for (const client of clients) {
    if (client.ws.readyState === WebSocket.OPEN) {
      try {
        client.ws.send(data);
      } catch (e) {}
    }
  }
};

/**
 * Broadcast event to a specific user
 */
export const broadcastToUser = (userId: string, type: string, payload: any) => {
  const data = JSON.stringify({ type, payload, timestamp: new Date().toISOString() });
  for (const client of clients) {
    if (client.userId === userId && client.ws.readyState === WebSocket.OPEN) {
      try {
        client.ws.send(data);
      } catch (e) {}
    }
  }
};

/**
 * Broadcast event to specific role (e.g. 'ADMIN')
 */
export const broadcastToRole = (role: string, type: string, payload: any) => {
  const data = JSON.stringify({ type, payload, timestamp: new Date().toISOString() });
  for (const client of clients) {
    if (
      (client.role === role || (role === 'ADMIN' && client.role === 'TEAM_MEMBER')) &&
      client.ws.readyState === WebSocket.OPEN
    ) {
      try {
        client.ws.send(data);
      } catch (e) {}
    }
  }
};

const sendToTargets = (
  type: string,
  payload: any,
  options: { includeAdmins?: boolean; userIds?: string[]; excludeWs?: WebSocket }
) => {
  const targetUserSet = new Set((options.userIds || []).filter(Boolean).map(String));
  const sockets = new Set<WebSocket>();

  for (const client of clients) {
    if (client.ws.readyState !== WebSocket.OPEN) continue;
    if (options.excludeWs && client.ws === options.excludeWs) continue;
    const isAdminClient = client.role === 'ADMIN' || client.role === 'TEAM_MEMBER';
    const isTargetUser = client.userId ? targetUserSet.has(String(client.userId)) : false;
    if ((options.includeAdmins && isAdminClient) || isTargetUser) {
      sockets.add(client.ws);
    }
  }

  if (sockets.size === 0) return;
  const data = JSON.stringify({ type, payload, timestamp: new Date().toISOString() });
  for (const sock of sockets) {
    try {
      sock.send(data);
    } catch {}
  }
};

// Event Notification Dispatches
export const notifyNewMessage = (messageData: any, recipientUserIds: string[] = []) => {
  const userIds = new Set<string>(recipientUserIds.filter(Boolean).map(String));
  const convId = messageData?.conversationId ? String(messageData.conversationId) : '';
  if (convId.startsWith('conv_') && !convId.startsWith('conv_contact_')) {
    userIds.add(convId.replace(/^conv_/, ''));
  }
  if (messageData?.senderId && messageData.senderId !== 'usr_guest') {
    userIds.add(String(messageData.senderId));
  }
  sendToTargets('NEW_MESSAGE', messageData, {
    includeAdmins: true,
    userIds: Array.from(userIds),
  });
};

export const notifyConversationRead = (
  readData: { conversationId: string; readerRole?: string; readerId?: string },
  recipientUserIds: string[] = []
) => {
  const userIds = new Set<string>(recipientUserIds.filter(Boolean).map(String));
  const convId = readData.conversationId ? String(readData.conversationId) : '';
  if (convId.startsWith('conv_') && !convId.startsWith('conv_contact_')) {
    userIds.add(convId.replace(/^conv_/, ''));
  }
  sendToTargets('CONVERSATION_READ', readData, {
    includeAdmins: true,
    userIds: Array.from(userIds),
  });
};

export const notifyNewNotification = (notificationData: any) => {
  const normalized = {
    ...notificationData,
    _id: notificationData._id || `notif_${Date.now()}`,
    isRead: notificationData.isRead ?? false,
    createdAt: notificationData.createdAt || new Date().toISOString(),
  };

  if (
    normalized.targetRole === 'ADMIN' ||
    normalized.userId === 'ADMIN' ||
    normalized.userId === 'usr_admin_1'
  ) {
    broadcastToRole('ADMIN', 'NEW_NOTIFICATION', normalized);
  } else if (normalized.userId === 'all') {
    broadcast('NEW_NOTIFICATION', normalized);
  } else if (normalized.userId) {
    broadcastToUser(String(normalized.userId), 'NEW_NOTIFICATION', normalized);
  } else {
    broadcastToRole('ADMIN', 'NEW_NOTIFICATION', normalized);
  }
};

export const notifyNewRequest = (requestData: any) => {
  const userIds = requestData?.userId ? [String(requestData.userId)] : [];
  sendToTargets('NEW_CUSTOM_REQUEST', requestData, { includeAdmins: true, userIds });
};

export const notifyRequestUpdated = (requestData: any) => {
  const userIds = requestData?.userId ? [String(requestData.userId)] : [];
  sendToTargets('REQUEST_UPDATED', requestData, { includeAdmins: true, userIds });
};

export const notifyRequestDeleted = (payload: { _id: string; userId?: string }) => {
  const userIds = payload?.userId ? [String(payload.userId)] : [];
  sendToTargets('REQUEST_DELETED', payload, { includeAdmins: true, userIds });
};

export const notifyNewInquiry = (inquiryData: any) => {
  const userIds = inquiryData?.userId ? [String(inquiryData.userId)] : [];
  sendToTargets('NEW_PROJECT_INQUIRY', inquiryData, { includeAdmins: true, userIds });
};

export const notifyProjectChanged = (
  eventType: 'PROJECT_CREATED' | 'PROJECT_UPDATED' | 'PROJECT_DELETED',
  projectData: any
) => {
  broadcast(eventType, projectData);
};

export const notifyNewContact = (contactData: any) => {
  broadcastToRole('ADMIN', 'NEW_CONTACT_MESSAGE', contactData);
};

export const notifyContactUpdated = (contactData: any) => {
  broadcastToRole('ADMIN', 'CONTACT_UPDATED', contactData);
};

export const notifyNewUser = (userData: any) => {
  broadcastToRole('ADMIN', 'NEW_USER', userData);
};

export const notifyTestimonialsUpdated = (payload: any) => {
  broadcast('TESTIMONIAL_UPDATED', payload);
};

export const getWebSocketStats = () => {
  return {
    activeConnections: clients.size,
    clientsList: Array.from(clients).map((c) => ({
      userId: c.userId || 'guest',
      role: c.role || 'GUEST',
      connectedAt: c.connectedAt,
    })),
  };
};
