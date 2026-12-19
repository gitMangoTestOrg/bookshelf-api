// Reads the configuration from an environment object. Unset values take their defaults; a value that
// cannot be used throws an error that names the variable.
const LOG_LEVELS = ['debug', 'info', 'warn', 'error'];

function wholeNumber(env, name, fallback) {
  const raw = env[name];
  if (raw === undefined || raw === '') return fallback;
  if (!/^\d+$/.test(raw)) throw new Error(`${name} must be a whole number, got "${raw}".`);
  return Number(raw);
}

export function loadConfig(env = process.env) {
  const logLevel = env.LOG_LEVEL || null;
  if (logLevel !== null && !LOG_LEVELS.includes(logLevel)) {
    throw new Error(`LOG_LEVEL must be one of ${LOG_LEVELS.join(', ')}, got "${logLevel}".`);
  }
  return {
    port: wholeNumber(env, 'PORT', 3000),
    dataFile: env.DATA_FILE ?? './data/bookshelf.json',
    logLevel,
    rateLimitPerMinute: wholeNumber(env, 'RATE_LIMIT_PER_MINUTE', 60),
  };
}
