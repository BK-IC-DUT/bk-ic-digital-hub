// BK-IC Digital Hub - Fullstack Express Server
import express from 'express';
import http from 'http';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import compression from 'compression';

// Route imports
import { authRouter } from './server/routes/auth.ts';
import { membersRouter } from './server/routes/members.ts';
import { sessionsRouter } from './server/routes/sessions.ts';
import { attendanceRouter } from './server/routes/attendance.ts';
import { feedbackRouter } from './server/routes/feedback.ts';
import { tasksRouter } from './server/routes/tasks.ts';
import { evaluationsRouter } from './server/routes/evaluations.ts';
import { notificationsRouter } from './server/routes/notifications.ts';
import { reportsRouter } from './server/routes/reports.ts';
import { auditRouter } from './server/routes/audit.ts';
import { cmsRouter } from './server/routes/cms.ts';
import { penaltiesRouter } from './server/routes/penalties.ts';
import { db } from './server/db.ts';
import { authenticateUser } from './server/middleware/auth.ts';
import { syncSessionsLifecycle } from './server/timeUtils.ts';
import { processFeedbackLifecycle } from './server/services/feedbackLifecycle.ts';
import { pruneAndArchiveOldSessions } from './server/services/sessionArchiveService.ts';
import { syncFacebookNews, NEWS_IMAGE_DIR, NEWS_IMAGE_ROUTE } from './server/services/facebookNewsSync.ts';
import { sanitizeSmtpHost, sanitizeSmtpUser, sanitizeSmtpPass } from './server/services/emailService.ts';

dotenv.config();

if (process.env.SMTP_HOST) {
  process.env.SMTP_HOST = sanitizeSmtpHost(process.env.SMTP_HOST);
}
if (process.env.SMTP_USER) {
  process.env.SMTP_USER = sanitizeSmtpUser(process.env.SMTP_USER);
}
if (process.env.SMTP_PASS) {
  process.env.SMTP_PASS = sanitizeSmtpPass(process.env.SMTP_PASS);
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = parseInt(process.env.PORT || '3000', 10);
  const isProduction = process.env.NODE_ENV === 'production';

  // Trust proxy for secure cookies and reverse proxies (Nginx, Caddy, Cloudflare, Traefik, Cloud Run)
  app.set('trust proxy', 1);

  // CORS Configuration - Always allow same-origin requests (required for ES modules & custom domains)
  // plus explicitly configured APP_URL, RENDER_EXTERNAL_URL, and CORS_ORIGIN origins.
  const allowedOrigins = [
    process.env.APP_URL?.replace(/\/$/, ''),
    process.env.VITE_APP_URL?.replace(/\/$/, ''),
    process.env.RENDER_EXTERNAL_URL?.replace(/\/$/, ''),
    ...(process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',').map(s => s.trim().replace(/\/$/, '')) : [])
  ].filter(Boolean) as string[];

  app.use(cors((req, callback) => {
    const origin = req.header('Origin');
    // Allow requests with no origin (navigation, mobile apps, curl, server-to-server)
    if (!origin) return callback(null, { origin: true, credentials: true });

    // Always allow same-origin requests (e.g. ES <script type="module"> & API calls on custom domains like bkic.studio)
    const requestHost = (req.header('X-Forwarded-Host') || req.header('Host') || '').split(',')[0].trim().toLowerCase();
    try {
      if (requestHost && new URL(origin).host.toLowerCase() === requestHost) {
        return callback(null, { origin: true, credentials: true });
      }
    } catch {
      // Ignore malformed origin URL
    }

    // In development, allow localhost origins
    if (!isProduction && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      return callback(null, { origin: true, credentials: true });
    }
    if (allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
      return callback(null, { origin: true, credentials: true });
    }
    return callback(new Error(`CORS policy does not allow access from origin ${origin}`));
  }));

  // Gzip/Brotli text responses (JS, CSS, HTML, JSON): cuts transfer size ~70% on slow networks
  app.use(compression());

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // System Health Check Endpoint (Public for Cloud Run / Render / uptime monitors)
  app.get(['/api/health', '/healthz'], (req, res) => {
    const store = db.get();
    res.json({
      status: 'ok',
      service: 'BK-IC Digital Hub Fullstack API',
      version: '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      uptimeSec: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      timezone: 'Asia/Ho_Chi_Minh',
      database: {
        status: 'healthy',
        usersCount: store.users?.length || 0,
        sessionsCount: store.sessions?.length || 0,
        attendanceCount: store.attendance?.length || 0,
        unitsCount: store.units?.length || 0
      }
    });
  });

  // Global Session and Authentication Resolver
  app.use(authenticateUser);

  // Authentication & Account Routes
  app.use('/api/auth', authRouter);

  // Requirement P0.3 & Requirement 4: Backend enforcement - Block business APIs if user is in recovery session
  app.use('/api', (req, res, next) => {
    // Skip public site settings and CMS read-only queries
    if (
      req.path === '/settings' ||
      req.path === '/site-settings' ||
      req.path === '/system/time' ||
      req.path === '/public/projects' ||
      req.path === '/public/events' ||
      req.path === '/public/news' ||
      req.path === '/applications' ||
      req.path === '/applications/track' ||
      req.path === '/recruitment/waitlist' ||
      req.path.startsWith('/attendance/session-info')
    ) {
      return next();
    }

    if (req.session?.isRecoverySession || req.user?.mustChangePassword || req.user?.isRecoverySession) {
      return res.status(403).json({
        success: false,
        code: 'MUST_CHANGE_PASSWORD',
        message:
          'Bạn đang trong phiên đăng nhập khôi phục bằng mật khẩu tạm thời. Vui lòng hoàn tất việc đặt mật khẩu mới trước khi truy cập bất kỳ tính năng nghiệp vụ nào của hệ thống.'
      });
    }
    next();
  });

  app.use('/api/members', membersRouter);
  app.use('/api/sessions', sessionsRouter);
  app.use('/api/attendance', attendanceRouter);
  app.use('/api/feedback', feedbackRouter);
  app.use('/api/tasks', tasksRouter);
  app.use('/api/evaluations', evaluationsRouter);
  app.use('/api/notifications', notificationsRouter);
  app.use('/api/reports', reportsRouter);
  app.use('/api/audit-logs', auditRouter);
  app.use('/api/penalties', penaltiesRouter);
  app.use('/api', cmsRouter);

  // Serve Member Avatar repository and Club media statically with browser caching
  // Member avatar static serving (zero cache in development so new uploads/replacements show immediately)
  const avtMaxAge = process.env.NODE_ENV === 'production' ? '7d' : 0;
  app.use('/imageAVT', express.static(path.resolve(__dirname, 'public/imageAVT'), { maxAge: avtMaxAge, etag: true, lastModified: true }));
  app.use('/images', express.static(path.resolve(__dirname, 'public/images'), { maxAge: '7d', etag: true, lastModified: true }));
  // Images of news auto-synced from the fanpage live in the persistent data volume
  app.use(NEWS_IMAGE_ROUTE, express.static(NEWS_IMAGE_DIR, { maxAge: '7d', etag: true, lastModified: true }));
  app.use('/icons', express.static(path.resolve(__dirname, 'public/icons'), { maxAge: '30d', etag: true, lastModified: true }));

  // Guard: Any unmatched /api/* route returns clean JSON 404 instead of SPA HTML
  app.use('/api', (req, res) => {
    res.status(404).json({
      success: false,
      code: 'API_ENDPOINT_NOT_FOUND',
      message: `Đường dẫn API "${req.method} ${req.originalUrl}" không tồn tại trên hệ thống.`
    });
  });

  const httpServer = http.createServer(app);

  // Frontend Serving: Vite middleware in Dev, Static pre-built files in Prod
  if (!isProduction) {
    // Loaded only in development so production never pays Vite's startup time and memory
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: {
          server: httpServer
        }
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('[BK-IC Server] Vite development middleware mounted with HTTP server HMR.');
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    // Hashed assets in /dist/assets can be cached for 1 year immutable
    app.use('/assets', express.static(path.resolve(distPath, 'assets'), { maxAge: '1y', immutable: true }));
    app.use(express.static(distPath, { maxAge: '1d', index: false }));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
    console.log('[BK-IC Server] Serving static production build from /dist with SPA fallback.');
  }

  // Global Error Handler - Prevents stack trace leak in production
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('[BK-IC Server] Unhandled error:', err.message || err);
    res.status(err.status || 500).json({
      success: false,
      message: isProduction ? 'Đã xảy ra lỗi máy chủ nội bộ. Vui lòng liên hệ Quản trị viên.' : (err.message || 'Lỗi hệ thống')
    });
  });

  const server = httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`[BK-IC Server] Running on http://0.0.0.0:${PORT} (ENV: ${process.env.NODE_ENV || 'development'})`);
    console.log(`[BK-IC Server] Health endpoint: http://0.0.0.0:${PORT}/api/health`);
  });

  // Synchronize training session status and attendance lifecycle on server startup
  // Synchronize database with Cloud Firestore (if configured)
  try {
    await db.syncWithCloud();
  } catch (err) {
    console.error('[BK-IC Server] Initial Cloud Firestore sync error:', err);
  }

  const initialStore = db.get();
  const initChanged = syncSessionsLifecycle(initialStore);
  const initFeedbackChanged = await processFeedbackLifecycle(initialStore);
  const initArchiveResult = pruneAndArchiveOldSessions(initialStore, 30);
  if (initChanged || initFeedbackChanged || initArchiveResult.prunedCount > 0) {
    db.save();
    console.log('[BK-IC Server] Initial training sessions lifecycle synchronized.');
  }

  // Autonomous background lifecycle scheduler (runs every 20 seconds)
  // Ensures session states (scheduled -> ongoing -> ended), attendance (open -> closed),
  // feedback 24h warning emails, closing penalty tickets, and 30-day session archival
  // are executed autonomously to prevent database bloat and memory overload.
  let isProcessingLifecycle = false;
  const lifecycleInterval = setInterval(async () => {
    if (isProcessingLifecycle) return;
    isProcessingLifecycle = true;
    try {
      const store = db.get();
      const changedSync = syncSessionsLifecycle(store);
      const changedFeedback = await processFeedbackLifecycle(store);
      const archiveResult = pruneAndArchiveOldSessions(store, 30);
      if (changedSync || changedFeedback || archiveResult.prunedCount > 0) {
        db.save();
      }
    } catch (err) {
      console.error('[BK-IC Server] Lifecycle scheduler error:', err);
    } finally {
      isProcessingLifecycle = false;
    }
  }, 20000);

  // Facebook fanpage → homepage news auto-sync (on boot, then every FACEBOOK_SYNC_INTERVAL_MIN minutes).
  // Disable with FACEBOOK_SYNC_ENABLED=false.
  let facebookSyncInterval: NodeJS.Timeout | null = null;
  if (process.env.FACEBOOK_SYNC_ENABLED !== 'false') {
    const intervalMin = Math.max(5, parseInt(process.env.FACEBOOK_SYNC_INTERVAL_MIN || '30', 10) || 30);
    let isSyncingFacebook = false;
    const runFacebookSync = async () => {
      if (isSyncingFacebook) return;
      isSyncingFacebook = true;
      try {
        const { added, changed } = await syncFacebookNews(db.get());
        if (changed) db.save();
        if (added > 0) console.log(`[FacebookNewsSync] Imported ${added} new fanpage post(s).`);
      } catch (err: any) {
        console.warn('[FacebookNewsSync] Sync failed:', err?.message || err);
      } finally {
        isSyncingFacebook = false;
      }
    };
    runFacebookSync();
    facebookSyncInterval = setInterval(runFacebookSync, intervalMin * 60 * 1000);
  }

  // Keep-alive for Render's free plan, which stops the service after ~15 minutes without inbound
  // traffic. Requesting our own public URL counts as traffic. Render sets RENDER_EXTERNAL_URL
  // automatically; set KEEP_ALIVE_URL on other hosts, or KEEP_ALIVE_ENABLED=false to turn it off.
  let keepAliveInterval: NodeJS.Timeout | null = null;
  const keepAliveBase = (process.env.KEEP_ALIVE_URL || process.env.RENDER_EXTERNAL_URL || '').replace(/\/$/, '');
  if (keepAliveBase && process.env.KEEP_ALIVE_ENABLED !== 'false') {
    keepAliveInterval = setInterval(() => {
      fetch(`${keepAliveBase}/healthz`, { signal: AbortSignal.timeout(20000) }).catch((err) => {
        console.warn('[KeepAlive] Self-ping failed:', err?.message || err);
      });
    }, 10 * 60 * 1000);
    console.log(`[KeepAlive] Self-ping enabled: ${keepAliveBase}/healthz every 10 minutes.`);
  }

  // Graceful shutdown
  const shutdown = (signal: string) => {
    console.log(`[BK-IC Server] Received ${signal}. Saving database and shutting down gracefully...`);
    clearInterval(lifecycleInterval);
    if (facebookSyncInterval) clearInterval(facebookSyncInterval);
    if (keepAliveInterval) clearInterval(keepAliveInterval);
    db.save();
    db.createBackup();
    server.close(() => {
      console.log('[BK-IC Server] HTTP server closed.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

startServer().catch(err => {
  console.error('[BK-IC Server] Failed to start:', err);
  process.exit(1);
});
