'use strict';

// Import necessary modules
const dotenv = require('dotenv').config();

// Sentry (initialize before all other modules so it can instrument them)
const Sentry = require('@sentry/node');
const sentryEnabled = process.env.SENTRY_ENABLED === 'true';
const sentryDsn = process.env.SENTRY_DSN;
const parsedSentryTracesSampleRate = parseFloat(process.env.SENTRY_TRACES_SAMPLE_RATE);
const sentryTracesSampleRate = Number.isFinite(parsedSentryTracesSampleRate) ? parsedSentryTracesSampleRate : 0.5;

if (sentryEnabled && sentryDsn && sentryDsn !== '') {
    Sentry.init({
        dsn: sentryDsn,
        environment: process.env.NODE_ENV || 'development',
        tracesSampleRate: sentryTracesSampleRate,
    });
}

const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const fs = require('fs');
const httpolyglot = require('httpolyglot');
const ngrok = require('@ngrok/ngrok');
const socketIO = require('socket.io');
const axios = require('axios');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const path = require('path');
const yaml = require('js-yaml');
const swaggerUi = require('swagger-ui-express');
const webpush = require('web-push');
const packageJson = require('../package.json');
const { isTrustedPushEndpoint, MAX_PUSH_SUBSCRIPTIONS_PER_USER } = require('./pushEndpoint');
const { FailedAttemptLimiter } = require('./failedAttemptLimiter');
const { getIceServers } = require('./iceServers');

// Logs
const logs = require('./logs');
const log = new logs('server');

// Middlewares
const { applyEmbedHeaders, embedAllowedOrigins, embedCsp } = require('./middleware/embedHeaders');

//log.error('Sentry test error', new Error('This is a test error to verify Sentry integration'));

// Public directory location
const PUBLIC_DIR = path.join(__dirname, '../', 'public');

// Home page/client
const HOME = path.join(PUBLIC_DIR, '/index.html');

// App version shown in the home page footer
const APP_VERSION = `v${packageJson.version}`;

// Serve the home page with the {{APP_VERSION}} placeholder replaced
function sendHome(res) {
    fs.readFile(HOME, 'utf8', (err, html) => {
        if (err) {
            log.error('Error reading home page', err.message);
            return res.status(500).send('Internal Server Error');
        }
        res.type('html').send(html.replace(/{{APP_VERSION}}/g, APP_VERSION));
    });
}

// Privacy page
const PRIVACY = path.join(PUBLIC_DIR, '/privacy.html');

// Locales directory location
const LOCALES_DIR = path.join(__dirname, 'locales');

function getAvailableLocales() {
    try {
        return fs
            .readdirSync(LOCALES_DIR, { withFileTypes: true })
            .filter((dirent) => dirent.isFile() && dirent.name.endsWith('.json'))
            .map((dirent) => path.basename(dirent.name, '.json'))
            .filter(Boolean)
            .sort();
    } catch (error) {
        log.warn('Unable to read locales directory', {
            directory: LOCALES_DIR,
            error: error.message,
        });
        return [];
    }
}

// Default room used when no room name is provided (preserves single-lobby behavior)
const DEFAULT_ROOM = 'public';

// Map to store connected users (key: room+username composite, value: socket)
const users = new Map();

// Map to store user media status (key: room+username composite)
const userMediaStatus = new Map();

// Statuses a user can choose. 'in-call' is not one of them: it is derived from the active calls.
const USER_STATUSES = ['available', 'away', 'dnd'];

// Map to store push subscriptions (key: room+username composite -> PushSubscription[])
const pushSubscriptions = new Map();

// Map to track concurrent Socket.IO connections per client IP (anti-abuse)
const socketConnectionsPerIp = new Map();

// Map to track active call sessions (always tracked, independent of webhooks).
// Used for call-duration webhook reporting and the /calls, /rooms and /stats
// API endpoints. (key: room + sorted participant pair -> { startedAt, caller, callee, room })
const callSessions = new Map();

// Tracks call invitations relayed by the server, allowing the caller to cancel a ring before
// signaling starts without permitting unrelated room members to send disruptive 'leave' messages.
// The key is directional so that only the invited callee can accept, never the caller itself
// (key: invitationKey(room, caller, callee)).
const pendingCallInvitations = new Set();

// One-time consent granted by a callee to a specific caller after the callee accepted an
// incoming call via the offerAccept -> offerCreate handshake. Required before a raw 'offer'
// signaling message is relayed; prevents an attacker from pushing an offer straight to a
// victim and triggering the client's auto-answer path (key: roomKey(room, callee) -> { caller, expiresAt }).
const pendingOfferConsent = new Map();

// Tracks the pair of users currently exchanging signaling for a consented call (populated once
// a consented 'offer' is relayed). Required before 'answer'/'candidate'/media-status signaling
// is relayed, so only the two participants of that call can exchange it (key: callKey(room, a, b)).
const activeSignalingPairs = new Map();

// Calls of users whose connection dropped: the call ends when the timer fires, unless the same
// client signs in again first (key: roomKey(room, user) -> { sessionToken, timer }).
const interruptedCalls = new Map();
const CALL_RESUME_MS = 3000;

// Timestamp (ms) when the server process started, used for uptime reporting.
const serverStartedAt = Date.now();

function parseNonNegativeInt(value, fallback) {
    if (value === undefined || value === '') return fallback;
    const parsed = Number.parseInt(value, 10);
    return Number.isInteger(parsed) && parsed >= 0 ? parsed : fallback;
}

function parsePositiveInt(value, fallback) {
    const parsed = Number.parseInt(value, 10);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

// Configuration settings
const config = {
    hostPasswordEnabled: process.env.HOST_PASSWORD_ENABLED === 'true',
    hostPassword: process.env.HOST_PASSWORD || '',
    apiKeySecret: process.env.API_KEY_SECRET,
    // Comma-separated list of API endpoints an admin can disable, e.g.
    // API_DISABLED_ENDPOINTS="rooms,calls,stats,users-details"
    // Supported tokens: rooms | calls | stats | users | users-details | connected
    apiDisabledEndpoints: (process.env.API_DISABLED_ENDPOINTS || '')
        .split(',')
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean),
    pushEnabled: process.env.PUSH_ENABLED === 'true',
    pushVapidPublicKey: process.env.PUSH_VAPID_PUBLIC_KEY || '',
    pushVapidPrivateKey: process.env.PUSH_VAPID_PRIVATE_KEY || '',
    pushVapidEmail: process.env.PUSH_VAPID_EMAIL || 'mailto:admin@example.com',
    ringTimeout: parseInt(process.env.RINGING_TIMEOUT, 10) || 30,
    roomMaxParticipants: parseNonNegativeInt(process.env.ROOM_MAX_PARTICIPANTS, 0),
    // Outbound webhooks for call lifecycle events (external integrations)
    webhookEnabled: process.env.WEBHOOK_ENABLED === 'true',
    webhookUrl: process.env.WEBHOOK_URL || '',
    webhookSecret: process.env.WEBHOOK_SECRET || '',
    webhookTimeoutMs: parseInt(process.env.WEBHOOK_TIMEOUT_MS, 10) || 5000,
    // Anti-abuse / rate limiting
    rateLimitEnabled: process.env.RATE_LIMIT_ENABLED !== 'false',
    rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 60 * 1000,
    rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX, 10) || 300,
    hostPasswordRateLimitWindowMs: parsePositiveInt(process.env.HOST_PASSWORD_RATE_LIMIT_WINDOW_MS, 60 * 1000),
    hostPasswordRateLimitMax: parseNonNegativeInt(process.env.HOST_PASSWORD_RATE_LIMIT_MAX, 5),
    socketMaxConnectionsPerIp: parseNonNegativeInt(process.env.SOCKET_MAX_CONNECTIONS_PER_IP, 20),
    socketRateLimitWindowMs: parsePositiveInt(process.env.SOCKET_RATE_LIMIT_WINDOW_MS, 10 * 1000),
    socketRateLimitMax: parseNonNegativeInt(process.env.SOCKET_RATE_LIMIT_MAX, 100),
    apiBasePath: '/api/v1',
    swaggerDocument: yaml.load(fs.readFileSync(path.join(__dirname, '/api/swagger.yaml'), 'utf8')),
};

const hostPasswordAttemptLimiter = new FailedAttemptLimiter({
    maxAttempts: config.hostPasswordRateLimitMax,
    windowMs: config.hostPasswordRateLimitWindowMs,
});

// If no room password is specified, a random one is generated (if room password is enabled)
config.hostPassword = process.env.HOST_PASSWORD || (config.hostPasswordEnabled ? generatePassword() : '');

// Configure Web Push if enabled
if (config.pushEnabled && config.pushVapidPublicKey && config.pushVapidPrivateKey) {
    webpush.setVapidDetails(config.pushVapidEmail, config.pushVapidPublicKey, config.pushVapidPrivateKey);
    log.info('Web Push', { enabled: true });
} else if (config.pushEnabled) {
    log.warn('Web Push', { enabled: false, reason: 'VAPID keys not configured. Run: npm run generate-vapid-keys' });
    config.pushEnabled = false;
}

// Configure outbound webhooks if enabled
if (config.webhookEnabled && config.webhookUrl) {
    log.info('Webhooks', { enabled: true, url: config.webhookUrl, signed: !!config.webhookSecret });
} else if (config.webhookEnabled) {
    log.warn('Webhooks', { enabled: false, reason: 'WEBHOOK_URL not configured' });
    config.webhookEnabled = false;
}

const ngrokEnabled = process.env.NGROK_ENABLED === 'true';
const ngrokAuthToken = process.env.NGROK_AUTH_TOKEN;

// Handle Cors

const cors_origin = process.env.CORS_ORIGIN;
const cors_methods = process.env.CORS_METHODS;

let corsOrigin = '*';
let corsMethods = ['GET', 'POST'];

if (cors_origin && cors_origin !== '*') {
    try {
        corsOrigin = JSON.parse(cors_origin);
    } catch (error) {
        log.error('Error parsing CORS_ORIGIN', error.message);
    }
}

if (cors_methods && cors_methods !== '') {
    try {
        corsMethods = JSON.parse(cors_methods);
    } catch (error) {
        log.error('Error parsing CORS_METHODS', error.message);
    }
}

const corsOptions = {
    origin: corsOrigin,
    methods: corsMethods,
};

// Create Express application
const app = express();

// Server configurations
const port = process.env.PORT || 4000;
const host = process.env.HOST || `http://localhost:${port}`;
const apiDocs = host + config.apiBasePath + '/docs';

// Define paths to the SSL key and certificate files
const keyPath = path.join(__dirname, 'ssl/key.pem');
const certPath = path.join(__dirname, 'ssl/cert.pem');

// Read SSL key and certificate files securely
const options = {
    key: fs.readFileSync(keyPath, 'utf-8'),
    cert: fs.readFileSync(certPath, 'utf-8'),
};

// Server both http and https
const server = httpolyglot.createServer(options, app);

// Create WebSocket server using Socket.io on top of HTTP server
const io = socketIO(server);

// Server config
function getServerConfig(tunnelHttps = false) {
    return {
        ice: getIceServers(),
        host: {
            password_enabled: config.hostPasswordEnabled,
            password: config.hostPassword,
        },
        api_key_secret: config.apiKeySecret,
        api_docs: apiDocs,
        embed: {
            allowedOrigins: embedAllowedOrigins.length ? embedAllowedOrigins : 'any',
            csp: embedCsp ? embedCsp.csp : 'not set (embedding allowed from any origin)',
        },
        running_at: tunnelHttps ? tunnelHttps : host,
        environment: process.env.NODE_ENV || 'development',
        appVersion: packageJson.version,
        nodeVersion: process.versions.node,
    };
}

// Handle Ngrok
async function ngrokStart() {
    try {
        await ngrok.authtoken(ngrokAuthToken);
        const listener = await ngrok.forward({ addr: port });
        const tunnelUrl = listener.url();
        log.info('Server config', getServerConfig(tunnelUrl));
    } catch (err) {
        log.warn('Ngrok Start error', err);
        await ngrok.kill();
        process.exit(1);
    }
}

// Trust proxy configuration (required for correct client IP detection and
// rate limiting when running behind a reverse proxy such as Nginx/Apache).
// Set TRUST_PROXY to a number of hops (e.g. 1) or a boolean. Defaults to off
// so req.ip reflects the direct connection and cannot be spoofed via headers.
if (process.env.TRUST_PROXY && process.env.TRUST_PROXY !== 'false') {
    let trustProxyValue;
    if (process.env.TRUST_PROXY === 'true') {
        trustProxyValue = true;
    } else if (/^\d+$/.test(process.env.TRUST_PROXY)) {
        trustProxyValue = parseInt(process.env.TRUST_PROXY, 10);
    } else {
        trustProxyValue = process.env.TRUST_PROXY;
    }
    app.set('trust proxy', trustProxyValue);
    log.info('Trust proxy', { value: trustProxyValue });
}

// Global rate limiter to mitigate abuse/brute-force against HTTP endpoints.
const apiRateLimiter = rateLimit({
    windowMs: config.rateLimitWindowMs,
    max: config.rateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests, please try again later.' },
    handler: (req, res, next, options) => {
        log.warn('Rate limit exceeded', { ip: req.ip, path: req.originalUrl });
        res.status(options.statusCode).json(options.message);
    },
});

// Configure Express middleware BEFORE starting the server
app.use(cors(corsOptions)); // Handle cors options
app.use(helmet.noSniff()); // Enable content type sniffing prevention
app.use(applyEmbedHeaders); // Apply iframe embedding restrictions (CSP frame-ancestors / X-Frame-Options)
app.get(['/', '/index.html'], (req, res) => sendHome(res)); // Serve the home page with injected app version
app.use(express.static(PUBLIC_DIR, { index: false })); // Serve static files from the 'public' directory
app.use(express.json()); // Api parse body data as json
if (config.rateLimitEnabled) {
    app.use(apiRateLimiter); // Throttle requests per IP to prevent abuse
}
app.use(config.apiBasePath + '/docs', swaggerUi.serve, swaggerUi.setup(config.swaggerDocument)); // api docs

// Logs requests
app.use((req, res, next) => {
    log.debug('New request', {
        //headers: req.headers,
        body: req.body,
        method: req.method,
        path: req.originalUrl,
    });
    next();
});

// Serve the privacy policy page
app.get('/privacy', (req, res) => {
    res.sendFile(PRIVACY);
});

// List available locales (derived from app/locales/*.json)
app.get('/locales', (req, res) => {
    const locales = getAvailableLocales();
    res.json({ locales: locales.length > 0 ? locales : ['en'] });
});

// Get translations for a specific language
app.get('/translations/:locale', (req, res) => {
    try {
        const locale = String(req.params.locale || 'en').toLowerCase();
        const validLocales = getAvailableLocales();

        if (validLocales.length > 0 && !validLocales.includes(locale)) {
            return res.status(400).json({ error: 'Invalid locale' });
        }

        const translationPath = path.join(LOCALES_DIR, `${locale}.json`);
        if (!fs.existsSync(translationPath)) {
            return res.status(400).json({ error: 'Invalid locale' });
        }
        const translations = JSON.parse(fs.readFileSync(translationPath, 'utf8'));

        res.json({
            locale: locale,
            translations: translations,
        });
    } catch (error) {
        log.error('Error fetching translations', error.message);
        res.status(500).json({ error: 'Error loading translations' });
    }
});

// Direct Join room
app.get('/join/', (req, res) => {
    if (Object.keys(req.query).length > 0) {
        log.debug('Request query', req.query);

        const { user, call, room, password } = req.query;
        // http://localhost:8000/join?room=Support
        // http://localhost:8000/join?user=user1
        // http://localhost:8000/join?user=user2&call=user1
        // http://localhost:8000/join?user=user2&call=user1&video=0 (camera off, audio=0 for the mic)
        // http://localhost:8000/join?user=user1&password=123456789
        // http://localhost:8000/join?user=user2&call=user1&password=123456789

        // Open the home page with the room prefilled when only a room is provided
        if (!user && room) {
            if (!isValidUsername(room)) {
                return notFound(res);
            }
            return sendHome(res);
        }

        if (config.hostPasswordEnabled) {
            const ip = req.ip;
            const retryAfterMs = hostPasswordAttemptLimiter.retryAfterMs(ip);
            if (retryAfterMs > 0) {
                res.set('Retry-After', String(Math.ceil(retryAfterMs / 1000)));
                log.warn('Host password attempt limit exceeded', { ip, transport: 'direct-join' });
                return res.status(429).json({ error: 'Too many password attempts. Please try again later.' });
            }
            if (password !== config.hostPassword) {
                hostPasswordAttemptLimiter.recordFailure(ip);
                return unauthorized(res);
            }
            hostPasswordAttemptLimiter.reset(ip);
        }

        const isValidUser = isValidUsername(user);
        log.debug('isValidUser', { user: user, valid: isValidUser });
        if (!isValidUser) {
            return unauthorized(res);
        }

        const isValidCall = call ? isValidUsername(call) : true;
        log.debug('isValidCall', { call: call, valid: isValidCall });
        if (call && !isValidCall) {
            return unauthorized(res);
        }

        if (user || (user && call)) {
            return sendHome(res);
        }
        return notFound(res);
    }
    return notFound(res);
});

app.get(`${config.apiBasePath}/connected`, (req, res) => {
    // Check if the user is authorized for this API call
    if (!isAuthorized(req)) {
        log.debug('Unauthorized API call: Get Connected', {
            headers: req.headers,
            body: req.body,
        });
        return res.status(403).json({ error: getUnauthorizedError() });
    }
    if (blockIfDisabled('connected', res)) return;

    //log.debug(req.query);
    const { user } = req.query;
    if (!user) {
        return res.status(400).json({ error: 'User not provided in request query' });
    }

    // Room scoping: default to the public room so the generated call links are
    // always valid (caller and callee must be in the same room). Target a
    // custom room with ?room=Name.
    const room = sanitizeRoom(req.query.room);
    const roomParam = `&room=${encodeURIComponent(room)}`;

    // Construct the base URL (simplified)
    const baseUrl = `${req.protocol}://${req.get('Host')}`;

    // Generate the password part dynamically based on hostPasswordEnabled
    const password = config.hostPasswordEnabled ? `&password=${encodeURIComponent(config.hostPassword)}` : '';

    // Retrieve the list of connected users in the target room
    const users = getConnectedUsers(room);
    if (!users || typeof users.values !== 'function') {
        return res.status(500).json({ error: 'Unable to retrieve connected users' });
    }

    // Generate a list of user-to-call links for the provided user
    const connected = Array.from(users.values()).reduce((acc, connectedUser) => {
        if (user !== connectedUser) {
            acc.push(
                `${baseUrl}/join?user=${encodeURIComponent(user)}&call=${encodeURIComponent(connectedUser)}${roomParam}${password}`
            );
        }
        return acc;
    }, []);

    // Return the list of connected users that the provided user can call
    return res.json({ connected });
});

// Axios API requests
app.get(`${config.apiBasePath}/users`, (req, res) => {
    // check if user is authorized for the API call
    if (!isAuthorized(req)) {
        log.debug('Unauthorized API call: Get Users', {
            headers: req.headers,
            body: req.body,
        });
        return res.status(403).json({ error: getUnauthorizedError() });
    }
    if (blockIfDisabled('users', res)) return;
    const room = req.query.room ? sanitizeRoom(req.query.room) : undefined;

    // Rich descriptors (room, media status, availability, connectedAt) when
    // ?details=true, otherwise the backward-compatible array of usernames.
    if (String(req.query.details) === 'true') {
        if (blockIfDisabled('users-details', res)) return;
        return res.json({ users: getConnectedUsersDetailed(room) });
    }

    // Retrieve the list of connected users (optionally scoped to a room)
    const users = getConnectedUsers(room);
    return res.json({ users });
});

// List active rooms with user counts and active call counts.
app.get(`${config.apiBasePath}/rooms`, (req, res) => {
    if (!isAuthorized(req)) {
        log.debug('Unauthorized API call: Get Rooms', { headers: req.headers });
        return res.status(403).json({ error: getUnauthorizedError() });
    }
    if (blockIfDisabled('rooms', res)) return;
    return res.json({ rooms: getRoomsSummary() });
});

// List active calls, optionally scoped to a room.
app.get(`${config.apiBasePath}/calls`, (req, res) => {
    if (!isAuthorized(req)) {
        log.debug('Unauthorized API call: Get Calls', { headers: req.headers });
        return res.status(403).json({ error: getUnauthorizedError() });
    }
    if (blockIfDisabled('calls', res)) return;
    const room = req.query.room ? sanitizeRoom(req.query.room) : undefined;
    const calls = getActiveCalls(room);
    return res.json({ count: calls.length, calls });
});

// Aggregate server statistics: version, uptime, users, rooms and active calls.
app.get(`${config.apiBasePath}/stats`, (req, res) => {
    if (!isAuthorized(req)) {
        log.debug('Unauthorized API call: Get Stats', { headers: req.headers });
        return res.status(403).json({ error: getUnauthorizedError() });
    }
    if (blockIfDisabled('stats', res)) return;
    const rooms = getRoomsSummary();
    return res.json({
        version: packageJson.version,
        startedAt: serverStartedAt,
        uptimeSeconds: Math.round((Date.now() - serverStartedAt) / 1000),
        totalUsers: users.size,
        totalRooms: rooms.length,
        totalActiveCalls: callSessions.size,
        rooms,
    });
});

// Get VAPID public key for push subscription
app.get(`${config.apiBasePath}/vapidPublicKey`, (req, res) => {
    if (!config.pushEnabled) {
        return res.json({ enabled: false });
    }
    return res.json({ enabled: true, vapidPublicKey: config.pushVapidPublicKey });
});

// Handle push subscription update via REST (for service worker pushsubscriptionchange)
app.post(`${config.apiBasePath}/pushSubscription`, express.json(), (req, res) => {
    if (!config.pushEnabled) {
        return res.status(400).json({ error: 'Push notifications not enabled' });
    }
    const { subscription } = req.body || {};
    if (!subscription || !isTrustedPushEndpoint(subscription.endpoint)) {
        return res.status(400).json({ error: 'Invalid subscription' });
    }
    // We can't reliably map this to a username from REST alone,
    // but we store it for resubscription change events
    log.debug('Push subscription updated via REST');
    return res.json({ success: true });
});

// Check if Host password required
app.get('/api/hostPassword', (req, res) => {
    const isPasswordRequired = config.hostPasswordEnabled;
    res.json({ isPasswordRequired });
});

// Check if Host password valid
app.post('/api/hostPasswordValidate', (req, res) => {
    const ip = req.ip;
    const retryAfterMs = hostPasswordAttemptLimiter.retryAfterMs(ip);
    if (config.hostPasswordEnabled && retryAfterMs > 0) {
        res.set('Retry-After', String(Math.ceil(retryAfterMs / 1000)));
        log.warn('Host password attempt limit exceeded', { ip, transport: 'http' });
        return res.status(429).json({ success: false, error: 'Too many password attempts. Please try again later.' });
    }

    const { password } = req.body || {};
    const success = typeof password === 'string' && password === config.hostPassword;
    if (config.hostPasswordEnabled) {
        if (success) {
            hostPasswordAttemptLimiter.reset(ip);
        } else {
            hostPasswordAttemptLimiter.recordFailure(ip);
        }
    }
    return res.json({ success });
});

// Sentry error handler (must be registered before other error handlers)
if (sentryEnabled && sentryDsn && sentryDsn !== '') {
    Sentry.setupExpressErrorHandler(app);
}

// Page not found
app.use((req, res) => {
    return notFound(res);
});

// Page not found
function notFound(res) {
    res.json({ data: '404 not found' });
}

// Unauthorized
function unauthorized(res) {
    res.json({ data: '401 Unauthorized' });
}

// Published in the templates, never accepted
const DEFAULT_API_KEY_SECRET = 'call_me_api_key_secret';

// False while API_KEY_SECRET is unset or still the published default: the REST API stays closed
const hasOwnApiKey = () => Boolean(config.apiKeySecret) && config.apiKeySecret !== DEFAULT_API_KEY_SECRET;

const getUnauthorizedError = () =>
    hasOwnApiKey() ? 'Unauthorized!' : 'Set your own API_KEY_SECRET to use the REST API.';

// Utility function to check API key authorization.
// Fails closed: an unset/empty or default API_KEY_SECRET rejects every request.
// Uses a constant-time comparison to avoid leaking the secret through timing side-channels.
const isAuthorized = (req) => {
    if (!hasOwnApiKey()) return false;
    const { authorization } = req.headers;
    if (typeof authorization !== 'string') return false;
    const provided = Buffer.from(authorization);
    const expected = Buffer.from(config.apiKeySecret);
    return provided.length === expected.length && crypto.timingSafeEqual(provided, expected);
};

// Warn if the API key is missing or still set to the default value: the REST API is refused.
function warnInsecureApiKey() {
    if (!hasOwnApiKey()) {
        log.warn('API_KEY_SECRET', {
            secure: false,
            reason: 'Default or empty API_KEY_SECRET detected. REST API requests will be rejected until you set your own (e.g. "openssl rand -hex 32").',
        });
    }
}

// Utility function to check if an API endpoint was disabled by the admin
const isEndpointDisabled = (name) => config.apiDisabledEndpoints.includes(String(name).toLowerCase());

// Reject the request if the given endpoint token is disabled by the admin.
// Returns true when the request was handled (blocked), false otherwise.
const blockIfDisabled = (name, res) => {
    if (isEndpointDisabled(name)) {
        log.debug('Blocked disabled API endpoint', { endpoint: name });
        res.status(403).json({ error: 'Endpoint disabled by admin' });
        return true;
    }
    return false;
};

// Start the server and listen on the specified port
server.listen(port, () => {
    if (ngrokEnabled && ngrokAuthToken) {
        ngrokStart();
    } else {
        log.info('Server', getServerConfig());
    }
    warnInsecureApiKey();
});

// Handle client errors (malformed/incomplete HTTP requests) gracefully
server.on('clientError', (err, socket) => {
    const msg =
        err.code === 'HPE_HEADER_OVERFLOW' || err.message === 'Parse Error'
            ? 'Client HTTP parse error'
            : 'Client connection error';
    log.warn(msg, { error: err.message, code: err.code });
    if (socket && !socket.destroyed) {
        socket.end('HTTP/1.1 400 Bad Request\r\n\r\n');
    }
});

// Enforce host password at the Socket.IO handshake. This is the single
// source of truth for socket-level authentication and runs before any event
// handler, so it cannot be bypassed by skipping the HTTP /join page and
// connecting the WebSocket transport directly.
io.use((socket, next) => {
    if (!config.hostPasswordEnabled) {
        socket.data.authorized = true;
        return next();
    }
    const ip = getSocketIp(socket);
    const retryAfterMs = hostPasswordAttemptLimiter.retryAfterMs(ip);
    if (retryAfterMs > 0) {
        log.warn('Host password attempt limit exceeded', { ip, transport: 'socket.io' });
        const err = new Error('Too many password attempts');
        err.data = { code: 'TOO_MANY_ATTEMPTS', retryAfter: Math.ceil(retryAfterMs / 1000) };
        return next(err);
    }

    const auth = socket.handshake.auth || {};
    const provided = typeof auth.password === 'string' ? auth.password : '';
    if (provided && provided === config.hostPassword) {
        hostPasswordAttemptLimiter.reset(ip);
        socket.data.authorized = true;
        return next();
    }
    hostPasswordAttemptLimiter.recordFailure(ip);
    log.warn('Socket.IO unauthorized handshake rejected', {
        id: socket.id,
        address: ip,
    });
    const err = new Error('Unauthorized');
    err.data = { code: 'UNAUTHORIZED' };
    return next(err);
});

// Limit the number of concurrent Socket.IO connections per client IP to
// mitigate connection-flooding abuse. Runs after the password check so only
// authorized handshakes are counted; the counter is released on 'disconnect'.
// Passing this middleware guarantees a matching 'connection'/'disconnect'
// pair, so the per-IP counter cannot leak.
io.use((socket, next) => {
    const ip = getSocketIp(socket);
    const current = socketConnectionsPerIp.get(ip) || 0;
    if (config.socketMaxConnectionsPerIp > 0 && current >= config.socketMaxConnectionsPerIp) {
        log.warn('Socket.IO connection limit exceeded', { ip, current });
        const err = new Error('Too many connections');
        err.data = { code: 'TOO_MANY_CONNECTIONS' };
        return next(err);
    }
    socketConnectionsPerIp.set(ip, current + 1);
    socket.data.clientIp = ip;
    return next();
});

// Handle WebSocket connections
io.on('connection', handleConnection);

// Function to handle individual WebSocket connections
function handleConnection(socket) {
    log.debug('User connected:', socket.id);

    // Per-socket sliding-window counter to throttle inbound message events and
    // mitigate event-flooding abuse.
    let msgWindowStart = Date.now();
    let msgCount = 0;

    // Send a ping message to the newly connected client
    sendPing(socket);

    // Set up event listeners for incoming messages and disconnect
    socket.on('message', handleMessageSafely);
    socket.on('disconnect', handleClose);

    // Returns true if the socket has exceeded its allowed message rate.
    function isRateLimited() {
        if (!config.rateLimitEnabled || config.socketRateLimitMax <= 0) return false;
        const now = Date.now();
        if (now - msgWindowStart >= config.socketRateLimitWindowMs) {
            msgWindowStart = now;
            msgCount = 0;
        }
        msgCount++;
        return msgCount > config.socketRateLimitMax;
    }

    // An exception escaping a Socket.IO listener terminates the process, so contain it
    // here: a bad message must only affect its sender.
    function handleMessageSafely(data) {
        try {
            handleMessage(data);
        } catch (err) {
            log.error('Error handling socket message', {
                id: socket.id,
                ip: socket.data.clientIp,
                error: err.stack,
            });
        }
    }

    // Function to handle incoming messages
    function handleMessage(data) {
        if (!data || typeof data !== 'object') return;

        if (isRateLimited()) {
            log.warn('Socket message rate limit exceeded', {
                id: socket.id,
                ip: socket.data.clientIp,
                user: socket.username,
            });
            sendError(socket, 'Rate limit exceeded. Please slow down.');
            return;
        }

        if (!hasValidMessageFields(data)) {
            log.warn('Dropped malformed socket message', { id: socket.id, ip: socket.data.clientIp });
            return;
        }

        const { type } = data;

        // Until sign-in the socket has no room or username to route or attribute messages with.
        if (!socket.username && type !== 'signIn' && type !== 'pong') {
            log.debug('Dropped message from a socket that is not signed in', { id: socket.id, type });
            return;
        }

        log.debug('Received message', type);

        switch (type) {
            case 'signIn':
                handleSignIn(data);
                break;
            case 'offerAccept':
            case 'offerBusy':
            case 'offerDecline':
            case 'offerCreate':
                handleOffer(data);
                break;
            case 'offer':
            case 'answer':
            case 'candidate':
            case 'leave':
            case 'remoteAudio':
            case 'remoteVideo':
                handleSignalingMessage(data);
                break;
            case 'mediaStatus':
                handleMediaStatus(data);
                break;
            case 'userStatus':
                handleUserStatus(data);
                break;
            case 'chat':
                data.from = socket.username || 'Anonymous';
                handleChatMessage(data);
                log.debug('Chat message:', data);
                break;
            case 'chatDelete':
                handleChatDelete(data);
                break;
            case 'privateChat':
                data.from = socket.username || 'Anonymous';
                handlePrivateChatMessage(data);
                break;
            case 'privateChatDelete':
                if (isValidMessageId(data.id))
                    sendToPrivateChatPeer(data.to, { type: 'privateChatDelete', id: data.id });
                break;
            case 'privateChatClear':
                sendToPrivateChatPeer(data.to, { type: 'privateChatClear' });
                break;
            case 'pushSubscription':
                handlePushSubscription(data);
                break;
            case 'pushUnsubscribe':
                handlePushUnsubscribe(data);
                break;
            case 'testPush':
                handleTestPush();
                break;
            case 'pong':
                log.debug('Client response:', data.message);
                break;
            default:
                sendError(socket, `Unknown command: ${type}`);
                break;
        }
    }

    // Send a ping message to the newly connected client.
    // NOTE: iceServers (which may include TURN credentials) are intentionally
    // NOT sent here; they are delivered only after a successful sign-in to
    // prevent leaking TURN credentials to unauthenticated clients.
    function sendPing(socket) {
        sendMsgTo(socket, {
            type: 'ping',
            message: 'Hello Client!',
            pushEnabled: config.pushEnabled,
            ringTimeout: config.ringTimeout,
        });
    }

    // Function to handle push subscription registration
    function handlePushSubscription(data) {
        const { subscription } = data;
        const username = socket.username;
        const key = roomKey(socket.room, username);

        if (!config.pushEnabled || !username || !subscription) {
            return;
        }

        if (!isTrustedPushEndpoint(subscription.endpoint)) {
            log.warn('Rejected untrusted push subscription endpoint', { username });
            return;
        }

        // Store subscription (support multiple devices per user)
        const existing = pushSubscriptions.get(key) || [];
        // Replace if same endpoint exists, otherwise add
        const idx = existing.findIndex((s) => s.endpoint === subscription.endpoint);
        if (idx >= 0) {
            existing[idx] = subscription;
        } else {
            existing.push(subscription);
        }
        if (existing.length > MAX_PUSH_SUBSCRIPTIONS_PER_USER) {
            existing.splice(0, existing.length - MAX_PUSH_SUBSCRIPTIONS_PER_USER);
        }
        pushSubscriptions.set(key, existing);
        log.debug('Push subscription stored for', username, { devices: existing.length });
    }

    // Function to handle push unsubscribe
    function handlePushUnsubscribe(data) {
        const { endpoint } = data;
        const username = socket.username;
        const key = roomKey(socket.room, username);

        if (!username || !endpoint) return;

        const existing = pushSubscriptions.get(key) || [];
        const filtered = existing.filter((s) => s.endpoint !== endpoint);
        if (filtered.length > 0) {
            pushSubscriptions.set(key, filtered);
        } else {
            pushSubscriptions.delete(key);
        }
        log.debug('Push subscription removed for', username, { remaining: filtered.length });
    }

    // Function to handle test push notification
    async function handleTestPush() {
        const username = socket.username;
        if (!config.pushEnabled || !username) return;

        const subscriptions = pushSubscriptions.get(roomKey(socket.room, username));
        if (!subscriptions || subscriptions.length === 0) {
            log.debug('No push subscriptions for test push', username);
            return;
        }

        const payload = JSON.stringify({
            type: 'testPush',
            title: 'Call-me',
            body: 'Push notifications are working!',
        });

        const validSubscriptions = subscriptions.filter((sub) => isTrustedPushEndpoint(sub.endpoint));
        if (validSubscriptions.length !== subscriptions.length) {
            if (validSubscriptions.length > 0) {
                pushSubscriptions.set(roomKey(socket.room, username), validSubscriptions);
            } else {
                pushSubscriptions.delete(roomKey(socket.room, username));
            }
        }

        for (const sub of validSubscriptions) {
            try {
                await webpush.sendNotification(sub, payload);
                log.debug('Test push sent to', username);
            } catch (err) {
                log.warn('Test push failed for', username, { statusCode: err.statusCode, message: err.message });
            }
        }
    }

    // Function to handle user sign-in request
    function handleSignIn(data) {
        const { name } = data;
        const room = sanitizeRoom(data.room);

        const isValidName = isValidUsername(name);
        log.debug('isValidName', { username: name, room, valid: isValidName });
        if (!isValidName) {
            sendMsgTo(socket, {
                type: 'signIn',
                success: false,
                message:
                    'Invalid username.<br/> Allowed letters, numbers, underscores, periods, hyphens, and @. Length: 3-36 characters.',
            });
            return;
        }

        const key = roomKey(room, name);

        // The session token proves this is the same client reconnecting. Its previous connection may
        // still look alive here (for example, after a network change), so it is replaced.
        const previousSocket = users.get(key);
        const isReplacing =
            previousSocket !== undefined &&
            previousSocket !== socket &&
            previousSocket.sessionToken === data.sessionToken;

        if (previousSocket && !isReplacing) {
            sendMsgTo(socket, {
                type: 'signIn',
                success: false,
                reason: 'usernameInUse',
                message: 'Username already in use',
            });
            return;
        }

        if (
            !isReplacing &&
            config.roomMaxParticipants > 0 &&
            getConnectedUsers(room).length >= config.roomMaxParticipants
        ) {
            sendMsgTo(socket, {
                type: 'signIn',
                success: false,
                reason: 'roomFull',
                limit: config.roomMaxParticipants,
                message: 'Room participant limit reached',
            });
            return;
        }

        const interruptedCall = interruptedCalls.get(key);
        clearTimeout(interruptedCall?.timer);
        interruptedCalls.delete(key);

        const isSameClient =
            isReplacing ||
            (typeof data.sessionToken === 'string' &&
                Boolean(interruptedCall) &&
                interruptedCall.sessionToken === data.sessionToken);
        // Anyone else taking this name, or a client no longer in the call, must not inherit it
        if (!isSameClient || data.inCall !== true) {
            endCallsForUser(room, name);
        }

        if (isReplacing) {
            previousSocket.username = null; // Its 'disconnect' must not sign out the new connection
            previousSocket.disconnect(true);
        }

        users.set(key, socket);
        socket.username = name;
        socket.room = room;
        socket.sessionToken = crypto.randomUUID();
        socket.connectedAt = Date.now();
        socket.status = USER_STATUSES.includes(data.status) ? data.status : 'available';
        socket.join(ioRoom(room));

        // Initialize user media status (default: both enabled, no screen sharing)
        userMediaStatus.set(key, {
            video: true,
            audio: true,
            screenSharing: false,
        });

        log.debug('User signed in:', { name, room });
        // Deliver iceServers (including any TURN credentials) only after
        // successful authentication, not on the anonymous ping.
        sendMsgTo(socket, {
            type: 'signIn',
            success: true,
            iceServers: getIceServers(),
            room,
            sessionToken: socket.sessionToken,
        });
        broadcastConnectedUsers(room);
        if (!isReplacing) sendWebhook('user.joined', { room, user: name });
    }

    // Function to handle offer request
    function handleOffer(data) {
        log.debug('handleOffer', data);

        const { from, to, type } = data;
        const room = socket.room;
        const toName = type === 'offerAccept' ? to : from;

        if (!isValidUsername(toName)) {
            log.warn('Rejected call message with an invalid recipient', { type, from: socket.username });
            if (type === 'offerAccept') {
                sendMsgTo(socket, { type: 'notfound', username: toName });
            }
            return;
        }

        const recipientSocket = users.get(roomKey(room, toName));

        log.debug(`Handling offer for ${toName}`, { room });

        switch (type) {
            case 'offerAccept':
            case 'offerCreate':
                if (type === 'offerAccept' && recipientSocket?.status === 'dnd') {
                    log.debug(`User ${toName} does not want to be disturbed`);
                    sendMsgTo(socket, { type: 'offerBusy', from: toName, reason: 'dnd' });
                    break;
                }
                if (recipientSocket) {
                    if (
                        type === 'offerCreate' &&
                        !pendingCallInvitations.has(invitationKey(room, toName, socket.username))
                    ) {
                        log.warn('Rejected offerCreate without a pending invitation', {
                            from: socket.username,
                            to: toName,
                        });
                        break;
                    }
                    // Include caller's media status when sending offer
                    const callerMediaStatus = userMediaStatus.get(roomKey(room, socket.username));
                    // Identities come from the server: 'from' is the caller and 'to' the callee.
                    const isInvitation = type === 'offerAccept';
                    const offerData = {
                        ...data,
                        from: isInvitation ? socket.username : toName,
                        to: isInvitation ? toName : socket.username,
                        name: socket.username,
                        callerMediaStatus: callerMediaStatus,
                    };
                    if (isInvitation) {
                        pendingCallInvitations.add(invitationKey(room, socket.username, toName));
                    } else {
                        // Temporary TURN credentials may have expired since the caller signed in
                        offerData.iceServers = getIceServers();
                        // This socket (the callee) just accepted the incoming call: grant
                        // the original caller (toName) one-time consent to send a real
                        // 'offer' to this callee, expiring with the ring window.
                        pendingOfferConsent.set(roomKey(room, socket.username), {
                            caller: toName,
                            expiresAt: Date.now() + config.ringTimeout * 1000,
                        });
                    }
                    sendMsgTo(recipientSocket, offerData);
                } else {
                    // User is offline — try push notification
                    if (type === 'offerAccept' && config.pushEnabled) {
                        sendPushNotification(room, toName, socket.username)
                            .catch((err) => {
                                log.error('Push notification error', { to: toName, error: err.message });
                                return false;
                            })
                            .then((sent) => {
                                if (sent) {
                                    sendMsgTo(socket, { type: 'pushSent', username: toName });
                                } else {
                                    sendMsgTo(socket, { type: 'notfound', username: toName });
                                }
                            });
                    } else {
                        log.warn(`Recipient (${toName}) not found`);
                        sendMsgTo(socket, { type: 'notfound', username: toName });
                    }
                }
                break;
            case 'offerDecline':
                if (!pendingCallInvitations.delete(invitationKey(room, toName, socket.username))) {
                    log.warn('Rejected offerDecline without a pending invitation', {
                        from: socket.username,
                        to: toName,
                    });
                    break;
                }
                log.warn(`User ${socket.username} declined your call`);
                if (recipientSocket) {
                    sendMsgTo(recipientSocket, { type: 'offerDecline', from: socket.username });
                }
                break;
            case 'offerBusy':
                if (!pendingCallInvitations.delete(invitationKey(room, toName, socket.username))) {
                    log.warn('Rejected offerBusy without a pending invitation', {
                        from: socket.username,
                        to: toName,
                    });
                    break;
                }
                log.warn(`User ${socket.username} busy in another call`);
                if (recipientSocket) {
                    sendMsgTo(recipientSocket, { type: 'offerBusy', from: socket.username });
                }
                break;
            default:
                log.warn(`Unknown offer type: ${type}`);
                break;
        }
    }

    // Function to handle media status updates
    function handleMediaStatus(data) {
        const { video, audio, screenSharing } = data;
        const username = socket.username;
        const room = socket.room;
        const key = roomKey(room, username);

        if (username && userMediaStatus.has(key)) {
            const currentStatus = userMediaStatus.get(key);
            const newStatus = {
                video: video !== undefined ? video : currentStatus.video,
                audio: audio !== undefined ? audio : currentStatus.audio,
                screenSharing: screenSharing !== undefined ? screenSharing : currentStatus.screenSharing,
            };

            userMediaStatus.set(key, newStatus);
            log.debug('Updated media status for', username, newStatus);

            // Broadcast screen sharing status change to other connected users if it changed
            if (screenSharing !== undefined && screenSharing !== currentStatus.screenSharing) {
                broadcastScreenSharingStatus(username, screenSharing);
            }
        }
    }

    // Function to handle the status chosen by the user
    function handleUserStatus(data) {
        const { status } = data;
        if (!USER_STATUSES.includes(status) || status === socket.status) return;
        socket.status = status;
        broadcastConnectedUsers(socket.room);
    }

    // Function to broadcast screen sharing status to connected users in the same room
    function broadcastScreenSharingStatus(username, isScreenSharing) {
        const message = {
            type: 'remoteScreenShare',
            from: username,
            screenSharing: isScreenSharing,
        };

        log.debug('Broadcasting screen sharing status:', message);

        // Send to all other users in the same room (excluding the sender)
        socket.to(ioRoom(socket.room)).emit('message', message);
    }

    // Function to handle signaling messages (offer, answer, candidate, leave)
    function handleSignalingMessage(data) {
        const { type, name } = data;

        // A missing name would otherwise be turned into the text "undefined" by the map keys.
        // Clients legitimately send nameless media updates while not in a call.
        if (!isValidUsername(name)) {
            log.debug('Dropped signaling message without a valid recipient', { type, from: socket.username });
            return;
        }

        const recipientSocket = users.get(roomKey(socket.room, name));

        switch (type) {
            case 'leave': {
                const pairKey = callKey(socket.room, socket.username, name);
                const isActivePair = activeSignalingPairs.has(pairKey);
                const canCancelInvitation =
                    hasInvitationBetween(socket.room, socket.username, name) &&
                    !hasActiveSignalingPairFor(socket.room, name);
                if (!isActivePair && !canCancelInvitation) {
                    log.warn('Rejected unauthorized leave', { from: socket.username, to: name });
                    break;
                }
                if (recipientSocket !== undefined) {
                    log.debug('Leave room', socket.username);
                    sendMsgTo(recipientSocket, { type: 'leave', name: socket.username });
                }
                deleteInvitationsBetween(socket.room, socket.username, name);
                pendingOfferConsent.delete(roomKey(socket.room, socket.username));
                activeSignalingPairs.delete(pairKey);
                // A call has ended: report it (with duration) if it was tracked.
                endCall(socket.room, socket.username, name);
                break;
            }
            case 'offer': {
                // Only relay a raw offer if the target explicitly consented to receive one
                // from this sender via the offerAccept -> offerCreate handshake. This closes
                // the gap where an attacker could push an offer straight to a victim and
                // trigger the client's auto-answer path with no accept click.
                const consentKey = roomKey(socket.room, name);
                const consent = pendingOfferConsent.get(consentKey);
                const isConsented = consent && consent.caller === socket.username && consent.expiresAt > Date.now();
                if (!isConsented) {
                    log.warn('Rejected unauthorized offer', { from: socket.username, to: name });
                    break;
                }
                pendingOfferConsent.delete(consentKey);
                deleteInvitationsBetween(socket.room, socket.username, name);
                if (recipientSocket !== undefined) {
                    // Authorize this specific pair to exchange the rest of the handshake
                    // (answer/candidate) until the call ends.
                    activeSignalingPairs.set(callKey(socket.room, socket.username, name), true);
                    sendMsgTo(
                        recipientSocket,
                        withMediaStatus({ ...data, name: socket.username, iceServers: getIceServers() })
                    );
                }
                break;
            }
            default:
                if (recipientSocket !== undefined) {
                    // 'answer'/'candidate'/media-status messages are only relayed between the
                    // two participants of an already-consented call (established by 'offer'
                    // above), preventing signaling spoofing/hijacking from other room members.
                    if (!activeSignalingPairs.has(callKey(socket.room, socket.username, name))) {
                        log.warn('Rejected unauthorized signaling message', { type, from: socket.username, to: name });
                        break;
                    }
                    // The 'answer' relay marks the point where the WebRTC session is
                    // established between the two peers: treat it as call.started.
                    if (type === 'answer') {
                        // The answer flows callee -> caller, so `name` is the caller.
                        startCall(socket.room, name, socket.username);
                    }
                    const message = { ...data, name: socket.username };
                    sendMsgTo(recipientSocket, type === 'answer' ? withMediaStatus(message) : message);
                }
                break;
        }
    }

    // Attach the sender's current media status, which may have changed since the call invitation
    function withMediaStatus(message) {
        return { ...message, callerMediaStatus: userMediaStatus.get(roomKey(socket.room, socket.username)) };
    }

    // Function to handle chat messages
    function handleChatMessage(data) {
        const { from } = data;
        let { text } = data;
        if (typeof text !== 'string') return;
        text = text.trim();
        if (text.length === 0) return;
        if (text.length > 5000) text = text.substring(0, 5000);
        log.debug('Chat message from', from, ':', text);

        // Broadcast the chat message to other clients in the same room
        socket.to(ioRoom(socket.room)).emit('message', {
            type: 'chat',
            id: isValidMessageId(data.id) ? data.id : undefined,
            from: from || 'Anonymous',
            text: text,
            timestamp: Date.now(),
        });
    }

    // Function to ask the room to delete a chat message sent by this user
    function handleChatDelete(data) {
        const { id } = data;
        if (!isValidMessageId(id)) return;
        socket.to(ioRoom(socket.room)).emit('message', { type: 'chatDelete', id, from: socket.username });
    }

    // Function to handle private (1-to-1) chat messages
    function handlePrivateChatMessage(data) {
        const { to, from } = data;
        let { text } = data;

        // Validate recipient and message
        if (typeof to !== 'string' || typeof text !== 'string') return;
        text = text.trim();
        if (text.length === 0) return;
        // Limit message length to prevent abuse
        if (text.length > 5000) text = text.substring(0, 5000);

        const recipientSocket = users.get(roomKey(socket.room, to));

        if (!recipientSocket) {
            // Recipient is offline — notify the sender
            sendMsgTo(socket, { type: 'privateChatFailed', to });
            log.debug('Private chat recipient offline:', to);
            return;
        }

        log.debug('Private chat from', from, 'to', to);

        // Deliver only to the intended recipient
        sendMsgTo(recipientSocket, {
            type: 'privateChat',
            id: isValidMessageId(data.id) ? data.id : undefined,
            from: from || 'Anonymous',
            to: to,
            text: text,
            timestamp: Date.now(),
        });
    }

    // Function to ask a private chat peer to delete one or all of the messages this user sent.
    // `from` is always the signed-in user, so nobody can delete someone else's messages.
    function sendToPrivateChatPeer(to, message) {
        if (typeof to !== 'string') return;

        const recipientSocket = users.get(roomKey(socket.room, to));

        if (!recipientSocket) {
            sendMsgTo(socket, { type: 'privateChatFailed', to });
            return;
        }

        sendMsgTo(recipientSocket, { ...message, from: socket.username });
    }

    // Function to handle the closing of a connection
    function handleClose(reason) {
        // Release this socket's slot in the per-IP connection counter.
        const ip = socket.data.clientIp;
        if (ip) {
            const current = socketConnectionsPerIp.get(ip) || 0;
            if (current <= 1) {
                socketConnectionsPerIp.delete(ip);
            } else {
                socketConnectionsPerIp.set(ip, current - 1);
            }
        }

        const name = socket.username;
        const room = socket.room;
        if (name) {
            log.debug('User disconnected:', { name, room });
            const key = roomKey(room, name);
            users.delete(key);
            userMediaStatus.delete(key); // Clean up media status
            pendingOfferConsent.delete(key);
            cancelInvitationsForUser(room, name);
            broadcastConnectedUsers(room);
            // End any active call this user was part of, then report the departure. A dropped
            // connection may come back, unlike one closed by the client.
            if (reason !== 'client namespace disconnect' && hasActiveSignalingPairFor(room, name)) {
                const timer = setTimeout(() => {
                    interruptedCalls.delete(key);
                    endCallsForUser(room, name);
                }, CALL_RESUME_MS);
                interruptedCalls.set(key, { sessionToken: socket.sessionToken, timer });
            } else {
                endCallsForUser(room, name);
            }
            sendWebhook('user.left', { room, user: name });
        }
    }
}

// Fields used to build map keys and log lines must be strings when present: an arbitrary
// client-supplied object may throw when converted to a string.
function hasValidMessageFields(data) {
    return [data.type, data.name, data.from, data.to].every(
        (value) => value === undefined || value === null || typeof value === 'string'
    );
}

// Chat message ids are generated by the sender's client
function isValidMessageId(id) {
    return typeof id === 'string' && /^[a-zA-Z0-9-]{1,64}$/.test(id);
}

// Allow letters, numbers, underscores, periods, hyphens, and @. Length: 3-36 characters.
// NOTE: the hyphen is intentionally placed at the end of the character class so it is
// treated literally. Writing it as ".-@" would form a range (0x2E–0x40) that would wrongly
// allow characters such as < > : ; / = ? and open an HTML-injection vector.
// 'undefined' and 'null' are reserved: they are what a missing value becomes in a string key.
function isValidUsername(username) {
    const usernamePattern = /^[a-zA-Z0-9_.@-]{3,36}$/;
    return (
        typeof username === 'string' &&
        usernamePattern.test(username) &&
        username !== 'undefined' &&
        username !== 'null'
    );
}

// Send push notification to an offline user
async function sendPushNotification(room, targetUsername, callerUsername) {
    const key = roomKey(room, targetUsername);
    const subscriptions = pushSubscriptions.get(key);
    if (!subscriptions || subscriptions.length === 0) {
        log.debug('No push subscription found for', targetUsername);
        return false;
    }

    const payload = JSON.stringify({
        type: 'incomingCall',
        title: 'Call-me',
        body: `${callerUsername} is calling you`,
        caller: callerUsername,
        url: `/join?user=${encodeURIComponent(targetUsername)}&call=${encodeURIComponent(callerUsername)}&room=${encodeURIComponent(room)}`,
    });

    let anySent = false;
    const invalidIndices = [];

    for (let i = 0; i < subscriptions.length; i++) {
        if (!isTrustedPushEndpoint(subscriptions[i].endpoint)) {
            invalidIndices.push(i);
            continue;
        }
        try {
            await webpush.sendNotification(subscriptions[i], payload);
            anySent = true;
            log.debug('Push notification sent to', targetUsername, { device: i + 1 });
        } catch (err) {
            log.warn('Push notification failed for', targetUsername, {
                device: i + 1,
                statusCode: err.statusCode,
                message: err.message,
            });
            // Remove expired/invalid subscriptions (410 Gone, 404 Not Found)
            if (err.statusCode === 410 || err.statusCode === 404) {
                invalidIndices.push(i);
            }
        }
    }

    // Clean up invalid subscriptions
    if (invalidIndices.length > 0) {
        const filtered = subscriptions.filter((_, idx) => !invalidIndices.includes(idx));
        if (filtered.length > 0) {
            pushSubscriptions.set(key, filtered);
        } else {
            pushSubscriptions.delete(key);
        }
    }

    return anySent;
}

// Sanitize a room name (fallback to default room when empty/invalid).
// Strips control characters (including the U+001F delimiter used by roomKey to
// prevent map-key injection/collision) and HTML/JS-significant characters as
// defense-in-depth against XSS, then trims and caps the length.
function sanitizeRoom(room) {
    if (typeof room !== 'string') return DEFAULT_ROOM;
    const cleaned = room
        // eslint-disable-next-line no-control-regex
        .replace(/[\u0000-\u001F\u007F]/g, '') // control chars (incl. the roomKey delimiter)
        .replace(/[<>"'`&]/g, '') // HTML/JS-significant chars
        .trim();
    if (!cleaned) return DEFAULT_ROOM;
    return cleaned.slice(0, 64);
}

// Composite key used for per-room user/media/push maps
function roomKey(room, name) {
    return `${room}\u001f${name}`;
}

// Socket.IO room name used for room-scoped broadcasts
function ioRoom(room) {
    return `room:${room}`;
}

// Composite key used for the callSessions map (order-independent participant pair)
function callKey(room, a, b) {
    const [x, y] = [a, b].sort();
    return `${room}\u001f${x}\u001f${y}`;
}

// Directional key used for pendingCallInvitations: records who called whom
function invitationKey(room, caller, callee) {
    return `${room}\u001f${caller}\u001f${callee}`;
}

function hasInvitationBetween(room, a, b) {
    return (
        pendingCallInvitations.has(invitationKey(room, a, b)) || pendingCallInvitations.has(invitationKey(room, b, a))
    );
}

function deleteInvitationsBetween(room, a, b) {
    pendingCallInvitations.delete(invitationKey(room, a, b));
    pendingCallInvitations.delete(invitationKey(room, b, a));
}

// Deliver a webhook to the configured endpoint. Fire-and-forget: delivery never
// blocks signaling and failures are logged without throwing.
function sendWebhook(event, data) {
    if (!config.webhookEnabled || !config.webhookUrl) return;

    const body = JSON.stringify({ event, timestamp: Date.now(), data });

    const headers = { 'Content-Type': 'application/json' };
    // Sign the payload so receivers can verify authenticity (HMAC-SHA256).
    if (config.webhookSecret) {
        const signature = crypto.createHmac('sha256', config.webhookSecret).update(body).digest('hex');
        headers['X-CallMe-Signature'] = `sha256=${signature}`;
    }

    axios
        .post(config.webhookUrl, body, { headers, timeout: config.webhookTimeoutMs })
        .then(() => log.debug('Webhook delivered', { event }))
        .catch((err) => log.warn('Webhook delivery failed', { event, error: err.message }));
}

// Mark a call as started (idempotent) and emit the call.started webhook.
// Call sessions are always tracked so the REST API can report active calls and
// user availability; the webhook itself is only delivered when enabled.
function startCall(room, caller, callee) {
    const key = callKey(room, caller, callee);
    if (callSessions.has(key)) return;
    callSessions.set(key, { startedAt: Date.now(), caller, callee, room });
    broadcastConnectedUsers(room);
    sendWebhook('call.started', { room, caller, callee });
}

// End a specific call (if tracked) and emit the call.ended webhook with duration.
function endCall(room, a, b) {
    const key = callKey(room, a, b);
    const session = callSessions.get(key);
    if (!session) return;
    callSessions.delete(key);
    broadcastConnectedUsers(room);
    const durationSeconds = Math.round((Date.now() - session.startedAt) / 1000);
    sendWebhook('call.ended', {
        room: session.room,
        caller: session.caller,
        callee: session.callee,
        durationSeconds,
    });
}

// End any active calls a user is part of and notify the other participants. Also revokes the
// signaling authorization, so a departed participant's pair can't be reused to relay messages.
function endCallsForUser(room, user) {
    for (const peer of getPeersOf(activeSignalingPairs.keys(), room, user)) {
        activeSignalingPairs.delete(callKey(room, user, peer));
        endCall(room, user, peer);
        notifyLeave(room, user, peer);
    }
}

// Cancel the calls still ringing from or to a user who disconnected
function cancelInvitationsForUser(room, user) {
    for (const peer of getPeersOf(pendingCallInvitations, room, user)) {
        deleteInvitationsBetween(room, user, peer);
        // 'leave' ends whatever call the recipient is in, so never send it to a busy user
        if (!hasActiveSignalingPairFor(room, peer)) notifyLeave(room, user, peer);
    }
}

function notifyLeave(room, user, peer) {
    const peerSocket = users.get(roomKey(room, peer));
    if (peerSocket) sendMsgTo(peerSocket, { type: 'leave', name: user });
}

// Users paired with the given one in a list of room + user + user keys
function getPeersOf(keys, room, user) {
    const peers = new Set();
    for (const key of keys) {
        const [keyRoom, a, b] = key.split('\u001f');
        if (keyRoom === room && (a === user || b === user)) peers.add(a === user ? b : a);
    }
    return peers;
}

function hasActiveSignalingPairFor(room, user) {
    const prefix = `${room}\u001f`;
    for (const key of activeSignalingPairs.keys()) {
        if (key.startsWith(prefix) && key.split('\u001f').slice(1).includes(user)) {
            return true;
        }
    }
    return false;
}

// Resolve the client IP for a Socket.IO connection. When running behind a
// trusted reverse proxy (TRUST_PROXY set), the left-most X-Forwarded-For entry
// is used; otherwise the direct handshake address is used (not spoofable).
function getSocketIp(socket) {
    if (process.env.TRUST_PROXY && process.env.TRUST_PROXY !== 'false') {
        const xff = socket.handshake.headers['x-forwarded-for'];
        if (typeof xff === 'string' && xff.length > 0) {
            return xff.split(',')[0].trim();
        }
    }
    return socket.handshake.address;
}

// Function to get all connected users, optionally scoped to a single room
function getConnectedUsers(room) {
    const list = [];
    users.forEach((sock) => {
        if (room === undefined || sock.room === room) {
            list.push(sock.username);
        }
    });
    return list;
}

// Return active call sessions, optionally scoped to a single room, as plain
// objects with a live duration. Shared by the /calls, /rooms and /stats APIs.
function getActiveCalls(room) {
    const now = Date.now();
    const list = [];
    callSessions.forEach((session) => {
        if (room === undefined || session.room === room) {
            list.push({
                room: session.room,
                caller: session.caller,
                callee: session.callee,
                startedAt: session.startedAt,
                durationSeconds: Math.round((now - session.startedAt) / 1000),
            });
        }
    });
    return list;
}

// Whether a user is currently participating in an active call (in the given room).
function isUserInCall(room, username) {
    for (const session of callSessions.values()) {
        if (session.room === room && (session.caller === username || session.callee === username)) {
            return true;
        }
    }
    return false;
}

// Status shown to the others: being in a call takes precedence over the one chosen by the user
function getUserStatus(sock) {
    return isUserInCall(sock.room, sock.username) ? 'in-call' : sock.status;
}

// Build a detailed descriptor for a connected user: room, media status,
// availability and how long they have been connected.
function getUserDetails(sock) {
    const key = roomKey(sock.room, sock.username);
    const media = userMediaStatus.get(key) || { video: false, audio: false, screenSharing: false };
    const availability = getUserStatus(sock);
    return {
        username: sock.username,
        room: sock.room,
        connectedAt: sock.connectedAt || null,
        media: {
            video: !!media.video,
            audio: !!media.audio,
            screenSharing: !!media.screenSharing,
        },
        inCall: availability === 'in-call',
        availability,
    };
}

// Return detailed descriptors for connected users, optionally scoped to a room.
function getConnectedUsersDetailed(room) {
    const list = [];
    users.forEach((sock) => {
        if (room === undefined || sock.room === room) {
            list.push(getUserDetails(sock));
        }
    });
    return list;
}

// Build a per-room summary: user count, active call count and (optionally) the
// list of users and calls in that room.
function getRoomsSummary() {
    const rooms = new Map();

    users.forEach((sock) => {
        if (!rooms.has(sock.room)) {
            rooms.set(sock.room, { room: sock.room, users: [], activeCalls: 0 });
        }
        rooms.get(sock.room).users.push(sock.username);
    });

    callSessions.forEach((session) => {
        if (!rooms.has(session.room)) {
            rooms.set(session.room, { room: session.room, users: [], activeCalls: 0 });
        }
        rooms.get(session.room).activeCalls += 1;
    });

    return Array.from(rooms.values()).map((r) => ({
        room: r.room,
        userCount: r.users.length,
        activeCalls: r.activeCalls,
        users: r.users,
    }));
}

// Function to broadcast the connected users of a given room, with their status, to that room only
function broadcastConnectedUsers(room) {
    const connectedUsers = getConnectedUsers(room);
    const statuses = Object.fromEntries(
        connectedUsers.map((name) => [name, getUserStatus(users.get(roomKey(room, name)))])
    );
    log.debug('Connected Users', { room, statuses });
    io.to(ioRoom(room)).emit('message', { type: 'users', users: connectedUsers, statuses });
}

// Function to broadcast a message to all connected clients
function broadcastMsg(message) {
    log.debug('Broadcast message:', message);
    io.emit('message', message);
}

// Function to broadcast a message to all connected clients except the sender
function broadcastMsgExpectSender(socket, message) {
    log.debug('Broadcast message:', message);
    socket.broadcast.emit('message', message);
}

// Function to send a message to a specific connection
function sendMsgTo(socket, message) {
    log.debug('Sending message:', message.type);
    socket.emit('message', message);
}

// Function to send an error message to a specific connection
function sendError(socket, message) {
    log.error('Error:', message);
    sendMsgTo(socket, { type: 'error', message: message });
}

// Random password generator
function generatePassword(length = 12) {
    const upperCase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowerCase = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const allCharacters = upperCase + lowerCase + numbers;

    let password = '';
    for (let i = 0; i < length; i++) {
        const randomIndex = Math.floor(Math.random() * allCharacters.length);
        password += allCharacters[randomIndex];
    }

    return password;
}
