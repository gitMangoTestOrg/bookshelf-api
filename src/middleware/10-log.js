import { createLogger } from '../logger.js';

// Logs each request as one JSON line when its response finishes. Silent unless LOG_LEVEL is set.
export default function requestLog(ctx) {
  const logger = createLogger({ level: ctx.env.LOG_LEVEL, write: (line) => process.stdout.write(`${line}\n`) });
  return (req, res, next) => {
    const started = process.hrtime.bigint();
    const path = new URL(req.url, 'http://localhost').pathname;
    res.on('finish', () => {
      const ms = Number(process.hrtime.bigint() - started) / 1e6;
      logger.info({ time: new Date().toISOString(), method: req.method, path, status: res.statusCode, ms: Math.round(ms * 100) / 100 });
    });
    return next();
  };
}
