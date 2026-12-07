/**
 * PM2 process definition for the astaroth API.
 *
 * The API also serves the built SPA from client/dist when NODE_ENV=production,
 * so this single process is the whole public surface — nginx/Caddy just proxies
 * to it.
 *
 * Usage:
 *   pm2 start ecosystem.config.cjs --env production
 *   pm2 logs astaroth-api
 *   pm2 reload astaroth-api        # zero-downtime restart after a deploy
 *   pm2 save && pm2 startup        # survive a reboot
 *
 * .cjs because PM2 loads this with require(), and a plain .js here would be
 * ambiguous if the root package.json ever gains "type": "module".
 */
module.exports = {
  apps: [
    {
      name: 'astaroth-api',
      cwd: './server',
      script: 'src/index.js',

      // Fork, not cluster, and deliberately a single instance: the rate limiter
      // and the in-memory state are per-process, so N instances would multiply
      // every rate limit by N. Scale with a Redis-backed limiter first, then
      // switch this to exec_mode 'cluster'.
      exec_mode: 'fork',
      instances: 1,

      autorestart: true,
      watch: false,
      max_memory_restart: '400M',
      // don't hot-loop if it crashes on boot (bad DATABASE_URL, etc.)
      min_uptime: '20s',
      max_restarts: 10,
      restart_delay: 2000,
      kill_timeout: 5000,

      // server/.env still supplies DATABASE_URL and ADMIN_KEY — keep secrets
      // out of this file, it's committed.
      env: {
        NODE_ENV: 'development',
      },
      env_production: {
        NODE_ENV: 'production',
      },

      error_file: './logs/api-error.log',
      out_file: './logs/api-out.log',
      merge_logs: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    },
  ],
};
