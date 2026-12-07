import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import dotenv from 'dotenv';

import { connectDB, disconnectDB } from './config/db.js';
import routes from './routes/index.js';
import { notFound, errorHandler } from './middleware/errors.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 1050;

const app = express();

// Behind a reverse proxy every request arrives from the proxy's IP. Without
// this, express-rate-limit buckets the whole internet into one counter — so the
// contact form and view endpoints would lock out all visitors at once.
//
// The number is how many proxy hops sit in front of this process:
//   1  Apache/nginx only            (default)
//   2  Cloudflare -> Apache/nginx   (set TRUST_PROXY_HOPS=2)
//
// Get it wrong in the Cloudflare case and req.ip resolves to a Cloudflare edge
// address, so every visitor behind that edge shares one rate-limit bucket.
if (process.env.NODE_ENV === 'production') {
  const hops = Number.parseInt(process.env.TRUST_PROXY_HOPS || '1', 10);
  app.set('trust proxy', Number.isNaN(hops) ? 1 : hops);
}

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(compression());
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(',') || '*' }));
app.use(express.json({ limit: '1mb' }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

app.use('/api', routes);

// In production the Vite build is served by the same process.
const clientDist = path.resolve(__dirname, '../../client/dist');
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use(notFound);
app.use(errorHandler);

connectDB()
  .then(() => {
    const server = app.listen(PORT, () =>
      console.log(`[api] listening on http://localhost:${PORT}`)
    );
    const shutdown = async (signal) => {
      console.log(`\n[api] ${signal} received, shutting down`);
      server.close();
      await disconnectDB();
      process.exit(0);
    };
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  })
  .catch((err) => {
    console.error('[db] connection failed:', err.message);
    process.exit(1);
  });

export default app;
