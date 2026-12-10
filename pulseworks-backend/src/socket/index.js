const mongoose = require('mongoose');
const { Server } = require('socket.io');
const Activity = require('../models/Activity');
const {
  AUTH_COOKIE_NAME,
  verifyAuthToken,
} = require('../middleware/authMiddleware');

let ioInstance = null;
const onlineUsers = new Map();

// Parse raw Cookie header from the Socket.io handshake
function parseCookies(cookieHeader = '') {
  const cookies = {};
  for (const part of cookieHeader.split(';')) {
    const separatorIndex = part.indexOf('=');
    if (separatorIndex === -1) continue;
    const key = part.slice(0, separatorIndex).trim();
    const value = part.slice(separatorIndex + 1).trim();
    if (key) {
      cookies[key] = decodeURIComponent(value);
    }
  }
  return cookies;
}

function getOnlineUsersList() {
  return Array.from(onlineUsers.values()).map(({ _id, name, role }) => ({
    _id,
    name,
    role,
  }));
}

async function saveActivityRecord(payload) {
  if (mongoose.connection.readyState === 1) {
    return Activity.create(payload);
  }
  return {
    _id: `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    ...payload,
    createdAt: new Date().toISOString(),
  };
}

// Verify the HttpOnly JWT cookie during the Socket.io connection handshake
async function socketAuthMiddleware(socket, next) {
  try {
    const cookies = parseCookies(socket.handshake.headers?.cookie || '');
    const token = cookies[AUTH_COOKIE_NAME];
    socket.user = await verifyAuthToken(token);
    return next();
  } catch (err) {
    return next(new Error(err.message || 'Authentication required.'));
  }
}

// Initialize Socket.io on the shared HTTP server with cookie auth and chat handlers
function initSocket(httpServer, originOption) {
  const corsOrigin =
    typeof originOption === 'function'
      ? (origin, callback) => callback(null, originOption(origin))
      : originOption;

  ioInstance = new Server(httpServer, {
    cors: {
      origin: corsOrigin,
      credentials: true,
    },
  });

  ioInstance.use(socketAuthMiddleware);

  ioInstance.on('connection', (socket) => {
    const userId = socket.user._id.toString();
    socket.join('workspace');
    socket.join(`user:${userId}`);

    const existing = onlineUsers.get(userId);
    onlineUsers.set(userId, {
      _id: userId,
      name: socket.user.name,
      role: socket.user.role,
      connections: (existing?.connections || 0) + 1,
    });

    ioInstance.to('workspace').emit('workspace:online', getOnlineUsersList());

    socket.on('chat:send', async (payload, callback) => {
      try {
        const text = typeof payload?.text === 'string' ? payload.text.trim() : '';
        if (!text || text.length > 500) {
          if (typeof callback === 'function') {
            callback({
              ok: false,
              message: 'Chat message must be between 1 and 500 characters.',
            });
          }
          return;
        }

        const item = await saveActivityRecord({
          type: 'chat',
          action: 'chat:message',
          message: text,
          actor: socket.user._id,
          actorName: socket.user.name,
          actorRole: socket.user.role,
        });

        ioInstance.to('workspace').emit('chat:message', item);

        if (typeof callback === 'function') {
          callback({ ok: true, item });
        }
      } catch (err) {
        if (typeof callback === 'function') {
          callback({ ok: false, message: err.message || 'Could not send message.' });
        }
      }
    });

    socket.on('disconnect', () => {
      const current = onlineUsers.get(userId);
      if (!current) return;

      if (current.connections <= 1) {
        onlineUsers.delete(userId);
      } else {
        current.connections -= 1;
      }

      ioInstance.to('workspace').emit('workspace:online', getOnlineUsersList());
    });
  });

  return ioInstance;
}

// Persist and broadcast a live workspace activity event
async function emitWorkspaceActivity({ action, message, actor }) {
  if (!actor) return null;

  try {
    const item = await saveActivityRecord({
      type: 'activity',
      action,
      message,
      actor: actor._id,
      actorName: actor.name,
      actorRole: actor.role,
    });

    if (ioInstance) {
      ioInstance.to('workspace').emit('workspace:activity', item);
    }

    return item;
  } catch (err) {
    console.error('Failed to emit workspace activity:', err.message);
    return null;
  }
}

module.exports = {
  parseCookies,
  socketAuthMiddleware,
  initSocket,
  emitWorkspaceActivity,
};
