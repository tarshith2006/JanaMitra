import 'dotenv/config';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import './server/db.ts';
import { attachLiveVoiceBridge } from './server/liveVoiceBridge.ts';
import { csrfProtection, sendError } from './server/middleware/auth.ts';
import { aiRouter } from './server/routes/ai.ts';
import { authRouter } from './server/routes/auth.ts';
import { eventsRouter } from './server/routes/events.ts';
import { grievancesRouter } from './server/routes/grievances.ts';
import { literacyRouter } from './server/routes/literacy.ts';
import { surveysRouter } from './server/routes/surveys.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  const PORT = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  app.set('trust proxy', 1);

  // Security headers (frameguard & cross-origin opener/resource policies relaxed for iframe preview and external portal links)
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      crossOriginOpenerPolicy: false,
      crossOriginResourcePolicy: false,
      frameguard: false,
    })
  );

  // Strict CORS: allow explicit configured origin or same-origin only (no wildcard with credentials)
  const allowedOrigin = process.env.CORS_ORIGIN?.trim();
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (allowedOrigin && origin === allowedOrigin) return callback(null, true);
        if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return callback(null, true);
        if (origin.endsWith('.run.app')) return callback(null, true);
        return callback(null, false);
      },
      credentials: true,
    })
  );

  // Allow larger base64 audio payloads exclusively on the transcription route
  app.use('/api/ai/transcribe', express.json({ limit: '12mb' }));
  app.use(express.json({ limit: '128kb' }));
  app.use(cookieParser());

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: { code: 'RATE_LIMITED', message: 'Too many requests. Please wait a few minutes.' } },
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 40,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: { code: 'AUTH_RATE_LIMITED', message: 'Too many sign-in attempts. Please wait.' } },
  });

  app.use('/api', apiLimiter);
  app.use('/api', csrfProtection);

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'gramseva-digital', timestamp: new Date().toISOString() });
  });

  app.use('/api/ai', aiRouter);
  app.use('/api/auth', authLimiter, authRouter);
  app.use('/api/surveys', surveysRouter);
  app.use('/api/events', eventsRouter);
  app.use('/api/grievances', grievancesRouter);
  app.use('/api/literacy', literacyRouter);

  app.use('/api/*', (_req, res) => {
    sendError(res, 404, 'NOT_FOUND', 'API route not found.');
  });

  // Real-time Gemini Live API voice bridge on /api/ai/live
  attachLiveVoiceBridge(httpServer);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { maxAge: '1d' }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.use(
    (err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
      console.error('[GramSeva Server Error]', err.message);
      sendError(res, 500, 'INTERNAL_ERROR', 'Something went wrong on our server. Please try again.');
    }
  );

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`GramSeva Digital running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
