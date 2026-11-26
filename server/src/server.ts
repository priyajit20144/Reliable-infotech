import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import path from 'path';
import dotenv from 'dotenv';
import { connectDB, isConnectedToMongo, getMongoConnectionStatus } from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import requestRoutes from './routes/requestRoutes.js';
import inquiryRoutes from './routes/inquiryRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import supabaseRoutes from './routes/supabaseRoutes.js';
import emailRoutes from './routes/emailRoutes.js';
import testimonialRoutes from './routes/testimonialRoutes.js';

dotenv.config();
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '..', '.env') });
dotenv.config({ path: path.resolve(process.cwd(), 'server', '.env') });

const app = express();
// Reload timestamp for live message sync: 2026-10-08
const PORT = process.env.PORT || 5000;

// Security & Middlewares
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
  process.env.CLIENT_URL,
].filter(Boolean) as string[];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (
        allowedOrigins.includes(origin) ||
        /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);

// Respect pre-parsed body from serverless runtimes
app.use((req, _res, next) => {
  if (req.body && typeof req.body === 'object') {
    (req as any)._body = true;
  }
  next();
});
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use(morgan('dev'));

// Static uploads
const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const uploadDir = isServerless
  ? path.resolve('/tmp', 'uploads')
  : path.resolve(process.cwd(), 'uploads');
app.use('/uploads', express.static(uploadDir));

// API Routes (supports both /api/* and /* for full-stack Vercel serverless routing)
const registerRoute = (basePath: string, router: any) => {
  app.use(`/api${basePath}`, router);
  app.use(basePath, router);
};

registerRoute('/auth', authRoutes);
registerRoute('/projects', projectRoutes);
registerRoute('/custom-requests', requestRoutes);
registerRoute('/project-inquiries', inquiryRoutes);
registerRoute('/conversations', messageRoutes);
registerRoute('/notifications', notificationRoutes);
registerRoute('/admin', adminRoutes);
registerRoute('/contact', contactRoutes);
registerRoute('/upload', uploadRoutes);
registerRoute('/ai', aiRoutes);
registerRoute('/supabase', supabaseRoutes);
registerRoute('/email', emailRoutes);
registerRoute('/testimonials', testimonialRoutes);

import http from 'http';
import { initWebSocketServer, getWebSocketStats } from './services/websocketService.js';

// Health and API status check
app.get(['/api', '/api/', '/api/health', '/health'], (_req, res) => {
  res.json({
    status: 'online',
    platform: 'Reliable Info Tech Platform API',
    database: isConnectedToMongo ? 'MongoDB Atlas' : 'Fallback Store',
    mongoConnected: isConnectedToMongo,
    mongoDetails: getMongoConnectionStatus(),
    webSocket: getWebSocketStats(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    timestamp: new Date().toISOString(),
  });
});

app.get(['/api/ws-status', '/ws-status'], (_req, res) => {
  res.json({
    status: 'online',
    protocol: 'ws',
    path: '/ws',
    ...getWebSocketStats(),
    timestamp: new Date().toISOString(),
  });
});

// Error handling
app.use(errorHandler);

// Start standalone HTTP server with WebSockets
const startServer = async () => {
  await connectDB();
  const httpServer = http.createServer(app);
  initWebSocketServer(httpServer);

  const server = httpServer.listen(PORT, () => {
    console.log(`[Reliable Info Tech Server] Running on http://localhost:${PORT}`);
    console.log(`[Reliable Info Tech WebSocket] Gateway active at ws://localhost:${PORT}/ws`);
  });

  server.on('error', (err: any) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`[Reliable Info Tech Server] Error: Port ${PORT} is already in use.`);
      console.error(`[Reliable Info Tech Server] Stale process detected. Run 'npm run clean:ports' or restart via 'npm run dev'.`);
    } else {
      console.error(`[Reliable Info Tech Server] Server error:`, err);
    }
    process.exit(1);
  });

  // Graceful shutdown handling
  const handleShutdown = (signal: string) => {
    console.log(`\n[Reliable Info Tech Server] Received ${signal}. Closing server gracefully...`);
    server.close(() => {
      console.log('[Reliable Info Tech Server] HTTP server closed.');
      process.exit(0);
    });

    // Timeout safety fallback
    setTimeout(() => {
      console.warn('[Reliable Info Tech Server] Forcing exit after timeout.');
      process.exit(0);
    }, 2000).unref();
  };

  process.on('SIGINT', () => handleShutdown('SIGINT'));
  process.on('SIGTERM', () => handleShutdown('SIGTERM'));
};

if (!process.env.VERCEL && !process.env.VERCEL_ENV && !process.env.AWS_LAMBDA_FUNCTION_NAME) {
  startServer();
}

export { app, startServer };
export default app;
