const LEVELS = { error: 0, warn: 1, info: 2, debug: 3 };
const currentLevel = LEVELS[(process.env.LOG_LEVEL || 'info').toLowerCase()] ?? LEVELS.info;

const sensitiveKeys = ['password', 'token', 'authorization'];

function redact(value) {
    if (!value || typeof value !== 'object') return value;
    const result = Array.isArray(value) ? [] : {};
    for (const [key, val] of Object.entries(value)) {
        if (sensitiveKeys.includes(key.toLowerCase())) {
            result[key] = '[REDACTED]';
        } else if (typeof val === 'object' && val !== null) {
            result[key] = redact(val);
        } else {
            result[key] = val;
        }
    }
    return result;
}

function log(level, ...args) {
    if (LEVELS[level] <= currentLevel) {
        const processed = args.map(arg => (typeof arg === 'object' ? redact(arg) : arg));
        const method = level === 'debug' ? 'log' : level;
        console[method](...processed); // eslint-disable-line no-console
    }
}

export default {
    debug: (...args) => log('debug', ...args),
    info: (...args) => log('info', ...args),
    warn: (...args) => log('warn', ...args),
    error: (...args) => log('error', ...args),
};