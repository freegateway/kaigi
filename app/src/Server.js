'use strict';
require('./StartupEnvironment');
const startupDiagnostics = require('./StartupDiagnostics');
let startupReady = false;
function reportStartupFailure(error, context = { stage: 'configuration', resource: 'kaigi.conf', operation: 'validate',
    file: process.env.KAIGI_CONFIG_DIR ? require('node:path').join(process.env.KAIGI_CONFIG_DIR, 'kaigi.conf') : undefined }) {
    startupDiagnostics.contextualize(error, context);
    const instance = /^[a-z][a-z0-9_]{0,31}$/.test(process.env.KAIGI_INSTANCE || '') ? `Instance ${process.env.KAIGI_INSTANCE}: ` : '';
    console.error(`kaigi: ${instance}${startupDiagnostics.formatDiagnostic(startupDiagnostics.diagnose(error, context.stage, context.resource))}`);
    process.exit(1);
}
// Cover synchronous import/configuration failures in direct Node launches too.
const earlyStartupFailure = error => reportStartupFailure(error);
process.once('uncaughtException', earlyStartupFailure);


/*
███████ ███████ ██████  ██    ██ ███████ ██████  
██      ██      ██   ██ ██    ██ ██      ██   ██ 
███████ █████   ██████  ██    ██ █████   ██████  
     ██ ██      ██   ██  ██  ██  ██      ██   ██ 
███████ ███████ ██   ██   ████   ███████ ██   ██                                           

prod dependencies: {
    @mattermost/client      : https://www.npmjs.com/package/@mattermost/client
    @ngrok/ngrok            : https://www.npmjs.com/package/@ngrok/ngrok
    @sentry/node            : https://www.npmjs.com/package/@sentry/node
    axios                   : https://www.npmjs.com/package/axios
    chokidar                : https://www.npmjs.com/package/chokidar
    colors                  : https://www.npmjs.com/package/colors
    compression             : https://www.npmjs.com/package/compression
    cors                    : https://www.npmjs.com/package/cors
    discord.js              : https://www.npmjs.com/package/discord.js
    dompurify               : https://www.npmjs.com/package/dompurify
    express                 : https://www.npmjs.com/package/express
    express-openid-connect  : https://www.npmjs.com/package/express-openid-connect
    he                      : https://www.npmjs.com/package/he
    helmet                  : https://www.npmjs.com/package/helmet
    httpolyglot             : https://www.npmjs.com/package/httpolyglot
    js-yaml                 : https://www.npmjs.com/package/js-yaml
    jsdom                   : https://www.npmjs.com/package/jsdom
    jsonwebtoken            : https://www.npmjs.com/package/jsonwebtoken
    mediasoup               : https://www.npmjs.com/package/mediasoup
    mediasoup-client        : https://www.npmjs.com/package/mediasoup-client
    nodemailer              : https://www.npmjs.com/package/nodemailer
    openai                  : https://www.npmjs.com/package/openai
    qs                      : https://www.npmjs.com/package/qs
    sanitize-filename       : https://www.npmjs.com/package/sanitize-filename
    socket.io               : https://www.npmjs.com/package/socket.io
    swagger-ui-express      : https://www.npmjs.com/package/swagger-ui-express
    uuid                    : https://www.npmjs.com/package/uuid
}

dev dependencies: {
    @babel/core             : https://www.npmjs.com/package/@babel/core
    @babel/preset-env       : https://www.npmjs.com/package/@babel/preset-env
    babel-loader            : https://www.npmjs.com/package/babel-loader
    mocha                   : https://www.npmjs.com/package/mocha
    node-fetch              : https://www.npmjs.com/package/node-fetch
    nodemon                 : https://www.npmjs.com/package/nodemon
    prettier                : https://www.npmjs.com/package/prettier
    proxyquire              : https://www.npmjs.com/package/proxyquire
    should                  : https://www.npmjs.com/package/should
    sinon                   : https://www.npmjs.com/package/sinon
    webpack                 : https://www.npmjs.com/package/webpack
    webpack-cli             : https://www.npmjs.com/package/webpack-cli
}
*/

/**
 * MiroTalk SFU - Server component
 *
 * @link    GitHub: https://github.com/miroslavpejic85/mirotalksfu
 * @link    Official Live demo: https://sfu.mirotalk.com
 * @license Open source: AGPLv3 | Commercial/closed source (official channel): https://docs.mirotalk.com/sites/sfu/
 * @author  Miroslav Pejic - miroslav.pejic.85@gmail.com
 * @version 2.6.48
 *
 */

const express = require('express');
const { auth, requiresAuth } = require('express-openid-connect');
const { withFileLock } = require('./MutexManager');
const { PassThrough } = require('stream');
const { fixDurationOrRemux } = require('./FixDurationOrRemux');
const cors = require('cors');
const compression = require('compression');
const socketIo = require('socket.io');
const httpolyglot = require('httpolyglot');
const mediasoup = require('mediasoup');
const mediasoupClient = require('mediasoup-client');
const http = require('http');
const dns = require('dns').promises;
const os = require('os');
const path = require('path');
const axios = require('axios');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const { randomUUID } = require('crypto');
const sanitizeFilename = require('sanitize-filename');
const helmet = require('helmet');
const config = require('./config');
const runtimePaths = config.runtimePaths;
const navigationCookieName = runtimePaths.navigationCookie;

// Optional integrations are loaded only when enabled.  This allows package
// builders to omit integration-specific dependencies from a core install.
const sentryEnabled = config.integrations?.sentry?.enabled || false;
const Sentry = sentryEnabled ? require('@sentry/node') : null;
const Discord = config.integrations?.discord?.enabled ? require('./Discord') : null;
const Mattermost = config.integrations?.mattermost?.enabled ? require('./Mattermost') : null;
const ngrok = config.integrations?.ngrok?.enabled ? require('@ngrok/ngrok') : null;
const s3Enabled = config.integrations?.s3?.enabled || false;
const { S3Client } = s3Enabled ? require('@aws-sdk/client-s3') : { S3Client: null };
const { Upload } = s3Enabled ? require('@aws-sdk/lib-storage') : { Upload: null };
const checkXSS = require('./XSS');
const mime = require('mime-types');
const Host = require('./Host');
const Room = require('./Room');
const Peer = require('./Peer');
const { assignFallbackPresenter, isConfiguredPresenter } = require('./PresenterManager');
const ServerApi = require('./ServerApi');
const { getJwtKeys } = require('./JwtSecret');
const Logger = require('./Logger');
const Validator = require('./Validator');
const RoomPassword = require('./RoomPassword');
const HtmlInjector = require('./HtmlInjector');
const log = new Logger('Server');
const yaml = require('js-yaml');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = yaml.load(fs.readFileSync(path.join(__dirname, '/../api/swagger.yaml'), 'utf8'));
const restrictAccessByIP = require('./middleware/IpWhitelist');
const { applyEmbedHeaders, embedAllowedOrigins, embedCsp } = require('./middleware/EmbedHeaders');
const packageJson = require('../../package.json');

// Rate limiters
const { createRateLimiters, ipKeyGenerator, minutesLabel } = require('./middleware/RateLimiters');

// Derive a stable per-requester rate-limit key (OIDC user > bearer-token user > IP)
const getRequesterKey = (req) => {
    if (config?.security?.oidc?.enabled && req.oidc?.isAuthenticated()) {
        return req.oidc?.user?.sub || req.oidc?.user?.email || ipKeyGenerator(req);
    }
    const token = getBearerToken(req);
    if (token) {
        try {
            const { username } = decodeToken(token);
            if (username) {
                return `user:${String(username).trim().toLowerCase()}`;
            }
        } catch (_) {
            // Fall back to token hash key if the token cannot be decoded.
        }
        return `token:${token.slice(0, 48)}`;
    }
    return ipKeyGenerator(req);
};

const { loginLimiter, scheduleMeetingLimiter, activeRoomsLimiter, recSyncLimiter, createRoomTokenLimiter, checkCreateRoomLimit, createRoomLimiterMinutes } = createRateLimiters({ getRequesterKey });

// Room scheduler configuration
const scheduleMeetingCfg = config.features?.scheduleMeeting || {};
const scheduleMeetingAllowedDomains = scheduleMeetingCfg.allowedDomains || [];
const scheduleMeetingMaxRecipients = scheduleMeetingCfg.maxRecipients || 20;

// Branding configuration
const brandHtmlInjection = config?.ui?.brand?.htmlInjection ?? true;

// Incoming Stream to RTPM
const { v4: uuidv4 } = require('uuid');
const nodeCrypto = require('node:crypto');
const RtmpStreamer = require('./RtmpStreamer.js'); // Import the RtmpStreamer class
const rtmpCfg = config?.media?.rtmp;
const rtmpDir = rtmpCfg?.dir || 'rtmp';

// Reject known public default secrets so they cannot authorize a request.
const RTMP_LEGACY_DEFAULT_API_SECRETS = ['mirotalkRtmpApiSecret'];

function safeCompareSecret(provided, expected) {
    const a = Buffer.from(String(provided));
    const b = Buffer.from(String(expected));
    if (a.length !== b.length) return false;
    return nodeCrypto.timingSafeEqual(a, b);
}

// Compute total active RTMP streams from actual sources (live + file + URL)
function getRtmpTotalActiveStreamsCount() {
    let count = Object.keys(streams).length;
    for (const [, room] of roomList) {
        if (room.isRtmpFileStreamerActive()) count++;
        if (room.isRtmpUrlStreamerActive()) count++;
    }
    return count;
}

// Email alerts and notifications
const nodemailer = require('./lib/nodemailer');
const { SCHEDULE_MEETING_LIMITS } = nodemailer;

// Whisper transcription helpers (pure, unit-testable)
// HARDENED does not load transcription helpers.

// Authentication payload encryption
const { encryptPayload, decryptPayload } = require('./TokenPayload');

// Slack API
const qS = require('qs');
const slackEnabled = config?.integrations?.slack?.enabled || false;
const slackSigningSecret = config?.integrations?.slack?.signingSecret || '';

const app = express();

const webDeployment = config.webDeployment || { mode: 'direct', socketPath: '' };
const webListener = require('./WebDeployment');
const options = webDeployment.mode === 'proxy' ? {} : {
    cert: startupDiagnostics.at({ stage: 'tls', resource: 'TLS certificate', operation: 'read',
        file: path.resolve(__dirname, config?.server?.ssl.cert || '../ssl/cert.pem') },
        () => fs.readFileSync(path.resolve(__dirname, config?.server?.ssl.cert || '../ssl/cert.pem'), 'utf-8')),
    key: startupDiagnostics.at({ stage: 'tls', resource: 'TLS private key', operation: 'read',
        file: path.resolve(__dirname, config?.server?.ssl.key || '../ssl/key.pem') },
        () => fs.readFileSync(path.resolve(__dirname, config?.server?.ssl.key || '../ssl/key.pem'), 'utf-8')),
};

const corsOptions = {
    origin: config.server?.cors?.origin || '*',
    methods: config.server?.cors?.methods || ['GET', 'POST'],
};

options.handshakeTimeout = 15000;
const webHandler = (req, res) => {
    if (!webListener.acceptRequest(req, webDeployment)) { res.writeHead(403); res.end('Forbidden'); return; }
    app(req, res);
};
const server = webDeployment.mode === 'proxy' ? require('node:http').createServer(webHandler)
    : startupDiagnostics.at({ stage: 'tls', resource: 'TLS certificate/key pair', operation: 'validate',
        file: path.resolve(__dirname, config.server.ssl.cert) }, () => httpolyglot.createServer(options, webHandler));

const io = socketIo(server, {
    maxHttpBufferSize: 1e7,
    transports: ['websocket'],
    cors: corsOptions,
});
io.engine.use((req, res, next) => {
    if (!webListener.acceptRequest(req, webDeployment)) return next(new Error('Forbidden'));
	restrictAccessByIP.allowSocketRequest(req, (error, allowed) => {
		if (error || !allowed) return next(new Error('Forbidden'));
		next();
	});
});

const { securityEvent, peerAddress } = require('./SecurityEvents');
require('./ConnectionSecurity').installConnectionSecurity(server, io);

const host = config?.server?.hostUrl || `http://localhost:${config?.server?.listen?.port || 3010}`;
const trustProxy = webDeployment.mode === 'proxy';

// Fail closed: refuse to start with a missing, weak or publicly known JWT secret.
let jwtKeys;
try {
    jwtKeys = getJwtKeys(config?.security?.jwt?.key);
} catch (err) {
    reportStartupFailure(err, { stage: 'credentials', resource: 'jwt-secret', setting: 'JWT_SECRET', reason: 'jwt', operation: 'validate' });
}

const jwtCfg = {
    JWT_EXP: config?.security?.jwt?.exp ?? '1h',
};

const authSessionCfg = {
    idleTimeoutMs: Math.max(0, Number(config?.security?.authSession?.idleTimeout || 0)) * 1000,
    maxAgeMs: Math.max(0, Number(config?.security?.authSession?.maxAge || 0)) * 1000,
};

const JWT_VERIFY_OPTIONS = { algorithms: ['HS256'] };

// Lifetime of the per-session server recording upload token (must outlive long recordings)
const recUploadTokenExp = config?.media?.recording?.uploadTokenExp || '24h';

// Create a signed token bound to a room, authorizing the /rtmp streamer page opened by
// that peer to call the RTMP HTTP endpoints without sharing the server-wide apiSecret.
function createRtmpStreamToken(roomId) {
    const hours = parseInt(config?.media?.rtmp?.expirationHours, 10) || 4;
    return jwt.sign({ scope: 'rtmp-stream', roomId: String(roomId) }, jwtKeys.rtmp, {
        expiresIn: `${hours}h`,
    });
}

// OpenID Connect
const OIDC = config?.security?.oidc || { enabled: false };

const ldapBackend = config?.security?.ldap?.enabled ? require('./LdapAuth.cjs').createLdapBackend(config.security.ldap, { onEvent: (level, message, details) => log[level](message, details) }) : null;

const hostCfg = {
    protected: config?.security?.host?.protected,
    authenticated: !config?.security?.host?.protected,
    user_auth: config?.security?.host?.user_auth,
    users: config?.security?.host?.users,
    users_from_db: config?.security?.host?.users_from_db,
    users_api_room_allowed: config?.security?.host?.users_api_room_allowed,
    users_api_rooms_allowed: config?.security?.host?.users_api_rooms_allowed,
    users_api_endpoint: config?.security?.host?.users_api_endpoint,
    users_api_secret_key: config?.security?.host?.users_api_secret_key,
    api_room_exists: config?.security?.host?.api_room_exists,
    presenters: config?.security?.host?.presenters,
};

if (ldapBackend && (!hostCfg.protected || !hostCfg.user_auth || OIDC.enabled || hostCfg.users_from_db)) {
    throw new Error('LDAP requires HOST_PROTECTED=true, HOST_USER_AUTH=true, HOST_USERS_FROM_DB=false and OIDC disabled');
}

// Validate host user passwords if host protection or user authentication is enabled
if (
    (hostCfg.protected || hostCfg.user_auth) &&
    (!Array.isArray(hostCfg.users) || hostCfg.users.some((user) => !user || !Validator.isValidPassword(user.password)))
) {
    throw startupDiagnostics.contextualize(new Error('HOST_USERS passwords must contain between 1 and 36 characters'),
        { stage: 'credentials', resource: 'users', file: path.join(runtimePaths.configDirectory, 'users'), operation: 'validate' });
}

// Fail closed: refuse to start host protection with publicly known credentials
const PUBLIC_DEFAULT_CREDENTIALS = [
    { username: 'admin', password: 'admin' },
    { username: 'guest', password: 'guest' },
    { username: 'username', password: 'password' },
    { username: 'username2', password: 'password2' },
    { username: 'username3', password: 'password3' },
];
if (
    (hostCfg.protected || hostCfg.user_auth) &&
    !hostCfg.users_from_db &&
    hostCfg.users.some((u) =>
        PUBLIC_DEFAULT_CREDENTIALS.some((d) => u.username === d.username && u.password === d.password)
    )
) {
    reportStartupFailure(Error('Default local credentials'), { stage: 'credentials', resource: 'users',
        file: path.join(runtimePaths.configDirectory, 'users'), reason: 'users_default', operation: 'validate' });
}

const widget = {
    enabled: config?.ui?.brand?.widget?.enabled,
    roomId: config?.ui?.brand?.widget?.roomId || 'support-room',
    alert: {
        enabled: config?.ui?.brand?.widget?.alert?.enabled,
        type: config?.ui?.brand?.widget?.alert?.type || 'email',
    },
};

const restApi = {
    basePath: '/api/v1', // api endpoint path
    docs: host + '/api/v1/docs', // api docs
    allowed: config.api?.allowed || {},
};

// Sentry monitoring
const sentryDSN = config.integrations.sentry.DSN;
const sentryTracesSampleRate = config.integrations.sentry.tracesSampleRate;
if (sentryEnabled && typeof sentryDSN === 'string' && sentryDSN.trim()) {
    log.info('Sentry monitoring started...');

    Sentry.init({
        dsn: sentryDSN,
        tracesSampleRate: sentryTracesSampleRate,
    });

    // Accept logLevels as an array, e.g., ['warn', 'error']
    const logLevels = config.integrations?.sentry?.logLevels || ['error'];

    const stripAnsi = (str) => (typeof str === 'string' ? str.replace(/\u001b\[[\d;]*m/g, '') : str);

    const sanitizeArgs = (args) =>
        args
            .map((arg) =>
                typeof arg === 'string' ? stripAnsi(arg) : typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
            )
            .join(' ');

    const originalConsole = {};
    logLevels.forEach((level) => {
        originalConsole[level] = console[level];
        console[level] = function (...args) {
            switch (level) {
                case 'warn':
                    Sentry.captureMessage(sanitizeArgs(args), 'warning');
                    break;
                case 'error':
                    args[0] instanceof Error
                        ? Sentry.captureException(args[0])
                        : Sentry.captureException(new Error(sanitizeArgs(args)));
                    break;
            }
            originalConsole[level].apply(console, args);
        };
    });

    // log.error('Sentry error', { foo: 'bar' });
    // log.warn('Sentry warning');
}

// Handle WebHook
const webhook = {
    enabled: config?.integrations?.webhook?.enabled || false,
    url: config?.integrations?.webhook?.url || 'http://localhost:8888/webhook-endpoint',
};

// Discord Bot
const { enabled, commands, token } = config?.integrations?.discord || {};

if (enabled && commands.length > 0 && token) {
    const discordBot = new Discord(token, commands);
    log.info('Discord bot is enabled and starting');
}

// OpenAI/ChatGPT
let chatGPT;
if (config?.integrations?.chatGPT?.enabled) {
    if (config?.integrations?.chatGPT?.apiKey) {
        const { OpenAI } = require('openai');
        const configuration = {
            basePath: config?.integrations?.chatGPT?.basePath,
            apiKey: config?.integrations?.chatGPT?.apiKey,
        };
        chatGPT = new OpenAI(configuration);
    } else {
        log.warn('ChatGPT seems enabled, but you missing the apiKey!');
    }
}

// directory
const dir = {
    public: path.join(__dirname, '../../public'),
    rec: path.resolve(__dirname, config?.media?.recording?.dir || '../rec'),
    rtmp: path.join(__dirname, config?.media?.rtmp?.dir || 'rtmp'),
};

// Rec directory create and set max file size
const recMaxFileSize = config?.media?.recording?.maxFileSize || 1 * 1024 * 1024 * 1024; // 1GB default
const serverRecordingEnabled = config?.media?.recording?.enabled || false;
const recordingAllowedIn = (roomId) => !(Object.hasOwn(config.meetingRestrictions || {}, roomId) && config.meetingRestrictions[roomId].includes('RP'));
if (serverRecordingEnabled) {
    log.debug('Server Recording enabled creating dir', dir.rec);
    if (!fs.existsSync(dir.rec)) {
        fs.mkdirSync(dir.rec, { recursive: true });
    }
}

// Rtmp directory create
const rtmpEnabled = rtmpCfg && rtmpCfg.enabled;
if (rtmpEnabled) {
    log.debug('RTMP enabled creating dir', dir.rtmp);
    if (!fs.existsSync(dir.rtmp)) {
        fs.mkdirSync(dir.rtmp, { recursive: true });
    }
}

// ####################################################
// AWS S3 SETUP
// ####################################################

const s3Client = s3Enabled ? new S3Client({
    region: config?.integrations?.s3?.region, // Set your AWS region
    credentials: {
        accessKeyId: config?.integrations?.s3?.accessKeyId,
        secretAccessKey: config?.integrations?.s3?.secretAccessKey,
    },
    endpoint: config?.integrations?.s3?.endpoint || undefined,
    forcePathStyle: config?.integrations?.s3?.forcePathStyle === true,
}) : null;

// html views
const views = {
    html: path.join(__dirname, '../../public/views'),
    landing: path.join(__dirname, '../../', 'public/views/landing.html'),
    login: path.join(__dirname, '../../', 'public/views/login.html'),
    activeRooms: path.join(__dirname, '../../', 'public/views/activeRooms.html'),
    customizeRoom: path.join(__dirname, '../../', 'public/views/customizeRoom.html'),
    newRoom: path.join(__dirname, '../../', 'public/views/newroom.html'),
    notFound: path.join(__dirname, '../../', 'public/views/404.html'),
    permission: path.join(__dirname, '../../', 'public/views/permission.html'),
    privacy: path.join(__dirname, '../../', 'public/views/privacy.html'),
    about: path.join(__dirname, '../../', 'public/views/about.html'),
    room: path.join(__dirname, '../../', 'public/views/Room.html'),
    rtmpStreamer: path.join(__dirname, '../../', 'public/views/RtmpStreamer.html'),
    whoAreYou: path.join(__dirname, '../../', 'public/views/whoAreYou.html'),
};

const filesPath = [
    views.landing,
    views.privacy,
    views.about,
    views.notFound,
    views.newRoom,
    views.room,
    views.login,
    views.whoAreYou,
    views.activeRooms,
    views.customizeRoom,
];

const htmlInjector = new HtmlInjector(filesPath, config.ui.brand);

const { sendError } = require('./BrowserErrors');
const authHost = new Host(); // Authenticated IP by Login
const authSessions = new Map();
const { attendeeIdentity, LocalMeetingProvider, MeetingAccess } = require('./MeetingAccess');

function authSessionIsExpired(session, now = Date.now()) {
    if (!session) return true;
    const maxAge = session.maxAgeMs || authSessionCfg.maxAgeMs;
    if (maxAge > 0 && now - session.createdAt >= maxAge) return true;
    const activeMeeting = [...io.sockets.sockets.values()].some((socket) => socket.authSessionId === session.id && socket.authenticatedMeeting && roomList.get(socket.room_id)?.getPeer(socket.id));
    if (activeMeeting) session.lastActivity = now;
    if (!activeMeeting && authSessionCfg.idleTimeoutMs > 0 && now - session.lastActivity >= authSessionCfg.idleTimeoutMs) return true;
    return false;
}

function hasActiveAuthSessionForIP(ip) {
    const now = Date.now();
    for (const session of authSessions.values()) {
        if (session.ip === ip && !authSessionIsExpired(session, now)) return true;
    }
    return false;
}

function revokeAuthSession(sessionId) {
    const session = authSessions.get(sessionId);
    if (!session) return false;

    authSessions.delete(sessionId);
    for (const socket of io.sockets.sockets.values()) {
        if (socket.authSessionId === sessionId) socket.disconnect(true);
    }
    if (hostCfg.protected && !hasActiveAuthSessionForIP(session.ip)) {
        authHost.deleteIP(session.ip);
        hostCfg.authenticated = authHost.getAuthorizedIPs().length > 0;
    }
    return true;
}

function revokeAuthSessionsForIP(ip) {
    for (const [sessionId, session] of authSessions) {
        if (session.ip === ip) revokeAuthSession(sessionId);
    }
    if (hostCfg.protected) {
        authHost.deleteIP(ip);
        hostCfg.authenticated = authHost.getAuthorizedIPs().length > 0;
    }
}

function pruneAuthSessions() {
    const now = Date.now();
    for (const [sessionId, session] of authSessions) {
        if (authSessionIsExpired(session, now)) revokeAuthSession(sessionId);
    }
}

function createAuthSession(ip, identity) {
    pruneAuthSessions();
    const now = Date.now();
    const attendee = attendeeIdentity(identity);
    if (config.meetingAccess.singleSession && [...authSessions.values()].some(session => session.attendee.accountId === attendee.accountId)) {
        throw Object.assign(Error('Account already signed in'), { code: 'SESSION_ALREADY_ACTIVE' });
    }
    // No await between pruning/checking the account slot and publishing its session.
    const session = {
        id: randomUUID(),
        attendee,
        ip,
        username: identity.username,
        displayName: identity.displayName,
        source: identity.source,
        rooms: Object.freeze([...identity.rooms]),
        maxAgeMs: identity.maxAgeMs || authSessionCfg.maxAgeMs,
        createdAt: now,
        lastActivity: now,
    };
    authSessions.set(session.id, session);
    return session;
}

function requireAuthSession(sessionId) {
    const session = authSessions.get(sessionId);
    if (!session || authSessionIsExpired(session)) {
        if (session) revokeAuthSession(sessionId);
        throw new Error('Authentication session expired');
    }
    return session;
}

function touchAuthSession(sessionId) {
    const session = requireAuthSession(sessionId);
    session.lastActivity = Date.now();
    return session;
}

function authSessionClientState(session) {
    return {
        idleTimeout: Math.floor(authSessionCfg.idleTimeoutMs / 1000),
        maxAge: Math.floor(session.maxAgeMs / 1000),
        startedAt: session.createdAt,
    };
}

const roomList = new Map(); // All Rooms
setInterval(pruneAuthSessions, 10000).unref();

const presenters = {}; // Collect presenters grp by roomId
const pendingWhiteboardSnapshots = new Map();
const whiteboardSnapshotRequested = new Set();

function releaseWhiteboardSnapshotSocket(socketId) {
    whiteboardSnapshotRequested.delete(socketId);
    const pending = pendingWhiteboardSnapshots.get(socketId);
    if (pending) clearTimeout(pending.timer);
    pendingWhiteboardSnapshots.delete(socketId);
    for (const [requesterId, request] of pendingWhiteboardSnapshots) {
        if (request.sourceId === socketId) {
            clearTimeout(request.timer);
            requestWhiteboardSnapshotFromPeer(requesterId, request.roomId);
        }
    }
}

function requestWhiteboardSnapshotFromPeer(requesterId, roomId) {
    const pending = pendingWhiteboardSnapshots.get(requesterId);
    const room = roomList.get(roomId);
    if (!pending || !room || !room.getPeer(requesterId)) {
        if (pending) clearTimeout(pending.timer);
        pendingWhiteboardSnapshots.delete(requesterId);
        return;
    }
    const candidates = [...room.getPeers().keys()].filter((id) => id !== requesterId && !pending.tried.has(id));
    const sourceId = candidates.find((id) => room.getPeer(id).whiteboardOpen === true) || candidates[0];
    if (!sourceId) {
        clearTimeout(pending.timer);
        pendingWhiteboardSnapshots.delete(requesterId);
        room.sendTo(requesterId, 'whiteboardSnapshotUnavailable', {});
        return;
    }
    pending.tried.add(sourceId);
    pending.sourceId = sourceId;
    pending.nonce = randomUUID();
    io.to(sourceId).emit('whiteboardSnapshotRequest', { requesterId, nonce: pending.nonce });
    clearTimeout(pending.timer);
    pending.timer = setTimeout(() => requestWhiteboardSnapshotFromPeer(requesterId, roomId), 2500);
}

const streams = {}; // Collect all rtmp streams
const STREAM_TIMEOUT_MS = 60 * 1000; // Cleanup orphaned streams after 60s of inactivity

const webRtcServerActive = config.mediasoup.webRtcServerActive;

// ip (server local IPv4)
let IP = webRtcServerActive
    ? config.mediasoup.webRtcServerOptions.listenInfos[0].ip
    : config.mediasoup.webRtcTransport.listenInfos[0].ip;

// announcedAddress (server public IPv4)
let announcedAddress = webRtcServerActive
    ? config.mediasoup.webRtcServerOptions.listenInfos[0].announcedAddress
    : config.mediasoup.webRtcTransport.listenInfos[0].announcedAddress;

// All mediasoup workers
const workers = [];
let nextMediasoupWorkerIdx = 0;

// Resolve FreeBSD network defaults without contacting third-party IP services.
// WEB_LISTEN_HOST is the public service hostname.  When WEB_LISTEN_IP is not
// explicitly configured, it must resolve to exactly one IPv4 address assigned
// to this host.  The media announced address is resolved from
// MEDIA_ANNOUNCED_HOST, or WEB_LISTEN_HOST when no explicit media address is
// configured.
const { configureFreeBSDNetwork } = require('./NetworkConfig');

configureFreeBSDNetwork(config)
    .then(() => {
        const infos = webRtcServerActive ? config.mediasoup.webRtcServerOptions.listenInfos : config.mediasoup.webRtcTransport.listenInfos;
        IP = infos[0].ip;
        announcedAddress = infos[0].announcedAddress;
        startServer();
    })
    .catch((err) => {
        reportStartupFailure(err, { stage: 'network', resource: 'kaigi.conf', operation: 'resolve' });
    });

// Custom middleware function for OIDC authentication
function OIDCAuth(req, res, next) {
    if (OIDC.enabled) {
        function handleHostProtected(req) {
            if (!hostCfg.protected) return;

            const ip = authHost.getIP(req);
            hostCfg.authenticated = true;
            authHost.setAuthorizedIP(ip, true);
            // Check...
            log.debug('OIDC ------> Host protected', {
                authenticated: hostCfg.authenticated,
                authorizedIPs: authHost.getAuthorizedIPs(),
            });
        }

        if (req.oidc.isAuthenticated()) {
            log.debug('OIDC ------> User already Authenticated');
            handleHostProtected(req);
            return next();
        }

        // Apply requiresAuth() middleware conditionally
        requiresAuth()(req, res, function () {
            log.debug('OIDC ------> requiresAuth');
            // Check if user is authenticated
            if (req.oidc.isAuthenticated()) {
                log.debug('[OIDC] ------> User isAuthenticated');
                handleHostProtected(req);
                next();
            } else {
                // User is not authenticated
                res.status(401).send('Unauthorized');
            }
        });
    } else {
        next();
    }
}

function startServer() {
    const meetingAccess = new MeetingAccess({
        provider: new LocalMeetingProvider({ authorize: localSessionAllowsRoom, list: localSessionMeetings }),
        validateMeeting: Validator.isValidRoomName,
        validateSession: session => {
            try { return requireAuthSession(session.id) === session &&
                (session.source !== 'local' || hostCfg.users.some(user => user.username === session.username)); }
            catch { return false; }
        },
        singleConnection: config.meetingAccess.singleConnection,
        instance: runtimePaths.instance,
        attendance: event => log.info('Meeting attendance', event),
    });
    // Start the app
    app.set('trust proxy', trustProxy); // Enables trust for proxy headers (e.g., X-Forwarded-For) based on the trustProxy setting
	// The deployment boundary has verified the peer before any asset or body processing.
	app.use(restrictAccessByIP);
    app.use(require('./middleware/ResourcePolicy')(config.server.hostUrl));
    app.use(helmet.noSniff()); // Enable content type sniffing prevention
    app.use(applyEmbedHeaders); // Apply iframe embedding restrictions (CSP frame-ancestors / X-Frame-Options)
    // Compress local assets as well as application responses.
    app.use(compression());
    app.use(require('./middleware/CrawlerPolicy'));
    // HTML views are served only by their guarded application routes.
    app.use((req, res, next) => {
        let pathname;
        try { pathname = decodeURIComponent(req.path).replace(/\\/g, '/').toLowerCase(); }
        catch { return sendError(req, res, 400); }
        if (path.posix.normalize(pathname).startsWith('/views/')) return sendError(req, res, 403);
        const normalized = path.posix.normalize(pathname);
        if ((normalized === '/site-assets' || normalized.startsWith('/site-assets/')) && !/^\/site-assets(?:\/|$)/i.test(req.path)) {
            return sendError(req, res, 404);
        }
        next();
    });
    // Resolve site-owned assets from this instance, never a package-wide symlink.
    app.use('/site-assets', require('./middleware/SiteAssets')(runtimePaths.siteAssets));
    // Serve public assets; block direct access to HTML view templates.
    app.use(
        express.static(dir.public, {
            setHeaders: (res, filePath) => {
                if (filePath.endsWith('.js')) {
                    res.setHeader('Content-Type', 'application/javascript');
                } //...
            },
        })
    );
    app.use(cors(corsOptions));
    app.use(express.json({ limit: '50mb' })); // Handles JSON payloads
    app.use(express.urlencoded({ extended: true, limit: '50mb' })); // Handles URL-encoded payloads
    app.use(express.raw({ type: 'video/webm', limit: '50mb' })); // Handles raw binary data
    app.use(restApi.basePath + '/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument)); // api docs

    // Expire local authenticated sessions server-side before protected routes
    // evaluate IP authorization.  Active meetings keep their sessions alive
    // through the authenticated browser heartbeat.
    app.use((req, res, next) => {
        if (!OIDC.enabled && hostCfg.protected) pruneAuthSessions();
        next();
    });

    // Logs requests
    /*
    app.use((req, res, next) => {
        log.debug('New request:', {
            headers: req.headers,
            body: req.body,
            method: req.method,
            path: req.originalUrl,
        });
        next();
    });
    */

    // Mattermost
    if (Mattermost) new Mattermost(app);

    // Remove trailing slashes in url handle bad requests
    app.use((err, req, res, next) => {
        if (err && (err instanceof SyntaxError || err.status === 400 || 'body' in err)) {
            log.error('Request Error', {
                header: req.headers,
                body: req.body,
                error: err.message,
            });
            return res.status(400).send({ status: 404, message: err.message }); // Bad request
        }

        // Prevent open redirect attacks by checking if the path is an external domain
        const cleanPath = req.path.replace(/^\/+/, '');
        if (/^([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}/.test(cleanPath)) {
            return res.status(400).send('Bad Request: Potential Open Redirect Detected');
        }

        if (req.path.endsWith('/') && req.path.length > 1) {
            let query = req.url.substring(req.path.length).replace(/\/$/, ''); // Ensure query params don't end in '/'
            return res.redirect(301, req.path.slice(0, -1) + query);
        }

        next();
    });

    // OpenID Connect - Dynamically set baseURL based on incoming host and protocol
    if (OIDC.enabled) {
        // Skip OIDC for static assets to avoid state cookie races on /auth/callback
        // when `authRequired: true`. See: https://github.com/miroslavpejic85/mirotalksfu/issues/251
        const oidcStaticAssetRegex =
            /\.(ico|png|jpe?g|gif|svg|webp|css|js|mjs|map|woff2?|ttf|eot|otf|mp3|mp4|webm|wav|ogg|txt|xml|json|manifest)$/i;
        const skipStaticAssets = (mw) => (req, res, next) => {
            if (oidcStaticAssetRegex.test(req.path)) return next();
            return mw(req, res, next);
        };

        const oidcDynamicBaseUrl = OIDC.baseURLDynamic === true;

        if (oidcDynamicBaseUrl) {
            // Build an allowlist of origins permitted to be used as the OIDC baseURL.
            // This prevents Host-header injection from rewriting the redirect_uri
            // (see: https://portswigger.net/web-security/host-header).
            // Sources, in order of precedence:
            //   1. config.security.oidc.allowedDynamicBaseURLs (string[] of full origins)
            //   2. config.security.oidc.config.baseURL (always trusted)
            const configuredAllowlist = Array.isArray(OIDC.allowedDynamicBaseURLs) ? OIDC.allowedDynamicBaseURLs : [];
            const allowedOrigins = new Set(
                [OIDC.config?.baseURL, ...configuredAllowlist]
                    .filter(Boolean)
                    .map((u) => {
                        try {
                            return new URL(u).origin;
                        } catch {
                            return null;
                        }
                    })
                    .filter(Boolean)
            );

            // Cache auth middleware instances per origin to avoid re-running OIDC discovery on every request
            const authMiddlewareCache = new Map();

            app.use(
                skipStaticAssets((req, res, next) => {
                    const host = req.headers.host;
                    const protocol = req.protocol === 'https' ? 'https' : 'http';
                    const origin = `${protocol}://${host}`;

                    // Reject Host headers that are not in the configured allowlist.
                    // Without this, an attacker can force the OIDC library to emit a
                    // redirect_uri pointing to an attacker-controlled domain.
                    if (!allowedOrigins.has(origin)) {
                        log.warn('OIDC Host header not in allowlist - rejecting request', {
                            host,
                            origin,
                            allowed: [...allowedOrigins],
                        });
                        return res.status(400).send('Bad Request: invalid Host header');
                    }

                    let cachedAuth = authMiddlewareCache.get(origin);
                    if (!cachedAuth) {
                        try {
                            cachedAuth = auth({ ...OIDC.config, baseURL: origin });
                            authMiddlewareCache.set(origin, cachedAuth);
                        } catch (err) {
                            log.error('OIDC Auth Middleware Error', err);
                            return next(err);
                        }
                    }
                    cachedAuth(req, res, next);
                })
            );
        } else {
            // Static baseURL: create auth middleware once at startup
            try {
                app.use(skipStaticAssets(auth(OIDC.config)));
            } catch (err) {
                log.error('OIDC Auth Middleware Error', err);
                process.exit(1);
            }
        }
    }

    // Route to display user information
    app.get('/profile', OIDCAuth, (req, res) => {
        if (OIDC.enabled) {
            const user = { ...req.oidc.user };
            user.peer_name = {
                force: OIDC.peer_name?.force || false,
                email: OIDC.peer_name?.email || false,
                name: OIDC.peer_name?.name || false,
            };
            log.debug('OIDC get Profile', user);
            return res.json(user);
        }

        // Host protected: return displayname from JWT token
        if (hostCfg.protected) {
            const authHeader = req.headers.authorization;
            const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
            if (token) {
                try {
                    const session = authenticatedSession(token);
                    const { username, displayName: displayname } = session;
                    log.debug('Host protected get Profile', { username, displayname });
                    return res.json({
                        name: displayname,
                        peer_name: {
                            force: true,
                            name: true,
                        },
                    });
                } catch (err) {
                    log.warn('Profile token decode error', err.message);
                }
            }
        }

        // OIDC disabled, no host protection
        res.status(201).json({
            email: false,
            name: false,
            peer_name: false,
            message: 'Profile not found because OIDC is disabled',
        });
    });

    // Authentication Callback Route
    app.get('/auth/callback', (req, res, next) => {
        next(); // Let express-openid-connect handle this route
    });

    // Local authenticated-session activity and logout.
    app.post('/auth/session/touch', (req, res) => {
        const token = getBearerToken(req);
        if (!token) return res.status(401).json({ message: 'Unauthorized' });

        try {
            const { sessionId } = checkXSS(decodeToken(token));
            if (!sessionId) return res.status(401).json({ message: 'Unauthorized' });
            const session = touchAuthSession(sessionId);
            return res.status(200).json({ authSession: authSessionClientState(session) });
        } catch (error) {
            return res.status(401).json({ message: 'Authentication session expired' });
        }
    });

    app.post('/auth/session/logout', (req, res) => {
        res.clearCookie(navigationCookieName, { httpOnly: true, secure: true, sameSite: 'lax', path: '/' });
        const token = getBearerToken(req);
        if (token) {
            try {
                const { sessionId } = checkXSS(decodeToken(token));
                if (sessionId) revokeAuthSession(sessionId);
            } catch (error) {
                // decodeToken revokes an expired session before throwing.
            }
        }
        return res.status(204).end();
    });

    // Logout Route
    app.get('/logout', (req, res) => {
        if (OIDC.enabled) {
            req.logout(); // Logout user
        }
        if (hostCfg.protected) {
            const ip = authHost.getIP(req);
            revokeAuthSessionsForIP(ip);
            log.debug('[OIDC] ------> Logout', {
                authenticated: hostCfg.authenticated,
                authorizedIPs: authHost.getAuthorizedIPs(),
            });
        }
        res.redirect('/?logged_out=1'); // Clear browser auth state and return to login
    });

    // Favicon
    app.get('/favicon.ico', (req, res) => res.status(204).end());

    // UI buttons configuration
    app.get('/config', (req, res) => {
        res.status(200).json({ message: config?.ui?.buttons || false });
    });

    // Brand configuration
    app.get('/brand', (req, res) => {
        res.status(200).json({ message: brandHtmlInjection ? config?.ui?.brand : false });
    });

    // UI themes configuration
    app.get('/themes', (req, res) => {
        res.status(200).json({ message: config?.ui?.themes ? config.ui.themes : false });
    });

    // Login and authenticated meeting selection share the site root.
    app.get('/', OIDCAuth, (req, res) => {
        res.set('Cache-Control', 'no-store');
        return htmlInjector.injectHtml(OIDC.enabled ? views.landing : views.login, res);
    });

    // Route to display rtmp streamer
    app.get('/rtmp', OIDCAuth, (req, res) => {
        if (!rtmpEnabled) return res.sendStatus(404);
        if (!rtmpCfg || !rtmpCfg.fromStream) {
            return res.json({ message: 'The RTMP Streamer is currently disabled.' });
        }
        return res.sendFile(views.rtmpStreamer);
    });

    // set new room name and join
    app.get('/newroom', OIDCAuth, (req, res) => {
        //log.info('/newroom - hostCfg ----->', hostCfg);

        if (!OIDC.enabled && hostCfg.protected) {
            hostCfg.authenticated = false;
            res.redirect('/');
            return;
        } else {
            htmlInjector.injectHtml(views.newRoom, res);
        }
    });

    // Get Active rooms
    app.get('/activeRooms', OIDCAuth, (req, res) => {
        res.sendStatus(404);
    });

    // Get Customize room
    app.get('/customizeRoom', OIDCAuth, (req, res) => {
        htmlInjector.injectHtml(views.customizeRoom, res);
    });

    // Check if room active (exists)
    app.post('/isRoomActive', (req, res) => {
        res.sendStatus(404);
    });

    // Check if Widget room active (exists)
    app.post('/isWidgetRoomActive', (req, res) => {
        res.sendStatus(404);
    });

    // Schedule Meeting feature flag
    app.get('/isScheduleMeetingEnabled', (req, res) => {
        res.status(200).json({ enabled: config.features?.scheduleMeeting?.enabled || false });
    });

    // Schedule Meeting - send email with .ics calendar attachment
    app.post('/scheduleMeeting', OIDCAuth, scheduleMeetingLimiter, async (req, res) => {
        if (!config.features?.scheduleMeeting?.enabled) {
            return res.status(403).json({ message: 'Schedule meeting is disabled' });
        }

        const scheduleMeetingRequiresAuth = scheduleMeetingCfg.requireAuth !== false;
        const hasAuthProviderEnabled = OIDC.enabled || hostCfg.protected || hostCfg.user_auth;

        const authState = await getScheduleMeetingAuthState(req);

        if (scheduleMeetingRequiresAuth) {
            if (!hasAuthProviderEnabled) {
                return res.status(403).json({
                    message: 'Schedule meeting requires authentication, but no auth provider is enabled',
                });
            }
            if (!authState.authorized) {
                return res.status(401).json({ message: 'Unauthorized' });
            }
        }

        const safeBody = checkXSS(req.body) || {};
        const str = (v) => (typeof v === 'string' ? v.trim() : '');
        const title = str(safeBody.title);
        const description = str(safeBody.description);
        const dateTime = str(safeBody.dateTime);
        const recipients = str(safeBody.recipients);
        const roomName = str(safeBody.roomName);
        const duration = parseInt(safeBody.duration, 10);

        if (!title || !dateTime || !duration || !recipients || !roomName) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        if (!Validator.isValidRoomName(roomName)) {
            return res.status(400).json({ message: 'Invalid room name' });
        }

        if (
            title.length > SCHEDULE_MEETING_LIMITS.titleMax ||
            description.length > SCHEDULE_MEETING_LIMITS.descriptionMax
        ) {
            return res.status(400).json({ message: 'Title or description is too long' });
        }

        if (!Number.isFinite(duration) || duration < 1 || duration > 24 * 60) {
            return res.status(400).json({ message: 'Invalid duration' });
        }

        const scheduleStartDate = new Date(dateTime);
        if (Number.isNaN(scheduleStartDate.getTime())) {
            return res.status(400).json({ message: 'Invalid dateTime' });
        }

        const recipientList = Validator.parseEmailList(recipients);

        if (recipientList.length === 0) {
            return res.status(400).json({ message: 'No valid email recipients' });
        }

        if (recipientList.length > scheduleMeetingMaxRecipients) {
            return res.status(400).json({
                message: `Too many recipients. Max allowed is ${scheduleMeetingMaxRecipients}`,
            });
        }

        if (!Validator.hasAllowedEmailDomains(recipientList, scheduleMeetingAllowedDomains)) {
            return res.status(400).json({ message: 'One or more recipients are outside allowed domains' });
        }

        const requesterIp = authHost.getIP(req);

        log.info('scheduleMeeting request', {
            requester: authState.requester,
            ip: requesterIp,
            recipientCount: recipientList.length,
            title,
        });

        try {
            await nodemailer.sendScheduleMeeting({
                title,
                description,
                dateTime: scheduleStartDate.toISOString(),
                duration,
                recipients: recipientList,
                roomName,
                hostUrl: config.server.hostUrl,
            });

            log.info('scheduleMeeting invitations sent', {
                requester: authState.requester,
                ip: requesterIp,
                recipientCount: recipientList.length,
                roomName,
            });

            res.status(200).json({ message: 'Meeting scheduled and invitations sent' });
        } catch (err) {
            log.error('scheduleMeeting', {
                error: err.message,
                requester: authState.requester,
                ip: requesterIp,
                recipientCount: recipientList.length,
            });
            res.status(500).json({ message: 'Failed to send meeting invitations' });
        }
    });

    // Meeting names are submitted in an authenticated body, never navigation URLs.
    const navigationCookie = navigationCookieName;
    const navigationCookieOptions = { httpOnly: true, secure: true, sameSite: 'lax', path: '/' };
    function navigationSession(req) {
        const cookies = String(req.headers.cookie || '').split(';').map(value => value.trim()).filter(value => value.startsWith(navigationCookie + '='));
        if (cookies.length !== 1) throw new Error('Navigation session missing or ambiguous');
        const id = cookies[0].slice(navigationCookie.length + 1);
        if (!/^[a-f0-9-]{36}$/.test(id)) throw new Error('Invalid navigation session');
        const session = requireAuthSession(id);
        if (session.source === 'local' && !hostCfg.users.some(user => user.username === session.username)) throw new Error('Local account removed');
        return session;
    }
    app.get('/auth/meetings', async (req, res) => {
        res.set('Cache-Control', 'no-store');
        let session;
        try { session = authenticatedSession(getBearerToken(req)); }
        catch { return res.status(401).json({ code: 'AUTH_REQUIRED' }); }
        try {
            const meetings = await meetingAccess.list(session);
            return res.json({ allowedRooms: meetings, allowAnyMeeting: session.source === 'local' && meetings.includes('*'),
                meetingTranslations: Object.fromEntries(Object.entries(config.meetingTranslations || {}).filter(([key]) => meetings.includes(key) || (session.source === 'local' && meetings.includes('*')))) });
        } catch (error) { return res.status(error.code === 'AUTH_REQUIRED' ? 401 : 503).json({ code: error.code }); }
    });
    app.post('/auth/meeting/create-token', createRoomTokenLimiter, async (req, res) => {
        res.set('Cache-Control', 'no-store');
        try {
            const session = authenticatedSession(getBearerToken(req));
            const meeting = req.body?.meeting;
            if (!Validator.isValidRoomName(meeting) || !await sessionAllowsRoom(session, meeting)) {
                securityEvent('meeting_creation_denied', req, 'not_authorized');
                return res.status(403).json({ code: 'MEETING_NOT_AUTHORIZED' });
            }
            return res.json({ token: jwt.sign({ scope: 'create-room', roomId: meeting, sessionId: session.id }, jwtKeys.createRoom, { algorithm: 'HS256', expiresIn: '2m' }) });
        } catch {
            securityEvent('meeting_creation_denied', req, 'invalid_session');
            return res.status(401).json({ code: 'AUTH_REQUIRED' });
        }
    });
    app.post('/auth/meeting/select', async (req, res) => {
        res.set('Cache-Control', 'no-store');
        let session;
        try { session = authenticatedSession(getBearerToken(req)); }
        catch { return res.status(401).json({ code: 'AUTH_REQUIRED' }); }
        const meeting = req.body?.meeting;
        if (typeof meeting !== 'string' || !Validator.isValidRoomName(meeting)) return res.status(400).json({ code: 'INVALID_MEETING' });
        try {
            if (!await sessionAllowsRoom(session, meeting)) {
                log.warn('Meeting selection denied', { loginName: session.username, ip: getIP(req), meeting });
                return res.status(403).json({ code: 'MEETING_NOT_AUTHORIZED' });
            }
            // Each browser tab keeps its own opaque reference. It grants no access alone.
            session.meetingSelections ||= new Map();
            const selection = randomUUID();
            session.meetingSelections.set(selection, meeting);
            while (session.meetingSelections.size > 32) session.meetingSelections.delete(session.meetingSelections.keys().next().value);
            res.cookie(navigationCookie, session.id, navigationCookieOptions);
            log.info('Meeting selection authorized', { loginName: session.username, ip: getIP(req), meeting });
            return res.json({ navigation: '/meeting?selection=' + selection });
        } catch (error) {
            log.warn('Meeting selection failed', { loginName: session.username, ip: getIP(req), meeting, message: error.message });
            return res.status(403).json({ code: 'MEETING_NOT_AUTHORIZED' });
        }
    });
    app.get('/meeting', async (req, res) => {
        res.set('Cache-Control', 'no-store');
        res.set('Referrer-Policy', 'no-referrer');
        let session;
        try { session = navigationSession(req); }
        catch { res.clearCookie(navigationCookie, navigationCookieOptions); return res.redirect('/'); }
        if (Object.keys(req.query).length !== 1) return res.status(403).send('Meeting access denied.');
        const selection = req.query.selection;
        const meeting = typeof selection === 'string' && /^[a-f0-9-]{36}$/.test(selection) ? session.meetingSelections?.get(selection) : null;
        try {
            if (!meeting || !await sessionAllowsRoom(session, meeting)) {
                log.warn('Pre-meeting page denied', { loginName: session.username, ip: getIP(req), meeting: meeting || '<invalid selection>' });
                return res.status(403).send('Meeting access denied. Return to the login page to select an authorized meeting.');
            }
            return htmlInjector.injectHtml(views.room, res, { meeting });
        } catch (error) {
            log.warn('Pre-meeting page authorization failed', { loginName: session.username, ip: getIP(req), message: error.message });
            return res.status(403).send('Meeting access denied.');
        }
    });
    // Direct meeting-name URLs never serve a meeting page; require authenticated selection.
    app.get(['/join', '/join/:roomId', '/join/\\*'], (req, res) => {
        res.set('Cache-Control', 'no-store');
        return res.status(403).send('Meeting links are disabled. Open the site, log in, and select an authorized meeting.');
    });

    // privacy policy
    app.get('/privacy', (req, res) => {
        htmlInjector.injectHtml(views.privacy, res);
    });

    // Public, inert help uses an allowlisted projection of resolved branding only.
    app.get('/help', require('./Help')(config.ui?.brand || {}));
    app.get('/security', require('./SecurityPage')(config.ui?.brand || {}));
    app.get('/manual', (_req, res) => res.redirect('/help'));

    // local site and open-source information
    app.get('/about', (req, res) => {
        htmlInjector.injectHtml(views.about, res);
    });

    // Reject the upstream host-wait flow; users must log in and select an authorized meeting.
    app.get('/whoAreYou/:roomId', (req, res) => {
        return res.redirect('/');
    });

    // handle logged on host protected
    app.get('/logged', (req, res) => res.redirect('/'));

    // ####################################################
    // AXIOS
    // ####################################################

    // handle login on host protected
    app.post('/auth/session/login', loginLimiter, async (req, res) => {
        const ip = getIP(req);
        const { username, password } = req.body || {};
        const attemptId = randomUUID();
        log.info('Login request received', { loginName: typeof username === 'string' ? username.slice(0, 256) : '<invalid>', ip, attemptId });
        if (typeof username !== 'string' || !username || username.length > 256 || username.includes('\0') || typeof password !== 'string' || !password || password.length > 4096 || password.includes('\0')) {
            securityEvent('login_rejected', req, 'invalid_format');
            log.warn('Login rejected: invalid credential format', { ip, attemptId });
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        try {
            const identity = await authenticateIdentity(username, password, { ip, attemptId });
            if (!identity) { securityEvent('authentication_failed', req, 'invalid_credentials'); log.warn('Login rejected', { loginName: username, ip, attemptId }); return res.status(401).json({ message: 'unauthorized' }); }
            const session = createAuthSession(ip, identity);
            let meetings;
            try { meetings = await meetingAccess.list(session); }
            catch (error) { revokeAuthSession(session.id); throw error; }
            securityEvent('authentication_succeeded', req);
            if (hostCfg.protected) {
                authHost.setAuthorizedIP(ip, true);
                hostCfg.authenticated = true;
            }
            const token = encodeToken({ username: identity.username, presenter: false, sessionId: session.id });
            res.cookie(navigationCookieName, session.id, { httpOnly: true, secure: true, sameSite: 'lax', path: '/' });
            res.set('Cache-Control', 'no-store');
            log.info('Login succeeded', { loginName: identity.username, submittedLoginName: username, ip, attemptId, source: identity.source, meetings: [...identity.rooms], ...(identity.source === 'ldap' ? { ldapAttributes: identity.ldapAttributes } : {}) });
            return res.status(200).json({
                message: token,
                username: identity.username,
                displayname: identity.displayName,
                allowedRooms: meetings,
                allowAnyMeeting: identity.source === 'local' && meetings.includes('*'),
                meetingTranslations: Object.fromEntries(Object.entries(config.meetingTranslations || {}).filter(([key]) => meetings.includes(key) || (identity.source === 'local' && meetings.includes('*')))),
                authSession: authSessionClientState(session),
            });
        } catch (error) {
            log.warn('Authentication failed', { loginName: username, ip, attemptId, code: error.code || 'AUTH_FAILED', message: error.name === 'LdapError' ? require('./LdapDiagnostics').format(error.ldapDiagnostic) : 'Authentication backend failed' });
            if (error.code === 'SESSION_ALREADY_ACTIVE') return res.status(409).json({ code: 'SESSION_ALREADY_ACTIVE' });
            if (error.code === 'MEETING_BACKEND_UNAVAILABLE') return res.status(503).json({ code: 'MEETING_BACKEND_UNAVAILABLE' });
            if (error instanceof require('./LdapAuth.cjs').LdapError && error.code === 'SERVICE_NOT_ENABLED') {
                securityEvent('login_rejected', req, 'service_not_enabled');
                return res.status(403).json({ code: 'LDAP_SERVICE_NOT_ENABLED' });
            }
            if (error.code === 'NO_MEETING_GRANTS') { securityEvent('login_rejected', req, 'no_meeting_grants'); return res.status(403).json({ code: 'NO_MEETING_GRANTS', message: 'No meetings are assigned to your account.' }); }
            securityEvent(error.code === 'INVALID_CREDENTIALS' ? 'authentication_failed' : 'authentication_error', req, error.code === 'INVALID_CREDENTIALS' ? 'invalid_credentials' : 'backend_error');
            return res.status(401).json({ message: 'unauthorized' });
        }
    });

    // ####################################################
    // RECORDING UTILITY
    // ####################################################

    function isValidRequest(req, fileName, roomId, durationMs = false, checkContentType = true) {
        const contentType = req.headers['content-type'];
        if (checkContentType && contentType !== 'application/octet-stream') {
            throw new Error('Invalid content type');
        }

        if (!fileName || sanitizeFilename(fileName) !== fileName || !Validator.isValidRecFileNameFormat(fileName)) {
            throw new Error('Invalid file name');
        }

        if (!roomList || typeof roomList.has !== 'function' || !roomList.has(roomId)) {
            throw new Error('Invalid room ID');
        }

        if (
            durationMs &&
            typeof durationMs !== 'undefined' &&
            (!Number.isFinite(Number(durationMs)) || Number(durationMs) <= 0)
        ) {
            throw new Error('Invalid durationMs');
        }
    }

    function getRoomIdFromFilename(fileName, req) {
        if (typeof fileName !== 'string' || fileName !== req.recUploadFileName) throw new Error('Invalid recording reference');
        return req.recUploadRoomId;
    }

    // Accept recording upload tokens only from the Authorization: Bearer header.
    function getRecUploadToken(req) {
        const auth = req.headers['authorization'] || '';
        if (auth.startsWith('Bearer ')) return auth.slice(7).trim();

        return null;
    }

    const recordingCapabilities = require('./RecordingCapabilities')({
        key: jwtKeys.recUpload, expiresIn: recUploadTokenExp, rooms: roomList,
        requireSession: requireAuthSession, allowsRoom: sessionAllowsRoom,
        recordingAllowed: recordingAllowedIn, enabled: serverRecordingEnabled,
    });
    const checkRecUploadToken = recordingCapabilities.authorize;

    function deleteFile(filePath) {
        if (!fs.existsSync(filePath)) return false;

        try {
            fs.unlinkSync(filePath);
            log.info(`[Upload] File ${filePath} removed from local after S3 upload`);
        } catch (err) {
            log.error(`[Upload] Failed to delete local file ${filePath}`, err.message);
        }
    }

    // ####################################################
    // RECORDING HANDLERS
    // ####################################################

    async function uploadToS3(filePath, fileName, roomId, bucket, s3Client) {
        if (!fs.existsSync(filePath)) return false;

        return withFileLock(filePath, async () => {
            const fileStream = fs.createReadStream(filePath);
            const key = `recordings/${roomId}/${fileName}`;

            const mimeType = mime.lookup(fileName) || 'application/octet-stream';

            log.debug(`[Upload] Uploading ${fileName}`, { bucket: bucket, key: key, mimeType: mimeType });

            const upload = new Upload({
                client: s3Client,
                params: {
                    Bucket: bucket,
                    Key: key,
                    Body: fileStream,
                    ContentType: mimeType,
                    Metadata: {
                        'room-id': roomId,
                        'file-name': fileName,
                    },
                },
            });

            await upload.done();

            return { success: true, fileName, key };
        });
    }

    async function saveLocally(filePath, req, recMaxFileSize) {
        return withFileLock(filePath, () => {
            return new Promise((resolve, reject) => {
                const writeStream = fs.createWriteStream(filePath, { flags: 'a' });
                let receivedBytes = 0;

                req.on('data', (chunk) => {
                    receivedBytes += chunk.length;
                    if (receivedBytes > recMaxFileSize) {
                        req.destroy();
                        writeStream.destroy();
                        return reject(new Error('File size exceeds limit'));
                    }
                });

                req.pipe(writeStream);

                writeStream.on('finish', () => resolve({ status: 'file_saved_locally', path: filePath }));
                writeStream.on('error', reject);
            });
        });
    }

    // ####################################################
    // RECORDING ROUTE HANDLER
    // ####################################################

    app.post('/recSync', recSyncLimiter, checkRecUploadToken, async (req, res) => {
        if (!fs.existsSync(dir.rec)) {
            fs.mkdirSync(dir.rec, { recursive: true });
        }

        try {
            const start = Date.now();

            const { fileName } = checkXSS(req.query);
            const roomId = getRoomIdFromFilename(fileName, req);

            isValidRequest(req, fileName, roomId);

            // The upload token must have been issued for this exact room
            if (req.recUploadRoomId !== roomId) {
                throw new Error('Invalid room ID');
            }

            const filePath = path.resolve(dir.rec, fileName);
            const passThrough = new PassThrough();

            let totalBytes = 0;

            passThrough.on('data', (chunk) => {
                totalBytes += chunk.length;
            });

            req.pipe(passThrough);

            const localStream = passThrough.pipe(new PassThrough());

            await saveLocally(filePath, localStream, recMaxFileSize);

            const duration = ((Date.now() - start) / 1000).toFixed(2);
            const sizeMB = (totalBytes / 1024 / 1024).toFixed(2);

            log.info(`[Upload] Saved ${fileName} (${sizeMB} MB) in ${duration}s`);

            return res.status(200).json({ status: 'upload_complete', fileName });
        } catch (error) {
            log.error('Upload error:', error.message);

            if (error.message.includes('exceeds limit')) {
                res.status(413).json({ error: 'File too large' });
            } else if (['Invalid content type', 'Invalid file name', 'Invalid room ID'].includes(error.message)) {
                res.status(400).json({ error: error.message });
            } else if (error.message.includes('already in progress')) {
                res.status(429).json({ error: 'Upload already in progress' });
            } else {
                res.status(500).json({ error: 'Internal Server Error' });
            }
        }
    });

    app.post('/recSyncFixWebm', recSyncLimiter, checkRecUploadToken, async (req, res) => {
        try {
            const { fileName, durationMs } = checkXSS(req.query);
            const roomId = getRoomIdFromFilename(fileName, req);

            isValidRequest(req, fileName, roomId, durationMs, false);

            // The upload token must have been issued for this exact room
            if (req.recUploadRoomId !== roomId) {
                return res.status(403).json({ message: 'Upload token room mismatch' });
            }

            const filePath = path.resolve(dir.rec, fileName);

            if (!fs.existsSync(filePath)) {
                return res.status(404).json({ message: 'File not found' });
            }

            if (durationMs && fs.existsSync(filePath)) {
                try {
                    fixDurationOrRemux(filePath, Number(durationMs));
                } catch (e) {
                    console.warn('Finalize fix skipped:', e?.message || e);
                }
            }

            return res.status(200).json({ message: 'OK' });
        } catch (err) {
            console.error('recSyncFixWebm error', err);
            return res.status(500).json({ message: 'Internal error' });
        }
    });

    app.post('/recSyncFinalize', recSyncLimiter, checkRecUploadToken, async (req, res) => {
        try {
            const shouldUploadToS3 = config?.integrations?.s3?.enabled && config?.media?.recording?.uploadToS3;
            if (!shouldUploadToS3 || !serverRecordingEnabled) {
                return res.status(403).json({ error: 'Recording disabled' });
            }
            const start = Date.now();

            const { fileName, durationMs } = checkXSS(req.query);
            const roomId = getRoomIdFromFilename(fileName, req);

            isValidRequest(req, fileName, roomId, durationMs, false);

            // The upload token must have been issued for this exact room
            if (req.recUploadRoomId !== roomId) {
                return res.status(403).json({ error: 'Upload token room mismatch' });
            }

            const filePath = path.resolve(dir.rec, fileName);

            if (!fs.existsSync(filePath)) {
                return res.status(500).json({ error: 'Rec Finalization failed file not exists' });
            }

            if (durationMs && fs.existsSync(filePath)) {
                try {
                    fixDurationOrRemux(filePath, Number(durationMs));
                } catch (e) {
                    log.warn('Finalize fix skipped:', e?.message || e);
                }
            }

            const bucket = config?.integrations?.s3?.bucket;
            const s3 = await uploadToS3(filePath, fileName, roomId, bucket, s3Client);

            const duration = ((Date.now() - start) / 1000).toFixed(2);

            log.info(`[Rec Finalization] done ${fileName} in ${duration}s`, { ...s3 });

            deleteFile(filePath); // Delete local file after successful upload

            return res.status(200).json({ status: 's3_upload_complete', ...s3 });
        } catch (error) {
            log.error('Rec Finalization error', error.message);
            return res.status(500).json({ error: 'Rec Finalization failed' });
        }
    });

    // ###############################################################
    // INCOMING STREAM (getUserMedia || getDisplayMedia) TO RTMP
    // ###############################################################

    function checkRTMPApiSecret(req, res, next) {
        if (!rtmpEnabled) return res.status(403).send('RTMP disabled');
        const authHeader = req.headers.authorization || '';

        // Preferred path: per-session token issued on join to the peer that opened /rtmp.
        if (authHeader.startsWith('Bearer ')) {
            try {
                const decoded = jwt.verify(authHeader.slice(7).trim(), jwtKeys.rtmp, JWT_VERIFY_OPTIONS);
                if (decoded && decoded.scope === 'rtmp-stream' && decoded.roomId) {
                    req.rtmpRoomId = String(decoded.roomId);
                    return next();
                }
            } catch (err) {
                log.warn('RTMP stream token rejected', { error: err.message });
            }
            return res.status(401).send('Unauthorized');
        }

        // Fallback for external/programmatic callers using the server-wide secret.
        const expectedApiSecret = (rtmpCfg && rtmpCfg.apiSecret) || '';

        // Fail closed: an unset or shipped-default secret is a public credential, not an authorization.
        if (!expectedApiSecret || RTMP_LEGACY_DEFAULT_API_SECRETS.includes(expectedApiSecret)) {
            log.warn('RTMP apiSecret not configured, rejecting request. Set a strong RTMP_API_SECRET');
            return res.status(401).send('Unauthorized');
        }

        if (!authHeader || !safeCompareSecret(authHeader, expectedApiSecret)) {
            log.warn('RTMP apiSecret Unauthorized');
            return res.status(401).send('Unauthorized');
        }
        next();
    }

    function checkMaxStreams(req, res, next) {
        const maxStreams = (rtmpCfg && rtmpCfg.maxStreams) || 1;
        const activeStreams = getRtmpTotalActiveStreamsCount();
        if (activeStreams >= maxStreams) {
            log.warn('Maximum number of RTMP streams reached', { activeStreams, maxStreams });
            return res.status(429).send('Maximum number of streams reached, please try later!');
        }
        next();
    }

    // A token-authorized caller may only feed/stop streams started by its own room.
    function isRtmpStreamOwner(req, stream) {
        if (!req.rtmpRoomId) return true; // server-wide apiSecret caller
        return stream.ownerRoomId === req.rtmpRoomId;
    }

    app.get('/activeStreams', checkRTMPApiSecret, (req, res) => {
        const total = getRtmpTotalActiveStreamsCount();
        log.info('Active Streams', { total });
        res.json({ total });
    });

    app.get('/rtmpEnabled', (req, res) => {
        log.debug('RTMP enabled', rtmpEnabled);
        res.json({ enabled: rtmpEnabled });
    });

    app.post('/initRTMP', checkRTMPApiSecret, checkMaxStreams, (req, res) => {
        if (!rtmpCfg || !rtmpCfg.enabled) {
            return res.status(400).send('RTMP server is not enabled or missing the config');
        }

        const customRtmpUrl = req.body?.customRtmpUrl || null;

        let rtmp;
        let rtmpStreamKey;

        if (customRtmpUrl && rtmpCfg.allowCustomUrl) {
            try {
                const parsed = new URL(customRtmpUrl);
                if (!['rtmp:', 'rtmps:'].includes(parsed.protocol)) {
                    return res.status(400).send('Invalid RTMP URL scheme. Only rtmp:// and rtmps:// are allowed');
                }
            } catch (err) {
                return res.status(400).send('Invalid custom RTMP URL');
            }
            rtmp = customRtmpUrl;
            rtmpStreamKey = uuidv4();
            log.info('initRTMP using custom RTMP URL', { rtmp });
        } else {
            const domainName = config?.integrations?.ngrok?.enabled
                ? 'localhost'
                : req.headers.host?.split(':')[0] || 'localhost';

            const rtmpUseNodeMediaServer = rtmpCfg.useNodeMediaServer ?? true;
            const rtmpServer = rtmpCfg.server != '' ? rtmpCfg.server : false;
            const rtmpServerAppName = rtmpCfg.appName != '' ? rtmpCfg.appName : 'live';
            rtmpStreamKey = rtmpCfg.streamKey != '' ? rtmpCfg.streamKey : uuidv4();
            const rtmpServerSecret = rtmpCfg.secret != '' ? rtmpCfg.secret : false;
            const expirationHours = rtmpCfg.expirationHours || 4;
            const rtmpServerURL = rtmpServer ? rtmpServer : `rtmp://${domainName}:1935`;
            const rtmpServerPath = '/' + rtmpServerAppName + '/' + rtmpStreamKey;

            rtmp = rtmpUseNodeMediaServer
                ? generateRTMPUrl(rtmpServerURL, rtmpServerPath, rtmpServerSecret, expirationHours)
                : rtmpServerURL + rtmpServerPath;

            log.info('initRTMP', {
                headers: req.headers,
                rtmpUseNodeMediaServer: rtmpUseNodeMediaServer,
                rtmpServer,
                rtmpServerSecret,
                rtmpServerURL,
                rtmpServerPath,
                expirationHours,
                rtmpStreamKey,
                rtmp,
            });
        }

        const stream = new RtmpStreamer(rtmp, rtmpStreamKey, {
            quality: req.body?.quality,
            hasAudio: req.body?.hasAudio !== false,
        });
        stream.lastActivity = Date.now();
        stream.ownerRoomId = req.rtmpRoomId || null;
        streams[rtmpStreamKey] = stream;

        log.info('Active RTMP Streams', { total: getRtmpTotalActiveStreamsCount() });

        const { quality, width, height, fps, videoBitrate, audioBitrate } = stream.settings;
        return res.json({
            rtmp,
            rtmpStreamKey,
            video: { quality, width, height, fps, videoBitrate, audioBitrate },
        });
    });

    app.post('/streamRTMP', checkRTMPApiSecret, (req, res) => {
        if (!rtmpCfg || !rtmpCfg.enabled) {
            return res.status(400).send('RTMP server is not enabled');
        }
        if (!req.body || req.body.length === 0) {
            return res.status(400).send('Invalid video data');
        }

        const rtmpStreamKey = req.query.key;
        const stream = streams[rtmpStreamKey];

        if (!stream || !stream.isRunning()) {
            delete streams[rtmpStreamKey];
            log.debug('Stream not found', { rtmpStreamKey, streams: Object.keys(streams).length });
            return res.status(404).send('FFmpeg Stream not found');
        }

        if (!isRtmpStreamOwner(req, stream)) {
            return res.status(403).send('Forbidden');
        }

        log.debug('Received video data', {
            // data: req.body.slice(0, 20).toString('hex'),
            key: rtmpStreamKey,
            size: bytesToSize(req.headers['content-length']),
        });

        stream.lastActivity = Date.now();
        stream.write(Buffer.from(req.body));
        res.sendStatus(200);
    });

    app.post('/stopRTMP', checkRTMPApiSecret, (req, res) => {
        if (!rtmpCfg || !rtmpCfg.enabled) {
            return res.status(400).send('RTMP server is not enabled');
        }

        const rtmpStreamKey = req.query.key;
        const stream = streams[rtmpStreamKey];

        if (stream) {
            if (!isRtmpStreamOwner(req, stream)) {
                return res.status(403).send('Forbidden');
            }
            stream.end();
            delete streams[rtmpStreamKey];
            log.debug('Active RTMP Streams', { total: getRtmpTotalActiveStreamsCount() });
        }

        res.sendStatus(200);
    });

    // Cleanup orphaned RTMP streams that haven't received data
    setInterval(() => {
        const now = Date.now();
        for (const [key, stream] of Object.entries(streams)) {
            if (!stream.isRunning() || (stream.lastActivity && now - stream.lastActivity > STREAM_TIMEOUT_MS)) {
                log.debug('Cleaning up orphaned RTMP stream', key);
                stream.end();
                delete streams[key];
                log.debug('Active RTMP Streams', { total: getRtmpTotalActiveStreamsCount() });
            }
        }
    }, STREAM_TIMEOUT_MS);

    app.get('/:roomId', (req, res) => sendError(req, res, 404));

    // ####################################################
    // REST API
    // ####################################################

    app.get(restApi.basePath + '/stats', (req, res) => {
        try {
            // Check if endpoint allowed
            if (restApi.allowed && !restApi.allowed.stats) {
                return res.status(403).json({
                    success: false,
                    error: 'This endpoint has been disabled. Please contact the administrator for further information.',
                });
            }
            // check if user was authorized for the api call
            const { host, authorization } = req.headers;
            const api = new ServerApi(host, authorization);

            if (!api.isAuthorized()) {
                log.debug('MiroTalk get meetings - Unauthorized', {
                    header: req.headers,
                    body: req.body,
                });
                return res.status(403).json({ error: 'Unauthorized!' });
            }

            const { timestamp, totalRooms, totalUsers } = api.getStats(roomList);

            res.json({
                success: true,
                timestamp,
                totalRooms,
                totalUsers,
            });

            // log.debug the output if all done
            log.debug('MiroTalk get stats - Authorized', {
                header: req.headers,
                body: req.body,
                timestamp,
                totalRooms,
                totalUsers,
            });
        } catch (error) {
            console.error('Error fetching stats', error);
            res.status(500).json({ success: false, error: 'Failed to retrieve stats.' });
        }
    });

    // request meetings list
    app.get(restApi.basePath + '/meetings', (req, res) => {
        // Check if endpoint allowed
        if (restApi.allowed && !restApi.allowed.meetings) {
            return res.status(403).json({
                error: 'This endpoint has been disabled. Please contact the administrator for further information.',
            });
        }
        // check if user was authorized for the api call
        const { host, authorization } = req.headers;
        const api = new ServerApi(host, authorization);
        if (!api.isAuthorized()) {
            log.debug('MiroTalk get meetings - Unauthorized', {
                header: req.headers,
                body: req.body,
            });
            return res.status(403).json({ error: 'Unauthorized!' });
        }
        // Get meetings
        const meetings = api.getMeetings(roomList);
        res.json({ meetings: meetings });
        // log.debug the output if all done
        log.debug('MiroTalk get meetings - Authorized', {
            header: req.headers,
            body: req.body,
            meetings: meetings,
        });
    });

    // request meeting room endpoint
    app.post(restApi.basePath + '/meeting', (req, res) => {
        // Check if endpoint allowed
        if (restApi.allowed && !restApi.allowed.meeting) {
            return res.status(403).json({
                error: 'This endpoint has been disabled. Please contact the administrator for further information.',
            });
        }
        // check if user was authorized for the api call
        const { host, authorization } = req.headers;
        const api = new ServerApi(host, authorization);
        if (!api.isAuthorized()) {
            log.debug('MiroTalk get meeting - Unauthorized', {
                header: req.headers,
                body: req.body,
            });
            return res.status(403).json({ error: 'Unauthorized!' });
        }
        // setup meeting URL
        const meetingURL = api.getMeetingURL();
        res.json({ meeting: meetingURL });
        // log.debug the output if all done
        log.debug('MiroTalk get meeting - Authorized', {
            header: req.headers,
            body: req.body,
            meeting: meetingURL,
        });
    });

    // request join room endpoint
    app.post(restApi.basePath + '/join', (req, res) => {
        // Check if endpoint allowed
        if (restApi.allowed && !restApi.allowed.join) {
            return res.status(403).json({
                error: 'This endpoint has been disabled. Please contact the administrator for further information.',
            });
        }
        // check if user was authorized for the api call
        const { host, authorization } = req.headers;
        const api = new ServerApi(host, authorization);
        if (!api.isAuthorized()) {
            log.debug('MiroTalk get join - Unauthorized', {
                header: req.headers,
                body: req.body,
            });
            return res.status(403).json({ error: 'Unauthorized!' });
        }
        // setup Join URL
        const joinURL = api.getJoinURL(req.body);
        res.json({ join: joinURL });
        // log.debug the output if all done
        log.debug('MiroTalk get join - Authorized', {
            header: req.headers,
            body: req.body,
            join: joinURL,
        });
    });

    // request token endpoint
    app.post(restApi.basePath + '/token', (req, res) => {
        // Check if endpoint allowed
        if (restApi.allowed && !restApi.allowed.token) {
            return res.status(403).json({
                error: 'This endpoint has been disabled. Please contact the administrator for further information.',
            });
        }
        // check if user was authorized for the api call
        const { host, authorization } = req.headers;
        const api = new ServerApi(host, authorization);
        if (!api.isAuthorized()) {
            log.debug('MiroTalk get token - Unauthorized', {
                header: req.headers,
                body: req.body,
            });
            return res.status(403).json({ error: 'Unauthorized!' });
        }
        // Get Token
        const token = api.getToken(req.body);
        res.json({ token: token });
        // log.debug the output if all done
        log.debug('MiroTalk get token - Authorized', {
            header: req.headers,
            body: req.body,
            token: token,
        });
    });

    // request end meeting room endpoint
    app.delete(restApi.basePath + '/meeting/:room', (req, res) => {
        try {
            // Check if endpoint allowed
            if (restApi.allowed && !restApi.allowed.meetingEnd) {
                return res.status(403).json({
                    success: false,
                    error: 'This endpoint has been disabled. Please contact the administrator for further information.',
                });
            }
            // check if user was authorized for the api call
            const { host, authorization } = req.headers;
            const api = new ServerApi(host, authorization);
            if (!api.isAuthorized()) {
                log.debug('MiroTalk end meeting - Unauthorized', {
                    header: req.headers,
                    body: req.body,
                });
                return res.status(403).json({ error: 'Unauthorized!' });
            }
            // End the meeting
            const { room } = req.params;
            const { redirect, message } = req.body || {};
            const result = api.endMeeting(roomList, room, redirect, message);
            const status = result.success ? 200 : 404;
            res.status(status).json(result);
            // log.debug the output if all done
            log.debug('MiroTalk end meeting - Authorized', {
                header: req.headers,
                room: room,
                result: result,
            });
        } catch (error) {
            console.error('Error ending meeting', error);
            res.status(500).json({ success: false, error: 'Failed to end meeting.' });
        }
    });

    // ####################################################
    // SLACK API
    // ####################################################

    app.post('/slack', (req, res) => {
        if (!slackEnabled) return res.end('`Under maintenance` - Please check back soon.');

        if (restApi.allowed && !restApi.allowed.slack) {
            return res.end(
                '`This endpoint has been disabled`. Please contact the administrator for further information.'
            );
        }

        log.debug('Slack', req.headers);

        if (!slackSigningSecret) return res.end('`Slack Signing Secret is empty!`');

        const slackSignature = req.headers['x-slack-signature'];
        const requestBody = qS.stringify(req.body, { format: 'RFC1738' });
        const timeStamp = req.headers['x-slack-request-timestamp'];
        const time = Math.floor(new Date().getTime() / 1000);

        if (Math.abs(time - timeStamp) > 300) return res.end('`Wrong timestamp` - Ignore this request.');

        const sigBaseString = 'v0:' + timeStamp + ':' + requestBody;
        const mySignature = 'v0=' + nodeCrypto.createHmac('sha256', slackSigningSecret).update(sigBaseString).digest('hex');

        if (slackSignature && safeCompareSecret(slackSignature, mySignature)) {
            const host = req.headers.host;
            const api = new ServerApi(host);
            const meetingURL = api.getMeetingURL();
            log.debug('Slack', { meeting: meetingURL });
            return res.end(meetingURL);
        }
        return res.end('`Wrong signature` - Verification failed!');
    });

    // ####################################################
    // AUTHORIZED API IF ALLOWED
    // ####################################################

    // request active rooms endpoint
    app.get(restApi.basePath + '/activeRooms', activeRoomsLimiter, (req, res) => {
        // Check if endpoint allowed
        if (!config.ui?.rooms?.showActive) {
            return res.status(403).json({
                error: 'This endpoint has been disabled. Please contact the administrator for further information.',
            });
        }
        // Public endpoint gated only by config.ui.rooms.showActive: when enabled it
        // intentionally returns the active rooms list without authorization so the
        // event-zone dashboard (/activeRooms) can display it.
        const { host } = req.headers;
        const api = new ServerApi(host);

        // Get active rooms
        const activeRooms = api.getActiveRooms(roomList);
        res.json({ activeRooms: activeRooms });

        // log.debug the output if all done
        log.debug('MiroTalk get active rooms - Authorized', {
            header: req.headers,
            body: req.body,
            activeRooms: activeRooms,
        });
    });

    // not match any of page before, so 404 not found
    app.use((req, res) => {
        sendError(req, res, 404);
    });

    // Global error handler for URIError and other errors
    app.use((err, req, res, next) => {
        if (err instanceof URIError) {
            log.warn('Malformed URI detected', {
                url: req.url,
                ip: getIP(req),
                error: err.message,
            });
            return sendError(req, res, 400);
        }
        // Handle other errors
        log.error('Unhandled error', {
            url: req.url,
            error: err.message,
            stack: err.stack,
        });
        sendError(req, res, 500);
    });

    // ####################################################
    // SERVER CONFIG
    // ####################################################

    function getServerConfig(tunnel = false) {
        const safeConfig = {
            // Network & Connectivity
            network: {
                server_listen: host,
                server_tunnel: tunnel,
                trust_proxy: trustProxy,
                sfu: {
                    announcedIP: announcedAddress,
                    listenIP: IP,
                    numWorker: config.mediasoup?.numWorkers,
                    rtcMinPort: config.mediasoup?.worker?.rtcMinPort,
                    rtcMaxPort: config.mediasoup?.worker?.rtcMaxPort,
                },
                ngrok_enabled: config.ngrok?.enabled ? config.ngrok : false,
            },

            // Security & Authentication
            security: {
                cors: corsOptions,
                embed: {
                    allowedOrigins: embedAllowedOrigins.length ? embedAllowedOrigins : 'any',
                    csp: embedCsp ? embedCsp.csp : 'not set (embedding allowed from any origin)',
                },
                jwtCfg: jwtCfg,
                host: hostCfg?.protected || hostCfg?.user_auth ? hostCfg : { presenters: hostCfg.presenters },
                oidc: OIDC?.enabled ? OIDC : false,
                middleware: {
                    IpWhitelist: config?.security?.middleware?.IpWhitelist?.enabled
                        ? config.security.middleware.IpWhitelist
                        : false,
                    //...
                },
            },

            // API & Services
            api: {
                rest_api: restApi,
                webhook: webhook.enabled ? webhook : false,
            },

            // Media Configuration
            media: {
                mediasoup: {
                    listenInfos: config.mediasoup?.webRtcTransport?.listenInfos,
                    worker_bin: mediasoup?.workerBin,
                },
                rtmp: rtmpCfg?.enabled ? rtmpCfg : false,
                videoAI: false,
                server_recording: config?.media?.recording?.enabled ? config.media.recording : false,
            },

            // Communication Integrations
            integrations: {
                discord: config.integrations?.discord?.enabled ? config.integrations.discord : false,
                mattermost: config.integrations?.mattermost?.enabled ? config.integrations.mattermost : false,
                slack: slackEnabled ? config.integrations?.slack : false,
                chatGPT: config.integrations?.chatGPT?.enabled ? config.integrations.chatGPT : false,
                deepSeek: config.integrations?.deepSeek?.enabled ? config.integrations.deepSeek : false,
                email_alerts: config?.integrations?.email?.alert ? config.integrations.email : false,
            },

            // UI & Branding
            ui: {
                brand: config.ui?.brand,
                buttons: config.ui?.buttons,
            },

            // Monitoring & Analytics
            monitoring: {
                sentry: sentryEnabled ? config.integrations?.sentry : false,
                stats: config.features?.stats?.enabled ? config.features.stats : false,
                system_info: config.system?.info,
            },

            // Features & Functionality
            features: {
                survey: config.features?.survey?.enabled ? config.features.survey : false,
                redirect: config.features?.redirect?.enabled ? config.features.redirect : false,
            },

            // Global Moderation & Management
            moderation: {
                room: {
                    maxParticipants: config?.moderation?.room?.maxParticipants || 1000,
                    lobby: config?.moderation?.room?.lobby || false,
                },
            },

            // Version Information
            versions: {
                app: packageJson?.version,
                node: process.versions.node,
                server_version: mediasoup?.version,
                client_version: mediasoupClient?.version,
            },
        };

        return safeConfig;
    }

    // ####################################################
    // NGROK
    // ####################################################

    async function ngrokStart() {
        try {
            await ngrok.authtoken(config?.integrations?.ngrok?.authToken);
            const listener = await ngrok.forward({ addr: config?.server?.listen?.port });
            const tunnelUrl = listener.url();
            log.info('Server config', getServerConfig(tunnelUrl));
        } catch (err) {
            log.warn('Ngrok Start error', err);
            await ngrok.kill();
            process.exit(1);
        }
    }

    // ####################################################
    // HANDLE SERVER CLIENT ERRORS
    // ####################################################

    server.on('clientError', (err, socket) => {
        if (socket.writable) {
            socket.end('HTTP/1.1 400 Bad Request\r\n\r\n');
        }
        socket.destroy();
        log.warn('Client connection error', { error: err.message, code: err.code });
    });

    // ####################################################
    // START SERVER
    // ####################################################

    function startServer() {
        server.once('error', error => reportStartupFailure(error, { stage: 'listener', resource: 'web listener',
            file: webDeployment.socketPath || undefined, address: config.server.listen.ip,
            port: Number(config.server.listen.port), operation: 'listen' }));
        webListener.prepareListener(webDeployment);
        server.listen(webListener.listenOptions(config), () => {
            webListener.listenerReady(webDeployment);
            log.log(
                `%c
    
        ███████╗██╗ ██████╗ ███╗   ██╗      ███████╗███████╗██████╗ ██╗   ██╗███████╗██████╗ 
        ██╔════╝██║██╔════╝ ████╗  ██║      ██╔════╝██╔════╝██╔══██╗██║   ██║██╔════╝██╔══██╗
        ███████╗██║██║  ███╗██╔██╗ ██║█████╗███████╗█████╗  ██████╔╝██║   ██║█████╗  ██████╔╝
        ╚════██║██║██║   ██║██║╚██╗██║╚════╝╚════██║██╔══╝  ██╔══██╗╚██╗ ██╔╝██╔══╝  ██╔══██╗
        ███████║██║╚██████╔╝██║ ╚████║      ███████║███████╗██║  ██║ ╚████╔╝ ███████╗██║  ██║
        ╚══════╝╚═╝ ╚═════╝ ╚═╝  ╚═══╝      ╚══════╝╚══════╝╚═╝  ╚═╝  ╚═══╝  ╚══════╝╚═╝  ╚═╝ started...
    
        `,
                'font-family:monospace'
            );

            if (config?.integrations?.ngrok?.enabled && config?.integrations?.ngrok?.authToken !== '') {
                return ngrokStart();
            }
            log.info('Server config', getServerConfig());
            require('./StartupSafety').signalReady();
            startupReady = true;

            // Warn if default secrets are still in use
            if (config.api?.keySecret === 'mirotalksfu_default_secret') {
                log.warn('WARNING: API_KEY_SECRET is set to the default value. Change it before deploying!');
            }
            if (rtmpEnabled) {
                const rtmpApiSecret = rtmpCfg?.apiSecret || '';
                if (!rtmpApiSecret || RTMP_LEGACY_DEFAULT_API_SECRETS.includes(rtmpApiSecret)) {
                    log.warn(
                        'WARNING: RTMP is enabled but RTMP_API_SECRET is unset or uses a known default. In-room streaming still works (per-session token), but external callers of the RTMP HTTP endpoints will be rejected until a strong secret is set!'
                    );
                }
            }
        });
    }

    // ####################################################
    // WORKERS
    // ####################################################

    (async () => {
        try {
            await createWorkers();
            startServer();
        } catch (err) {
            reportStartupFailure(err, { stage: 'worker', resource: 'mediasoup worker', operation: 'spawn', reason: 'worker' });
        }
    })();

    async function createWorkers() {
        const { numWorkers } = config.mediasoup;

        const { logLevel, logTags, disableLiburing } = config.mediasoup.worker;

        log.info('WORKERS:', numWorkers);

        for (let i = 0; i < numWorkers; i++) {
            //
            const worker = await startupDiagnostics.at({ stage: 'worker', resource: 'mediasoup worker', worker: i + 1, file: mediasoup.workerBin, operation: 'spawn', reason: 'worker' }, () => mediasoup.createWorker({
                logLevel: logLevel,
                logTags: logTags,
                disableLiburing: Boolean(disableLiburing),
            }));

            if (webRtcServerActive) {
                const webRtcServerOptions = clone(config.mediasoup.webRtcServerOptions);
                const portIncrement = i;

                for (const listenInfo of webRtcServerOptions.listenInfos) {
                    if (!listenInfo.portRange) {
                        listenInfo.port += portIncrement;
                    }
                }

                log.info('Create a WebRtcServer', {
                    worker_pid: worker.pid,
                    webRtcServerOptions: webRtcServerOptions,
                });

                const info = webRtcServerOptions.listenInfos[0];
                const webRtcServer = await startupDiagnostics.at({ stage: 'worker', resource: 'mediasoup worker',
                    worker: i + 1, address: info.ip, port: info.port || info.portRange?.min, operation: 'listen', reason: 'worker' },
                    () => worker.createWebRtcServer(webRtcServerOptions));
                worker.appData.webRtcServer = webRtcServer;
            }

            worker.on('died', () => {
                log.error('Mediasoup worker died, exiting in 5 seconds...', worker.pid);

                nodemailer.sendEmailAlert('alert', {
                    subject: 'Worker Died',
                    body: `The Worker with PID ${worker.pid} has died unexpectedly!`,
                });

                setTimeout(() => process.exit(1), 5000);
            });

            workers.push(worker);

            /*
            setInterval(async () => {
                const usage = await worker.getResourceUsage();
                log.debug('mediasoup Worker resource usage', { worker_pid: worker.pid, usage: usage });
                const dump = await worker.dump();
                log.debug('mediasoup Worker dump', { worker_pid: worker.pid, dump: dump });
            }, 120000);
            */
        }
    }

    async function getMediasoupWorker() {
        const worker = workers[nextMediasoupWorkerIdx];
        if (++nextMediasoupWorkerIdx === workers.length) nextMediasoupWorkerIdx = 0;
        return worker;
    }

    // ####################################################
    // SOCKET IO
    // ####################################################

    async function authenticatedRoomUser(token, roomId) {
        if (!token) return null;
        try {
            if (!(await isValidToken(token))) return null;
            const session = authenticatedSession(token);
            return (await sessionAllowsRoom(session, roomId)) ? session.username : null;
        } catch (error) {
            log.warn('[createRoom] - Authentication failed', { room_id: roomId, error: error.message });
            return null;
        }
    }

    io.use((socket, next) => {
        try {
            const session = authenticatedSession(socket.handshake.auth?.token);
            socket.authSessionId = session.id;
            socket.conn.markAuthenticated?.();
            next();
        } catch {
            securityEvent('socket_auth_rejected', socket, 'invalid_session');
            // Socket.IO queues CONNECT_ERROR on nextTick. Let that packet flush
            // before closing the unauthenticated transport (its deadline still applies).
            socket.conn.once('drain', () => socket.conn.close());
            next(new Error('Authentication required'));
        }
    });

    io.on('connection', (socket) => {
        require('./SocketEventGuard')(socket, securityEvent);
        recordingCapabilities.attach(socket);
        socket.use((packet, next) => {
            const event = packet[0];
            // Breakout rooms are not part of Kaigi. Deny every inherited operation,
            // including read/help events that upstream did not presenter-gate.
            if (['getBreakoutRoomsInfo', 'getBreakoutPass', 'breakoutRoomBroadcast', 'breakoutRoomEnd',
                'breakoutRoomCountdown', 'breakoutRoomHelp', 'breakoutRoom'].includes(event)) {
                securityEvent('socket_event_rejected', socket, 'breakout_disabled');
                const ack = packet[packet.length - 1];
                if (typeof ack === 'function') ack({ error: 'Breakout rooms are disabled' });
                // Stop this packet here. Expected denials are not socket errors.
                return;
            }
            const preJoin = ['createRoom', 'join', 'getMeetingRecordingPolicy'];
            const peer = roomList.get(socket.room_id)?.getPeer(socket.id);
            if (preJoin.includes(event) || (socket.authenticatedMeeting && peer)) return next();
            securityEvent('socket_event_rejected', socket, 'not_admitted');
            const ack = packet[packet.length - 1];
            if (typeof ack === 'function') ack({ error: 'Not in meeting' });
            return;
        });
        socket.use((_packet, next) => {
            if (!socket.authSessionId) {
                securityEvent('socket_event_rejected', socket, 'invalid_session');
                socket.disconnect(true);
                return;
            }
            try { requireAuthSession(socket.authSessionId); next(); }
            catch {
                securityEvent('socket_event_rejected', socket, 'session_expired');
                socket.disconnect(true);
                return;
            }
        });
        socket.on('clientError', (error) => {
            try {
                log.error('Client error', error.message);
                socket.disconnect(true); // true indicates a forced disconnection
            } catch (error) {
                log.error('Error handling Client error', error.message);
            }
        });

        socket.on('error', (error) => {
            // Already queued errors may arrive after disconnect cleanup.
            if (!socket.connected) return;
            try {
                log.error('Socket error', error.message);
                socket.disconnect(true); // true indicates a forced disconnection
            } catch (error) {
                log.error('Error handling socket error', error.message);
            }
        });

        socket.on('getMeetingRecordingPolicy', async ({ room_id, peer_token }, callback) => {
            if (typeof callback !== 'function') return;
            if (!Validator.isValidRoomName(room_id)) return callback({ error: 'invalid room name' });
            const username = await authenticatedRoomUser(peer_token, room_id);
            if (!username || authenticatedSession(peer_token).id !== socket.authSessionId) return callback({ error: 'unauthorized' });
            callback({ recordingAllowed: recordingAllowedIn(room_id) });
        });

        socket.on('createRoom', async ({ room_id, peer_token, token }, callback) => {
            // Reject invalid Unicode meeting keys; render labels as text, never as paths or HTML.
            if (!Validator.isValidRoomName(room_id)) {
                log.warn('[createRoom] - Invalid room name', { room_id });
                return callback({ error: 'invalid room name' });
            }

            const username = await authenticatedRoomUser(peer_token, room_id);
            let capability;
            try { capability = jwt.verify(token, jwtKeys.createRoom, JWT_VERIFY_OPTIONS); } catch {}
            if (!username || capability?.scope !== 'create-room' || capability.roomId !== room_id || capability.sessionId !== socket.authSessionId || authenticatedSession(peer_token).id !== socket.authSessionId) {
                securityEvent('meeting_creation_denied', socket, 'unauthorized');
                return callback({ error: 'unauthorized' });
            }

            if (socket.authenticatedMeeting || meetingAccess.byOwner.has(socket)) return callback({ error: 'ALREADY_IN_MEETING' });

            // Security: per-IP rate limit to prevent roomList spam/enumeration.
            const ip = getIpSocket(socket);
            if (!checkCreateRoomLimit(ip)) {
                log.warn('[createRoom] - Rate limit exceeded', { ip, room_id });
                return callback({
                    error: `Too many room creation requests. Please try again after ${minutesLabel(createRoomLimiterMinutes)}.`,
                });
            }

            if (roomList.has(room_id)) {
                socket.room_id = room_id;
                return callback({ error: 'already exists' });
            }

            socket.room_id = room_id;

            try {
                const worker = await getMediasoupWorker();
                const room = await new Room(room_id, worker, io).ready();
                // Another socket may have created the same room while the router was being created:
                // keep the first one and release this router instead of silently leaking it.
                if (roomList.has(room_id)) {
                    room.close();
                    return callback({ error: 'already exists' });
                }
                roomList.set(socket.room_id, room);
                log.debug('Created room', { room_id: socket.room_id });
                callback({ room_id: socket.room_id });
            } catch (error) {
                log.error('Create room failed', { room_id: socket.room_id, error: error.message });
                callback({ error: 'Failed to initialize room' });
            }
        });

        socket.on('join', async (dataObject, cb) => {
            let attendeeSession;
            try { attendeeSession = requireAuthSession(socket.authSessionId); }
            catch { return cb('unauthorized'); }
            if (!roomExists(socket)) {
                return cb({
                    error: 'Room does not exist',
                });
            }

            // Get peer IPv4 (::1 Its the loopback address in ipv6, equal to 127.0.0.1 in ipv4)
            const peer_ip = getIpSocket(socket);

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }

            log.debug('Join request received', { peer_id: socket.id });

            if (!Validator.isValidRoomName(socket.room_id)) {
                log.warn('[Join] - Invalid room name', socket.room_id);
                return cb('invalid');
            }

            const room = getRoom(socket);

            data.peer_info.peer_id = socket.id;
            const {
                peer_name,
                peer_id,
                peer_uuid,
                peer_token,
                peer_presenter,
                os_name,
                os_version,
                browser_name,
                browser_version,
            } = data.peer_info;

            // Consume the credential locally, never retain it in shared peer metadata.
            delete data.peer_info.peer_token;
            if (!peer_token) return cb('unauthorized');

            let is_presenter = peer_presenter;
            let authenticatedUsername = null;

            // User Auth required or detect token, we check if peer valid
            if (hostCfg.user_auth || peer_token) {
                // Check JWT
                if (peer_token) {
                    try {
                        const validToken = await isValidToken(peer_token);

                        if (!validToken) {
                            log.warn('[Join] - Invalid token');
                            return cb('unauthorized');
                        }

                        const session = authenticatedSession(peer_token);
                        authenticatedUsername = session.username;
                        if (socket.authSessionId !== session.id) return cb('unauthorized');
                        is_presenter = false;

                    } catch (err) {
                        log.error('[Join] - JWT error', {
                            error: err.message,
                        });
                        return cb('unauthorized');
                    }
                } else return cb('unauthorized');

                const session = authenticatedSession(peer_token);
                const admission = await meetingAccess.check(session, room.id, 'admission');
                if (!admission.allowed) {
                    log.warn('[Join] - Admission denied', { room_id: room.id, code: admission.code });
                    return cb(admission.code === 'MEETING_BACKEND_UNAVAILABLE' ? 'meetingServiceUnavailable' : admission.code === 'AUTH_REQUIRED' ? 'unauthorized' : 'notAllowed');
                }
                if (peer_name !== session.displayName) {
                    log.warn('[Join] - Attendee name differs from authenticated identity', { room_id: room.id });
                    return cb('unauthorized');
                }
            }

            // check if banned...
            if (room.isBanned(peer_uuid)) {
                log.debug('[Join] - peer is banned!', {
                    room_id: data.room_id,
                    peer: {
                        name: peer_name,
                        uuid: peer_uuid,
                        os_name: os_name,
                        os_version: os_version,
                        browser_name: browser_name,
                        browser_version: browser_version,
                    },
                });
                return cb('isBanned');
            }

            if (meetingAccess.occupied(attendeeSession, room.id, socket)) return cb('alreadyInMeeting');

            const usernameExists = [...room.getPeers().values()].some(
                (peer) => peer.id !== socket.id && peer.peer_name === peer_name
            );
            if (usernameExists) return cb('isNameInUse');

            // HARDENED has no participant presenter role, even for a caller with
            // a signed token carrying a presenter claim.
            is_presenter = false;
            const configuredPresenter = false;

            const shouldRegisterPresenter = false;
            const isPresenter = false;

            // Security: admission checks must run BEFORE the peer is added to the room, otherwise a
            // rejected peer would keep access to the media plane and room broadcasts.
            if (room.isJoinLocked() && !isPresenter) {
                log.debug('The user was rejected because the room is locked for new participants');
                return cb('isJoinLocked');
            }

            if (room.isLocked() && !isPresenter && !isSocketUnlocked(socket, room)) {
                log.debug('The user was rejected because the room is locked, and they are not a presenter');
                return cb('isLocked');
            }

            // Reserve atomically after authorization/lock/name checks, before peer/media insertion.
            // Recheck session ownership after any provider await; a disconnect may have won the race.
            try { if (requireAuthSession(attendeeSession.id) !== attendeeSession) return cb('unauthorized'); }
            catch { return cb('unauthorized'); }
            if (socket.room_id !== room.id || !roomExists(socket) || getRoom(socket) !== room) return cb('unauthorized');
            const claimed = meetingAccess.claim(attendeeSession, room.id, socket);
            if (!claimed.slot) return cb(claimed.code === 'AUTH_REQUIRED' ? 'unauthorized' : 'alreadyInMeeting');

            // Remove old peer with same socket.id before adding new one
            const existingPeer = room.getPeer(socket.id);
            if (existingPeer) {
                room.removePeer(socket.id);
            }

            room.addPeer(new Peer(socket.id, data, config.server.hostUrl));

            const activeRooms = getActiveRooms();

            log.debug('[Join] - current active rooms', activeRooms);

            const activeStreams = getRTMPActiveStreams();

            log.debug('[Join] - current active RTMP streams', activeStreams);

            if (!(socket.room_id in presenters)) presenters[socket.room_id] = {};

            // Retain the upstream peer metadata shape without assigning presenter privileges.
            const presenter = {
                peer_ip: peer_ip,
                peer_name: peer_name,
                peer_uuid: peer_uuid,
                is_presenter: is_presenter,
                is_configured_presenter: configuredPresenter,
            };

            // HARDENED never registers a participant as a presenter.
            if (shouldRegisterPresenter) {
                presenter.is_presenter = true;
                presenters[socket.room_id][socket.id] = presenter;
            }

            log.debug('[Join] - Connected presenters grp by roomId', presenters);

            const peer = room.getPeer(socket.id);

            if (!peer) {
                return cb({
                    error: 'Peer does not exist in the room',
                });
            }

            log.debug('[Join] - Is Peer presenter', {
                roomId: socket.room_id,
                peer_name: peer_name,
                peer_presenter: isPresenter,
            });

            peer.updatePeerInfo({ type: 'presenter', status: isPresenter });

            if ((room.isLobbyEnabled() || room.isGlobalLobbyEnabled()) && !isPresenter) {
                log.debug(
                    'The user is currently waiting to join the room because the lobby is enabled, and they are not a presenter'
                );
                peer.updatePeerInfo({ type: 'lobby', status: true });
                room.broadCast(socket.id, 'roomLobby', {
                    peer_id: peer_id,
                    peer_name: peer_name,
                    lobby_status: 'waiting',
                });
                return cb('isLobby');
            }

            // Email body payload
            const emailPayload = {
                room_id: room.id,
                peer_name: peer_name,
                domain: socket.handshake.headers.host.split(':')[0],
                os: os_name ? `${os_name} ${os_version}` : '',
                browser: browser_name ? `${browser_name} ${browser_version}` : '',
            };

            const firstJoin = room.getPeersCount() === 1;
            const guestJoin = room.getPeersCount() === 2;

            // SCENARIO: Notify when the first user join room and is awaiting assistance (global email alert)
            if (firstJoin && !widget.alert.enabled) {
                nodemailer.sendEmailAlert('join', emailPayload);
            }

            // SCENARIO: Notify when the first guest user join room and presenter in (room email notification)
            if (guestJoin) {
                const notifications = room.getRoomNotifications();
                log.debug('Room notifications on guest join', { notifications: notifications });
                if (notifications?.mode?.email && notifications?.events?.join) {
                    nodemailer.sendEmailNotifications('join', emailPayload, notifications);
                }
            }

            // SCENARIO: Notify when a user joins the widget room for expert assistance
            if (firstJoin && widget.enabled && widget.alert && widget.alert.enabled && widget.roomId === room.id) {
                switch (widget.alert.type) {
                    case 'email':
                        nodemailer.sendEmailAlert('widget', emailPayload);
                        break;
                    // case slack, discord, webhook, ...
                    default:
                        log.warn('Unknown alert type for widget', { type: widget.type });
                }
            }

            handleJoinWebHook(room.id, room.getSessionId(), data.peer_info);

            // Notify main room when a peer joins a breakout room
            if (socket.room_id.includes('_breakout_')) {
                notifyMainRoomBreakoutCountChanged(socket.room_id);
            }

            const roomJson = room.toJson();
            roomJson.recordingAllowed = recordingAllowedIn(room.id);
            if (!roomJson.recordingAllowed) {
                roomJson.recording = { ...roomJson.recording, recSyncServerRecording: false };
            }

            // Issue a per-session, room-bound token authorizing this peer to upload
            // its own server recording chunks via the /recSync* endpoints.
            if (serverRecordingEnabled && roomJson.recordingAllowed) {
                // File capabilities are issued when recording starts, never on join.
            }

            // Same for the /rtmp streamer page (camera/screen -> RTMP).
            if (rtmpEnabled && rtmpCfg?.fromStream) {
                roomJson.rtmpStreamToken = createRtmpStreamToken(room.id);
            }

            socket.authenticatedMeeting = true;
            if (!meetingAccess.joined(claimed.slot, room.getSessionId())) {
                socket.authenticatedMeeting = false;
                room.removePeer(socket.id);
                meetingAccess.leave(socket, 'disconnect');
                return cb('unauthorized');
            }
            cb(roomJson);
        });

        socket.on('getRouterRtpCapabilities', (_, callback) => {
            if (!roomExists(socket)) {
                return callback({ error: 'Room not found' });
            }

            const { room, peer } = getRoomAndPeer(socket);

            if (isPeerInLobby(peer)) {
                return callback({ error: 'In lobby' });
            }

            const peerInfo = getPeerInfo(peer);

            log.debug('Request: getRouterRtpCapabilities', peerInfo);

            try {
                const rtpCapabilities = room.getRtpCapabilities();
                callback(rtpCapabilities);
            } catch (err) {
                log.error('Failed to get Router RTP Capabilities', {
                    error: err.message,
                    peerInfo,
                });
                callback({ error: err.message });
            }
        });

        socket.on('createWebRtcTransport', async (_, callback) => {
            if (isShuttingDown) {
                return callback({ error: 'Server is shutting down' });
            }

            if (!roomExists(socket)) {
                return callback({ error: 'Room not found' });
            }

            const { room, peer } = getRoomAndPeer(socket);

            if (isPeerInLobby(peer)) {
                return callback({ error: 'In lobby' });
            }

            const peerInfo = getPeerInfo(peer);

            log.debug('Create WebRTC transport request received', peerInfo);

            try {
                const createWebRtcTransport = await room.createWebRtcTransport(socket.id);
                callback(createWebRtcTransport);
            } catch (err) {
                if (err.name === 'WorkerClosedError' || isShuttingDown) {
                    log.debug('Create WebRTC transport skipped, media server unavailable');
                } else {
                    log.warn('Create WebRTC Transport warning', { error: err.message, peerInfo });
                }
                callback({ error: err.message });
            }
        });

        socket.on('connectTransport', async ({ transport_id, dtlsParameters }, callback) => {
            if (!roomExists(socket)) {
                return callback({ error: 'Room not found' });
            }

            const { room, peer } = getRoomAndPeer(socket);

            if (isPeerInLobby(peer)) {
                return callback({ error: 'In lobby' });
            }

            const peerInfo = getPeerInfo(peer);

            log.debug('Connect transport request received', { transport_id, peerInfo });

            try {
                const connectTransport = await room.connectPeerTransport(socket.id, transport_id, dtlsParameters);
                callback(connectTransport);
            } catch (err) {
                log.warn('Connect transport warning', { error: err.message, peerInfo });
                callback({ error: err.message });
            }
        });

        socket.on('restartIce', async ({ transport_id }, callback) => {
            if (!roomExists(socket)) {
                return callback({ error: 'Room not found' });
            }

            const peer = getPeer(socket);

            if (!peer) {
                return callback({ error: 'Peer not found' });
            }

            if (isPeerInLobby(peer)) {
                return callback({ error: 'In lobby' });
            }

            const peerInfo = getPeerInfo(peer);

            log.debug('Restart ICE request received', { transport_id: transport_id, peerInfo });

            try {
                const transport = peer.getTransport(transport_id);

                if (!transport) {
                    log.warn(`Restart ICE attempt failed. Transport with ID "${transport_id}" not found.`);
                    return callback({ error: `Transport with id "${transport_id}" not found` });
                }

                const iceParameters = await transport.restartIce();

                log.debug('ICE Restart successful', { transport_id: transport_id, iceParameters });

                callback(iceParameters);
            } catch (err) {
                log.warn('Restart ICE warning', { error: err.message, peerInfo });
                callback({ error: err.message });
            }
        });

        // Lets the client drop a transport it gave up on (ICE 'failed' / restart exhausted) right away,
        // instead of leaving its producers visible to others until the ICE consent timeout.
        socket.on('closeTransport', ({ transport_id } = {}, callback) => {
            const peer = getPeer(socket);

            if (!peer) {
                return callback?.({ error: 'Peer not found' });
            }

            const transport = peer.getTransport(transport_id);

            if (!transport) {
                return callback?.({ error: `Transport with id "${transport_id}" not found` });
            }

            log.debug('Close transport request received', { transport_id, peerInfo: getPeerInfo(peer) });

            try {
                if (!transport.closed) transport.close();
                callback?.('successfully');
            } catch (err) {
                log.warn('Close transport warning', { error: err.message, transport_id });
                callback?.({ error: err.message });
            }
        });

        socket.on('produce', async ({ producerTransportId, kind, appData, rtpParameters }, callback, errback) => {
            if (!roomExists(socket)) {
                return callback({ error: 'Room not found' });
            }

            const { room, peer } = getRoomAndPeer(socket);

            if (!peer) {
                return callback({ error: 'Peer not found' });
            }

            if (isPeerInLobby(peer)) {
                return callback({ error: 'In lobby' });
            }

            const peerInfo = getPeerInfo(peer);

            const mediaType = appData?.mediaType;

            if (!mediaType) {
                return callback({ error: 'Missing appData.mediaType' });
            }

            // Must happen before room.produce(): its 'newProducers' broadcast carries this peer_info
            peer.updatePeerInfo({
                room_id: room.id,
                peer_name: peerInfo.peer_name,
                peer_id: socket.id,
                kind: kind,
                type: mediaType,
                status: true,
            });

            try {
                const producer_id = await room.produce(socket.id, producerTransportId, rtpParameters, kind, mediaType);

                log.debug('Produce', {
                    kind: kind,
                    type: mediaType,
                    producer_id: producer_id,
                    peer_id: socket.id,
                    peerInfo: peerInfo,
                });

                // add & monitor producer audio level and dominant speaker
                if (kind === 'audio') {
                    await Promise.all([
                        room.addProducerToAudioLevelObserver({ producerId: producer_id }),
                        room.addProducerToActiveSpeakerObserver({ producerId: producer_id }),
                    ]);
                }

                callback({ producer_id });
            } catch (err) {
                log.warn('Producer transport error', {
                    error: err,
                    peerInfo,
                });
                callback({ error: err.message });
            }
        });

        socket.on('consume', async ({ consumerTransportId, producerId, rtpCapabilities, type }, callback) => {
            if (!roomExists(socket)) {
                return callback({ error: 'Room not found' });
            }

            const { room, peer } = getRoomAndPeer(socket);

            if (!peer) {
                return callback({ error: 'Peer not found' });
            }

            if (isPeerInLobby(peer)) {
                return callback({ error: 'In lobby' });
            }

            const peerInfo = getPeerInfo(peer);

            try {
                const params = await room.consume(socket.id, consumerTransportId, producerId, rtpCapabilities, type);

                log.debug('Consuming', {
                    producer_type: type,
                    producer_id: producerId,
                    consumer_id: params ? params.id : undefined,
                    peerInfo: peerInfo,
                });

                callback(params);
            } catch (err) {
                const producerUnavailable = err.code === 'PRODUCER_NOT_FOUND';
                const details = {
                    error: err,
                    type,
                    consumerTransportId,
                    producerId,
                    rtpCapabilities,
                    peerInfo,
                };

                if (producerUnavailable) {
                    log.debug('Consumer skipped because producer is no longer available', details);
                } else {
                    log.warn('Consumer transport error', details);
                }

                callback({ error: err.message, code: err.code, retryable: err.retryable });
            }
        });

        // ####################################################
        // DATA CHANNEL (DataProducer / DataConsumer)
        // ####################################################

        socket.on('produceData', async ({ transportId, sctpStreamParameters, label, protocol, appData }, callback) => {
            if (!roomExists(socket)) {
                return callback({ error: 'Room not found' });
            }

            const { room, peer } = getRoomAndPeer(socket);

            if (!peer) {
                return callback({ error: 'Peer not found' });
            }

            if (isPeerInLobby(peer)) {
                return callback({ error: 'In lobby' });
            }

            const peerInfo = getPeerInfo(peer);

            try {
                const dataProducerId = await room.produceData(
                    socket.id,
                    transportId,
                    sctpStreamParameters,
                    label,
                    protocol,
                    appData
                );

                log.debug('ProduceData', {
                    dataProducer_id: dataProducerId,
                    peer_id: socket.id,
                    label: label,
                    peerInfo: peerInfo,
                });

                callback({ id: dataProducerId });
            } catch (err) {
                log.warn('ProduceData error', {
                    error: err.message,
                    peerInfo,
                });
                callback({ error: err.message });
            }
        });

        socket.on('consumeData', async ({ consumerTransportId, dataProducerId }, callback) => {
            if (!roomExists(socket)) {
                return callback({ error: 'Room not found' });
            }

            const { room, peer } = getRoomAndPeer(socket);

            if (!peer) {
                return callback({ error: 'Peer not found' });
            }

            if (isPeerInLobby(peer)) {
                return callback({ error: 'In lobby' });
            }

            const peerInfo = getPeerInfo(peer);

            try {
                const params = await room.consumeData(socket.id, consumerTransportId, dataProducerId);

                log.debug('ConsumeData', {
                    dataProducer_id: dataProducerId,
                    dataConsumer_id: params ? params.id : undefined,
                    peerInfo: peerInfo,
                });

                callback(params);
            } catch (err) {
                log.warn('ConsumeData error', {
                    error: err.message,
                    consumerTransportId,
                    dataProducerId,
                    peerInfo,
                });
                callback({ error: err.message });
            }
        });

        socket.on('getDataProducers', () => {
            if (!roomExists(socket)) return;

            const { room, peer } = getRoomAndPeer(socket);

            if (isPeerInLobby(peer)) return;

            const peerInfo = getPeerInfo(peer);

            log.debug('Get Data Producers', peerInfo);

            const dataProducerList = room.getDataProducerListForPeer(socket.id);

            // Notify the requesting peer about existing data producers
            for (const dataProducerInfo of dataProducerList) {
                socket.emit('newDataProducer', dataProducerInfo);
            }
        });

        socket.on('producerClosed', (data) => {
            if (!roomExists(socket)) return;

            if (rejectProtectedPeerInfo(data)) return;

            const { room, peer } = getRoomAndPeer(socket);

            if (isPeerInLobby(peer)) return;

            const peerInfo = getPeerInfo(peer);

            if (peer) peer.updatePeerInfo(data); // peer_info.audio OR video OFF

            try {
                room.closeProducer(socket.id, data.producer_id);
            } catch (err) {
                log.warn('Producer Close error', {
                    error: err.message,
                    peerInfo,
                });
            }
        });

        socket.on('pauseProducer', async ({ producer_id, type }, callback) => {
            if (!roomExists(socket)) {
                return callback({ error: 'Room not found' });
            }

            const peer = getPeer(socket);

            if (!peer) {
                return callback({
                    error: `Peer with ID: ${socket.id} for producer with id "${producer_id}" type "${type}" not found`,
                });
            }

            if (isPeerInLobby(peer)) {
                return callback({ error: 'In lobby' });
            }

            const producer = peer.getProducer(producer_id);

            if (!producer) {
                return callback({ error: `Producer with id "${producer_id}" type "${type}" not found` });
            }

            const peerInfo = getPeerInfo(peer);

            try {
                await producer.pause();

                log.debug('Producer paused', { producer_id, type, peerInfo });

                callback('successfully');
            } catch (error) {
                log.warn('Pause producer', {
                    error: error,
                    peerInfo,
                });
                callback({ error: error.message });
            }
        });

        socket.on('resumeProducer', async ({ producer_id, type }, callback) => {
            if (!roomExists(socket)) {
                return callback({ error: 'Room not found' });
            }

            const peer = getPeer(socket);

            if (!peer) {
                return callback({
                    error: `peer with ID: "${socket.id}" for producer with id "${producer_id}" type "${type}" not found`,
                });
            }

            if (isPeerInLobby(peer)) {
                return callback({ error: 'In lobby' });
            }

            const producer = peer.getProducer(producer_id);

            if (!producer) {
                return callback({ error: `producer with id "${producer_id}" type "${type}" not found` });
            }

            const peerInfo = getPeerInfo(peer);

            try {
                await producer.resume();

                log.debug('Producer resumed', { producer_id, type, peerInfo });

                callback('successfully');
            } catch (error) {
                log.warn('Resume producer', {
                    error: error,
                    peerInfo,
                });
                callback({ error: error.message });
            }
        });

        socket.on('resumeConsumer', async ({ consumer_id, type }, callback) => {
            if (!roomExists(socket)) {
                return callback({ error: 'Room not found' });
            }

            const peer = getPeer(socket);

            if (!peer) {
                return callback({
                    error: `peer with ID: "${socket.id}" for consumer with id "${consumer_id}" type "${type}" not found`,
                });
            }

            if (isPeerInLobby(peer)) {
                return callback({ error: 'In lobby' });
            }

            const consumer = peer.getConsumer(consumer_id);

            if (!consumer) {
                return callback({ error: `consumer with id "${consumer_id}" type "${type}" not found` });
            }

            const peerInfo = getPeerInfo(peer);

            try {
                await consumer.resume();

                log.debug('Consumer resumed', { consumer_id, type, peerInfo });

                callback('successfully');
            } catch (error) {
                log.warn('Resume consumer', {
                    error: error,
                    peerInfo,
                });
                callback({ error: error.message });
            }
        });

        socket.on('getProducers', (data, callback) => {
            if (!roomExists(socket)) return callback?.({ error: 'Room not found' });

            const { room, peer } = getRoomAndPeer(socket);

            if (isPeerInLobby(peer)) return callback?.({ error: 'In lobby' });

            const { peer_name } = peer || 'undefined';

            log.debug('Get producers', peer_name);

            // send all the current producer to newly joined member (excluding own producers)
            const producerList = room.getProducerListForPeer(socket.id);
            const knownProducerIds = new Set(
                Array.isArray(data?.knownProducerIds)
                    ? data.knownProducerIds
                          .slice(0, producerList.length)
                          .filter((producerId) => typeof producerId === 'string')
                    : []
            );
            const missingProducers = knownProducerIds.size
                ? producerList.filter(({ producer_id }) => !knownProducerIds.has(producer_id))
                : producerList;

            callback ? callback(missingProducers) : socket.emit('newProducers', missingProducers);
        });

        socket.on('getPeerCounts', async ({}, callback) => {
            if (!roomExists(socket)) {
                return callback({ error: 'Room not found' });
            }

            const room = getRoom(socket);

            const peerCounts = room.getPeersCount();

            log.debug('Peer counts', { peerCounts: peerCounts });

            callback({ peerCounts: peerCounts });
        });

        socket.on('cmd', async (dataObject) => {
            // HARDENED: never relay transcription or remote transcription-start commands.
            if (['transcript', 'transcriptionAll', 'geoLocation', 'geoLocationOK', 'geoLocationKO', 'remoteControl', 'remoteControlOK', 'remoteControlKO'].includes(dataObject?.type)) return;
            if (!roomExists(socket)) return;

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }

            log.debug('cmd', data);

            if (!Validator.isValidData(data)) return;

            const room = getRoom(socket);

            const peer = getPeer(socket);

            if (!room || !peer) return;

            switch (data.type) {
                case 'privacy':
                    peer.updatePeerInfo({ type: data.type, status: data.active });
                    break;
                case 'ejectAll':
                    // HARDENED: no participant can terminate another's meeting.
                    return;
                case 'peerAudio':
                    // Keep producer volume to update consumer on join room...
                    if (data.audioProducerId) {
                        peer.updatePeerInfo({ type: data.type, volume: data.volume * 100 });
                    }
                    break;
                default:
                    break;
                //...
            }

            data.broadcast ? room.broadCast(socket.id, 'cmd', data) : room.sendTo(data.peer_id, 'cmd', data);
        });

        socket.on('roomAction', async (dataObject) => {
            if (!roomExists(socket)) return;

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }

            if (!Validator.isValidData(data)) {
                log.warn('Room action invalid data', { peer_id: socket.id, room_id: socket.room_id });
                return;
            }

            log.debug('Room action:', { ...data, password: data.password ? '***' : data.password });

            const isPresenter = isPeerPresenter(socket.room_id, socket.id, data.peer_name, data.peer_uuid);

            const room = getRoom(socket);

            switch (data.action) {
                case 'broadcasting':
                    if (!isPresenter) return;
                    room.setIsBroadcasting(data.room_broadcasting);
                    room.broadCast(socket.id, 'roomAction', {
                        action: data.action,
                        room_broadcasting: data.room_broadcasting,
                    });
                    break;
                case 'lock':
                    if (!isPresenter) return;
                    if (typeof data.password !== 'string' || !data.password) return;
                    if (!room.isLocked()) {
                        room.setLocked(true, data.password);
                        room.broadCast(socket.id, 'roomAction', data.action);
                    }
                    break;
                case 'checkPassword': {
                    // Pre-join check, so the sender is not a room member: throttle guesses per IP + room
                    const ip = getIpSocket(socket);
                    const roomData = {
                        room: null,
                        password: 'KO',
                    };
                    if (room.isLocked() && !RoomPassword.isBlocked(ip, room.id)) {
                        if (RoomPassword.passwordMatches(data.password, room.getPassword())) {
                            RoomPassword.recordSuccess(ip, room.id);
                            // The client must re-send 'join': the password only unlocks admission for this socket
                            socket.roomUnlock = { room_id: room.id, password: room.getPassword() };
                            roomData.password = 'OK';
                        } else {
                            RoomPassword.recordFailure(ip, room.id);
                        }
                    }
                    // The sender is not a room member yet, so reply directly on the socket
                    socket.emit('roomPassword', roomData);
                    break;
                }
                case 'unlock':
                    if (!isPresenter) return;
                    room.setLocked(false);
                    room.broadCast(socket.id, 'roomAction', data.action);
                    break;
                case 'globalLobbyOn':
                    if (!room.isGlobalLobbyEnabled()) return;
                    room.setLobbyEnabled(true);
                    break;
                case 'lobbyOn':
                    if (!isPresenter) return;
                    room.setLobbyEnabled(true);
                    room.broadCast(socket.id, 'roomAction', data.action);
                    break;
                case 'lobbyOff':
                    if (!isPresenter) return;
                    room.setLobbyEnabled(false);
                    room.broadCast(socket.id, 'roomAction', data.action);
                    break;
                case 'joinLockOn':
                    if (!isPresenter) return;
                    room.setJoinLocked(true);
                    room.broadCast(socket.id, 'roomAction', data.action);
                    break;
                case 'joinLockOff':
                    if (!isPresenter) return;
                    room.setJoinLocked(false);
                    room.broadCast(socket.id, 'roomAction', data.action);
                    break;
                case 'hostOnlyRecordingOn':
                    if (!isPresenter) return;
                    room.setHostOnlyRecording(true);
                    room.broadCast(socket.id, 'roomAction', data.action);
                    break;
                case 'hostOnlyRecordingOff':
                    if (!isPresenter) return;
                    room.setHostOnlyRecording(false);
                    room.broadCast(socket.id, 'roomAction', data.action);
                    break;
                case 'isBanned':
                    if (!isPresenter) return;
                    log.debug('The user has been banned from the room due to spamming messages', data);
                    room.addBannedPeer(data.peer_uuid);
                    break;
                default:
                    break;
            }
            log.debug('Room status', {
                broadcasting: room.isBroadcasting(),
                locked: room.isLocked(),
                lobby: room.isLobbyEnabled(),
                joinLocked: room.isJoinLocked(),
                hostOnlyRecording: room.isHostOnlyRecording(),
            });
        });

        socket.on('roomLobby', (dataObject) => {
            if (!roomExists(socket)) return;

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }

            const room = getRoom(socket);

            const peer = room.getPeer(socket.id);
            if (!peer) return;
            const isPresenter = isPeerPresenter(
                socket.room_id,
                socket.id,
                peer.peer_info?.peer_name,
                peer.peer_info?.peer_uuid
            );
            if (!isPresenter) return;

            delete data.peer_avatar;
            data.room = room.toJson();

            log.debug('Room lobby', {
                peer_id: data.peer_id,
                peer_name: data.peer_name,
                peers_id: data.peers_id,
                lobby: data.lobby_status,
                broadcast: data.broadcast,
            });

            const pears_id = data.peers_id ? data.peers_id : [data.peer_id];

            // Also send to all presenters to update lobby UI on there side
            const send_to_pears_id = pears_id.concat(room.getPresenterPeers().map((peer) => peer.id));

            for (const peer_id of send_to_pears_id) {
                room.sendTo(peer_id, 'roomLobby', data);
            }

            if (data.lobby_status === 'accept') {
                for (const peer_id of pears_id) {
                    const peer = room.getPeer(peer_id);
                    if (!peer) {
                        log.warn('Lobby accept skipped - peer not found', {
                            peer_id: peer_id,
                            room_id: room.id,
                        });
                        continue;
                    }
                    if (!peer.peer_lobby) continue;

                    peer.updatePeerInfo({ type: 'lobby', status: false });

                    handleJoinWebHook(room.id, room.getSessionId(), peer.peer_info);
                }
            }
        });

        // ####################################################
        // BREAKOUT ROOMS
        // ####################################################

        socket.on('getBreakoutRoomsInfo', async ({ mainRoom }, callback) => {
            if (!roomExists(socket)) return callback([]);

            const breakoutRooms = [];
            for (const [roomId, room] of roomList) {
                if (roomId.startsWith(mainRoom + '_breakout_')) {
                    const peerNames = [];
                    room.getPeers().forEach((peer) => {
                        if (peer.peer_name) peerNames.push(peer.peer_name);
                    });
                    breakoutRooms.push({
                        room: roomId,
                        peers: room.getPeersCount(),
                        peerNames: peerNames,
                    });
                }
            }
            callback(breakoutRooms);
        });

        socket.on('breakoutRoomBroadcast', async (dataObject) => {
            if (!roomExists(socket)) return;

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }

            log.debug('Breakout room broadcast', data);

            const isPresenter = isPeerPresenter(socket.room_id, socket.id, data.peer_name, data.peer_uuid);

            if (!isPresenter) return;

            const { mainRoom, targetRoom, message } = data;
            if (!message || !mainRoom) return;

            const msgData = {
                peer_name: data.peer_name,
                message: message,
            };

            if (targetRoom) {
                // Send to a specific breakout room
                const room = roomList.get(targetRoom);
                if (room) room.sendToAll('breakoutRoomMessage', msgData);
            } else {
                // Send to all breakout rooms
                for (const [roomId, room] of roomList) {
                    if (roomId.startsWith(mainRoom + '_breakout_')) {
                        room.sendToAll('breakoutRoomMessage', msgData);
                    }
                }
            }
        });

        socket.on('breakoutRoomEnd', async (dataObject) => {
            if (!roomExists(socket)) return;

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }

            log.debug('Breakout room end all', data);

            const isPresenter = isPeerPresenter(socket.room_id, socket.id, data.peer_name, data.peer_uuid);

            if (!isPresenter) return;

            const { mainRoom } = data;
            if (!mainRoom) return;

            // Force all peers in breakout rooms to return to main room
            for (const [roomId, room] of roomList) {
                if (roomId.startsWith(mainRoom + '_breakout_')) {
                    room.sendToAll('breakoutRoomEnd', { mainRoom });
                }
            }
        });

        socket.on('breakoutRoomCountdown', async (dataObject) => {
            if (!roomExists(socket)) return;

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }

            log.debug('Breakout room countdown', data);

            const isPresenter = isPeerPresenter(socket.room_id, socket.id, data.peer_name, data.peer_uuid);

            if (!isPresenter) return;

            const { mainRoom, countdown } = data;
            if (!mainRoom || !countdown) return;

            const seconds = Math.min(Math.max(parseInt(countdown) || 0, 0), 300);

            for (const [roomId, room] of roomList) {
                if (roomId.startsWith(mainRoom + '_breakout_')) {
                    room.sendToAll('breakoutRoomCountdown', { mainRoom, countdown: seconds });
                }
            }
        });

        socket.on('breakoutRoomHelp', async (dataObject) => {
            if (!roomExists(socket)) return;

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }

            log.debug('Breakout room help request', data);

            const { mainRoom, peer_name, breakoutRoom } = data;
            if (!mainRoom || !peer_name || !breakoutRoom) return;

            // Send help request to all peers in the main room (presenter will handle it)
            const room = roomList.get(mainRoom);
            if (room) {
                room.sendToAll('breakoutRoomHelp', {
                    peer_name: peer_name,
                    breakoutRoom: breakoutRoom,
                });
            }
        });

        socket.on('breakoutRoom', async (dataObject) => {
            if (!roomExists(socket)) return;

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }

            log.debug('Breakout room', data);

            const isPresenter = isPeerPresenter(socket.room_id, socket.id, data.peer_name, data.peer_uuid);

            if (!isPresenter) return;

            const room = getRoom(socket);
            if (!room) return;

            // Send breakout room assignment to each assigned peer
            const { assignments, mainRoom } = data;
            if (assignments && Array.isArray(assignments)) {
                for (const assignment of assignments) {
                    const { peerId, breakoutRoom, duration, roomName } = assignment;
                    room.sendTo(peerId, 'breakoutRoom', {
                        action: 'assign',
                        breakoutRoom: breakoutRoom,
                        mainRoom: mainRoom,
                        duration: duration || 'unlimited',
                        roomName: roomName || breakoutRoom,
                    });
                }
            }
        });

        // ####################################################
        // BREAKOUT ROOMS END
        // ####################################################

        socket.on('peerAction', async (dataObject) => {
            if (['noiseOn', 'noiseOff', 'noiseToggle'].includes(dataObject?.action)) return;
            if (dataObject?.action === 'geoLocation') return;
            if (!roomExists(socket)) return;

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }

            log.debug('Peer action', data);

            if (!Validator.isValidData(data)) return;

            const presenterActions = [
                'mute',
                'unmute',
                'hide',
                'unhide',
                'stop',
                'start',
                'noiseOn',
                'noiseOff',
                'noiseToggle',
                'eject',
                'ban',
            ];

            if (presenterActions.some((v) => data.action === v)) {
                const isPresenter = isPeerPresenter(
                    socket.room_id,
                    socket.id,
                    data.from_peer_name,
                    data.from_peer_uuid
                );
                if (!isPresenter) return;
            }

            const room = getRoom(socket);

            if (data.action === 'ban') room.addBannedPeer(data.to_peer_uuid);

            data.broadcast
                ? room.broadCast(data.peer_id, 'peerAction', data)
                : room.sendTo(data.peer_id, 'peerAction', data);
        });

        socket.on('setPresenterRole', () => {
            // HARDENED has no presenter role to delegate.
        });

        socket.on('updatePeerInfo', (dataObject) => {
            if (!roomExists(socket)) return;

            const { room, peer } = getRoomAndPeer(socket);

            if (!peer) return;

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }

            if (!Validator.isValidData(data)) return;

            if (rejectProtectedPeerInfo(data)) return;
            if (data.type === 'recording' && !recordingAllowedIn(socket.room_id)) return;
            data.peer_id = socket.id;
            data.peer_name = peer.peer_name;
            peer.updatePeerInfo(data);

            if (data.broadcast) {
                log.debug('updatePeerInfo broadcast data');
                room.broadCast(socket.id, 'updatePeerInfo', data);
            }
        });

        socket.on('updateRoomNotifications', (dataObject, cb) => {
            if (!roomExists(socket)) return;

            if (config.integrations?.email?.notify !== true) {
                const message =
                    'Email notifications are disabled by the admin. Enable this feature in your self-hosted instance for full functionality.';
                log.debug(message);
                return cb({ error: message });
            }

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }

            if (!Validator.isValidData(data)) return;

            const room = getRoom(socket);

            const isPresenter = isPeerPresenter(socket.room_id, socket.id, data.peer_name, data.peer_uuid);

            if (!isPresenter) return;

            room.updateRoomNotifications(data);

            return cb({ message: true });
        });

        socket.on('updateRoomModerator', (dataObject) => {
            if (!roomExists(socket)) return;

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }

            if (!Validator.isValidData(data)) return;

            const room = getRoom(socket);

            const isPresenter = isPeerPresenter(socket.room_id, socket.id, data.peer_name, data.peer_uuid);

            if (!isPresenter) return;

            const moderator = data.moderator;

            room.updateRoomModerator(moderator);

            switch (moderator.type) {
                case 'video_start_privacy':
                case 'audio_start_muted':
                case 'video_start_hidden':
                case 'noise_suppression_start_off':
                case 'audio_cant_unmute':
                case 'video_cant_unhide':
                case 'screen_cant_share':
                case 'screen_annotations_cant_draw':
                case 'chat_cant_privately':
                case 'chat_cant_publicly':
                case 'chat_cant_chatgpt':
                case 'chat_cant_deep_seek':
                case 'media_cant_sharing':
                case 'polls_cant_create':
                    room.broadCast(socket.id, 'updateRoomModerator', moderator);
                    break;
                default:
                    break;
            }
        });

        socket.on('updateRoomModeratorALL', (dataObject) => {
            if (!roomExists(socket)) return;

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }

            if (!Validator.isValidData(data)) return;

            const room = getRoom(socket);

            const isPresenter = isPeerPresenter(socket.room_id, socket.id, data.peer_name, data.peer_uuid);

            if (!isPresenter) return;

            const moderator = data.moderator;

            room.updateRoomModeratorALL(moderator);

            room.broadCast(socket.id, 'updateRoomModeratorALL', moderator);
        });

        socket.on('followMe', (dataObject) => {
            if (!roomExists(socket)) return;

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }

            if (!Validator.isValidData(data)) return;

            const room = getRoom(socket);

            const isPresenter = isPeerPresenter(socket.room_id, socket.id, data.peer_name, data.peer_uuid);

            if (!isPresenter) return;

            log.debug('Follow me', data);

            switch (data.action) {
                case 'toggle':
                    room.setFollowMe(data.status ? { enabled: true, peerId: null, action: null } : null);
                    break;
                case 'pin':
                case 'focus':
                    room.setFollowMe({ enabled: true, peerId: data.peerId, action: data.action });
                    break;
                case 'unpin':
                case 'unfocus':
                    room.setFollowMe({ enabled: true, peerId: null, action: null });
                    break;
                default:
                    break;
            }

            room.broadCast(socket.id, 'followMe', data);
        });

        socket.on('getRoomInfo', async (_, cb) => {
            if (!roomExists(socket)) {
                return cb({ error: 'Room not found' });
            }

            const { room, peer } = getRoomAndPeer(socket);

            const { peer_name } = peer || 'undefined';

            log.debug('Send Room Info to', peer_name);

            cb(room.toJson());
        });

        require('./ParticipantMessages')(socket, { getRoom, getPeer, securityEvent, checkXSS, isValidFileName });

        socket.on('shareVideoAction', (dataObject) => {
            if (!roomExists(socket)) return;

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }

            if (!Validator.isValidData(data) || !['open', 'close'].includes(data.action)) return;

            if (data.action == 'open' && !isValidHttpURL(data.video_url)) {
                log.debug('Video src not valid', data);
                return;
            }

            const room = getRoom(socket);
            const peer = getPeer(socket);
            if (!room || !peer) return;
            data.peer_name = peer.peer_name;
            delete data.peer_uuid;
            data.from_peer_id = socket.id;

            // Enforce the moderator "everyone can't share media" rule server-side.
            // The presenter is exempt because they own/toggle the rule.
            if (room._moderator && room._moderator.media_cant_sharing) {
                const isPresenter = isPeerPresenter(socket.room_id, socket.id, peer.peer_name, peer.peer_uuid);
                if (!isPresenter) {
                    log.debug('shareVideoAction blocked by moderator rule (media_cant_sharing)', {
                        peer_name: data.peer_name,
                    });
                    return;
                }
            }

            room.updateShareMedia(data);

            data.peer_id == 'all'
                ? room.broadCast(socket.id, 'shareVideoAction', data)
                : room.sendTo(data.peer_id, 'shareVideoAction', data);
        });

        socket.on('whiteboardPanelState', (state) => {
            if (!roomExists(socket)) return;
            const peer = getRoom(socket).getPeer(socket.id);
            if (peer && typeof state?.open === 'boolean') peer.whiteboardOpen = state.open;
        });

        socket.on('requestWhiteboardSnapshot', () => {
            if (!roomExists(socket)) return;
            const room = getRoom(socket);
            if (!room.getPeer(socket.id) || pendingWhiteboardSnapshots.has(socket.id)) return;
            if (whiteboardSnapshotRequested.has(socket.id)) return;
            whiteboardSnapshotRequested.add(socket.id);
            pendingWhiteboardSnapshots.set(socket.id, {
                tried: new Set(), timer: null, sourceId: null, nonce: null, roomId: socket.room_id,
            });
            requestWhiteboardSnapshotFromPeer(socket.id, socket.room_id);
        });

        socket.on('whiteboardSnapshotResponse', (response) => {
            if (!roomExists(socket) || !response || typeof response !== 'object') return;
            const room = getRoom(socket);
            if (!room.getPeer(socket.id)) return;
            const { requesterId, nonce, canvas, panelOpen } = response;
            const pending = pendingWhiteboardSnapshots.get(requesterId);
            if (!pending || pending.sourceId !== socket.id || pending.nonce !== nonce) return;
            if (canvas === null) {
                clearTimeout(pending.timer);
                requestWhiteboardSnapshotFromPeer(requesterId, pending.roomId);
                return;
            }
            if (!room.getPeer(requesterId) || typeof canvas !== 'string' || canvas.length > 2_000_000) return;
            let parsed;
            try {
                parsed = JSON.parse(canvas);
            } catch (_) {
                return;
            }
            if (!parsed || !Array.isArray(parsed.objects)) return;
            let safeCanvas;
            try {
                safeCanvas = Validator.sanitizeWbCanvasJson(checkXSS(parsed));
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }
            if (typeof panelOpen === 'boolean') room.getPeer(socket.id).whiteboardOpen = panelOpen;
            clearTimeout(pending.timer);
            pendingWhiteboardSnapshots.delete(requesterId);
            const openPanel = [...room.getPeers()].some(([id, peer]) => id !== requesterId && peer.whiteboardOpen === true);
            room.sendTo(requesterId, 'whiteboardSnapshot', { canvas: JSON.stringify(safeCanvas), openPanel });
        });

        socket.on('wbCanvasToJson', (dataObject) => {
            if (!roomExists(socket)) return;

            // Security: cap whiteboard payload size. Fabric canvas JSON should comfortably
            // fit in well under 2 MB; anything larger is either accidental (huge embedded
            // images) or an attempt to abuse the broadcast channel as cheap amplification.
            const rawSize =
                typeof dataObject === 'string' ? dataObject.length : dataObject ? JSON.stringify(dataObject).length : 0;
            if (rawSize > 2_000_000) {
                log.debug('wbCanvasToJson blocked: payload too large', { size: rawSize });
                return;
            }

            const room = getRoom(socket);

            // Security: require the sender to be an actual joined peer of the room.
            // Without this a socket that only called `createRoom` (which sets socket.room_id
            // before the "already exists" check) could broadcast whiteboard payloads to all
            // real peers without ever joining the room / appearing in the attendee list.
            const peer = room.getPeer(socket.id);
            if (!peer) {
                log.debug('wbCanvasToJson blocked: sender is not a joined peer', {
                    room_id: socket.room_id,
                    socket_id: socket.id,
                });
                return;
            }

            // Security: when the whiteboard is locked, only the presenter may overwrite
            // the shared canvas. The lock state is server-authoritative and does not
            // depend on the client toggling its local `wbIsLock` flag.
            const isPresenter = isPeerPresenter(
                socket.room_id,
                socket.id,
                peer.peer_info?.peer_name,
                peer.peer_info?.peer_uuid
            );
            if (!isPresenter && room.getWhiteboardLock()) {
                log.debug('wbCanvasToJson blocked: whiteboard is locked and sender is not presenter', {
                    peer_name: peer.peer_info?.peer_name,
                });
                return;
            }

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }

            // Accept embedded raster images only; remote image URLs are never relayed.
            const sanitized = Validator.sanitizeWbCanvasJson(data, ({ src }) => {
                log.debug('wbCanvasToJson dropped unsafe image src', { src });
            });
            if (!sanitized) return;

            // const objLength = bytesToSize(Object.keys(data).length);

            // log.debug('Send Whiteboard canvas JSON', { length: objLength });

            room.broadCast(socket.id, 'wbCanvasToJson', sanitized);
        });

        socket.on('whiteboardObject', (dataObject) => {
            if (!roomExists(socket)) return;

            const room = getRoom(socket);
            const peer = room.getPeer(socket.id);
            if (!peer || !dataObject || typeof dataObject !== 'object') return;

            let rawSize;
            try {
                rawSize = JSON.stringify(dataObject).length;
            } catch (_) {
                return;
            }
            if (rawSize > 2_000_000) return;

            const isPresenter = isPeerPresenter(
                socket.room_id,
                socket.id,
                peer.peer_info?.peer_name,
                peer.peer_info?.peer_uuid
            );
            if (!isPresenter && room.getWhiteboardLock()) return;

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }
            if (!['upsert', 'remove'].includes(data.action)) return;
            if (typeof data.object_id !== 'string' || data.object_id.length > 200) return;

            if (data.action === 'upsert') {
                if (!data.object || typeof data.object !== 'object') return;
                const sanitized = Validator.sanitizeWbCanvasJson({ objects: [data.object] });
                if (sanitized.objects.length !== 1) return;
                data.object = sanitized.objects[0];
                data.object.wbId = data.object_id;
                data.object.wbAuthor = String(peer.peer_info?.peer_name || 'Participant').slice(0, 40);
                data.object.wbAuthorId = socket.id;
            } else {
                delete data.object;
            }

            room.broadCast(socket.id, 'whiteboardObject', data);
        });

        socket.on('whiteboardPointer', (dataObject) => {
            if (!roomExists(socket)) return;

            const room = getRoom(socket);
            if (!room.getWhiteboardParticipantNames()) return;
            const peer = room.getPeer(socket.id);
            if (!peer || !dataObject || typeof dataObject !== 'object') return;

            const now = Date.now();
            if (dataObject.active && now - (socket.lastWhiteboardPointerAt || 0) < 25) return;
            socket.lastWhiteboardPointerAt = now;

            const x = Number(dataObject.x);
            const y = Number(dataObject.y);
            if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 100_000 || Math.abs(y) > 100_000) return;

            const isPresenter = isPeerPresenter(
                socket.room_id,
                socket.id,
                peer.peer_info?.peer_name,
                peer.peer_info?.peer_uuid
            );
            if (!isPresenter && room.getWhiteboardLock()) return;

            room.broadCast(socket.id, 'whiteboardPointer', {
                peer_id: socket.id,
                peer_name: String(peer.peer_info?.peer_name || 'Participant').slice(0, 40),
                x,
                y,
                active: Boolean(dataObject.active),
            });
        });

        socket.on('whiteboardAction', (dataObject) => {
            if (!roomExists(socket)) return;

            const room = getRoom(socket);

            // Security: require the sender to be an actual joined peer of the room
            // (see wbCanvasToJson above for rationale).
            const peer = room.getPeer(socket.id);
            if (!peer) {
                log.debug('whiteboardAction blocked: sender is not a joined peer', {
                    room_id: socket.room_id,
                    socket_id: socket.id,
                });
                return;
            }

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }

            if (!Validator.isValidData(data)) return;

            // Security: whiteboardAction mutates global whiteboard state (clear / undo / redo /
            // bgcolor / lock / unlock) for every other peer. Only the presenter is allowed
            // to trigger these. Verify against server-known peer identity, not client-supplied
            // peer_name / peer_uuid (which are attacker-controlled in the request body).
            const isPresenter = isPeerPresenter(
                socket.room_id,
                socket.id,
                peer.peer_info?.peer_name,
                peer.peer_info?.peer_uuid
            );
            if (!isPresenter) {
                log.debug('whiteboardAction blocked: sender is not presenter', {
                    action: data.action,
                    peer_name: peer.peer_info?.peer_name,
                });
                return;
            }

            // Overwrite the broadcast peer_name with the server-known value so a presenter
            // can't be tricked into proxying an HTML payload supplied in the request body
            // (the client renders `data.peer_name` inside a SweetAlert toast).
            data.peer_name = peer.peer_info?.peer_name || data.peer_name;

            // Track lock state server-side so late-joining peers / future requests are
            // gated even if the presenter never re-toggles the button.
            if (data.action === 'lock') room.setWhiteboardLock(true);
            if (data.action === 'unlock') room.setWhiteboardLock(false);
            if (data.action === 'participantNames') {
                data.status = Boolean(data.status);
                room.setWhiteboardParticipantNames(data.status);
            }

            log.debug('Whiteboard', data);
            room.broadCast(socket.id, 'whiteboardAction', data);
        });

        // Video drawing overlay: relay temporary strokes and persist screen annotations.
        socket.on('videoDrawing', (dataObject) => {
            if (!roomExists(socket)) return;
            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }
            const room = getRoom(socket);
            const peer = room.getPeer(socket.id);
            if (!peer) return;

            if (!room.isScreenProducer(data.producerId)) return;

            const producerOwnerId = room.getProducerOwnerId(data.producerId);
            if (data.type === 'permissions') {
                if (socket.id !== producerOwnerId || typeof data.allowed !== 'boolean') return;
                if (data.allowed) room.videoDrawingPermissions.delete(data.producerId);
                else room.videoDrawingPermissions.set(data.producerId, false);
                const permissions = { type: 'permissions', producerId: data.producerId, allowed: data.allowed };
                socket.emit('videoDrawing', permissions);
                room.broadCast(socket.id, 'videoDrawing', permissions);
                return;
            }
            if (socket.id !== producerOwnerId && room.videoDrawingPermissions?.get(data.producerId) === false) return;
            if (
                room._moderator.screen_annotations_cant_draw &&
                !isPeerPresenter(socket.room_id, socket.id, peer.peer_name, peer.peer_uuid)
            ) {
                return;
            }

            const requestedDrawerId = data.drawerId;
            data.drawerId = socket.id;
            data.peer_name = peer.peer_info?.peer_name || peer.peer_name;

            if (data.type === 'laser') {
                if (
                    !Array.isArray(data.points) ||
                    data.points.length !== 1 ||
                    !data.points.every(
                        (point) =>
                            point &&
                            Number.isFinite(point.x) &&
                            Number.isFinite(point.y) &&
                            point.x >= 0 &&
                            point.x <= 1 &&
                            point.y >= 0 &&
                            point.y <= 1
                    )
                )
                    return;
                room.broadCast(socket.id, 'videoDrawing', {
                    type: 'laser',
                    producerId: data.producerId,
                    drawerId: socket.id,
                    peer_name: data.peer_name,
                    points: data.points,
                    end: Boolean(data.end),
                });
                return;
            }

            if (data.type === 'annotation') {
                const { action, annotationId, producerId } = data;
                const annotations = room.getVideoDrawingAnnotations(producerId);

                if (action === 'clear') {
                    const clearAll = socket.id === producerOwnerId;
                    for (const [id, annotation] of annotations) {
                        if (clearAll || annotation.drawerId === socket.id) annotations.delete(id);
                    }
                    room.broadCast(socket.id, 'videoDrawing', {
                        type: 'annotation',
                        action,
                        producerId,
                        drawerId: socket.id,
                        clearAll,
                    });
                    return;
                }

                const validAnnotationId =
                    typeof annotationId === 'string' && annotationId.length > 0 && annotationId.length <= 100;
                const validPoints =
                    Array.isArray(data.points) &&
                    data.points.length >= 2 &&
                    data.points.length <= 2048 &&
                    data.points.every(
                        (point) =>
                            point &&
                            Number.isFinite(point.x) &&
                            Number.isFinite(point.y) &&
                            point.x >= 0 &&
                            point.x <= 1 &&
                            point.y >= 0 &&
                            point.y <= 1
                    );
                const annotation = annotations.get(annotationId);

                if (action === 'move') {
                    if (
                        !validAnnotationId ||
                        !validPoints ||
                        !annotation ||
                        (socket.id !== annotation.drawerId && socket.id !== producerOwnerId)
                    ) {
                        return;
                    }
                    annotation.points = data.points;
                    room.broadCast(socket.id, 'videoDrawing', {
                        type: 'annotation',
                        action,
                        producerId,
                        annotationId,
                        points: data.points,
                    });
                    return;
                }

                if (action === 'delete') {
                    if (
                        !validAnnotationId ||
                        !annotation ||
                        (socket.id !== annotation.drawerId && socket.id !== producerOwnerId)
                    ) {
                        return;
                    }
                    annotations.delete(annotationId);
                    room.broadCast(socket.id, 'videoDrawing', {
                        type: 'annotation',
                        action,
                        producerId,
                        annotationId,
                    });
                    return;
                }

                const validTool = ['pencil', 'highlighter', 'circle', 'rectangle', 'diamond', 'arrow'].includes(
                    data.tool
                );
                const validColor = typeof data.color === 'string' && /^#[0-9a-f]{6}$/i.test(data.color);
                const validWidth = Number.isFinite(data.width) && data.width >= 0.001 && data.width <= 0.05;
                const restoring = action === 'restore';
                const validRequestedDrawerId =
                    typeof requestedDrawerId === 'string' &&
                    requestedDrawerId.length > 0 &&
                    requestedDrawerId.length <= 100;
                if (
                    (action !== 'create' && !restoring) ||
                    (restoring && (socket.id !== producerOwnerId || !validRequestedDrawerId)) ||
                    !validAnnotationId ||
                    !validTool ||
                    !validColor ||
                    !validWidth ||
                    !validPoints ||
                    annotations.has(annotationId) ||
                    annotations.size >= 500
                ) {
                    return;
                }

                const newAnnotation = {
                    type: 'annotation',
                    action: 'create',
                    producerId,
                    annotationId,
                    drawerId: restoring ? requestedDrawerId : socket.id,
                    peer_name: data.peer_name,
                    tool: data.tool,
                    color: data.color,
                    width: data.width,
                    points: data.points,
                };
                annotations.set(annotationId, newAnnotation);
                room.broadCast(socket.id, 'videoDrawing', newAnnotation);
                return;
            }

            if (data.type === 'text') {
                const { action, annotationId, producerId } = data;
                const annotations = room.getVideoTextAnnotations(producerId);
                const validAnnotationId =
                    typeof annotationId === 'string' && annotationId.length > 0 && annotationId.length <= 100;
                const validPosition =
                    Number.isFinite(data.x) &&
                    Number.isFinite(data.y) &&
                    data.x >= 0 &&
                    data.x <= 1 &&
                    data.y >= 0 &&
                    data.y <= 1;
                const getTextStyle = (fallback = {}) => {
                    const style = {
                        color: data.color ?? fallback.color ?? '#ffffff',
                        fontSize: data.fontSize ?? fallback.fontSize ?? 16,
                        bold: data.bold ?? fallback.bold ?? false,
                        italic: data.italic ?? fallback.italic ?? false,
                        boxWidth: data.boxWidth ?? fallback.boxWidth ?? 0.35,
                        underline: data.underline ?? fallback.underline ?? false,
                        strikethrough: data.strikethrough ?? fallback.strikethrough ?? false,
                        textAlign: data.textAlign ?? fallback.textAlign ?? 'left',
                        backgroundColor: data.backgroundColor ?? fallback.backgroundColor ?? 'transparent',
                        rotation: data.rotation ?? fallback.rotation ?? 0,
                    };
                    return typeof style.color === 'string' &&
                        /^#[0-9a-f]{6}$/i.test(style.color) &&
                        [12, 16, 20, 24, 32].includes(style.fontSize) &&
                        typeof style.bold === 'boolean' &&
                        typeof style.italic === 'boolean' &&
                        Number.isFinite(style.boxWidth) &&
                        style.boxWidth >= 0.15 &&
                        style.boxWidth <= 0.8 &&
                        typeof style.underline === 'boolean' &&
                        typeof style.strikethrough === 'boolean' &&
                        ['left', 'center', 'right'].includes(style.textAlign) &&
                        typeof style.backgroundColor === 'string' &&
                        (style.backgroundColor === 'transparent' || /^#[0-9a-f]{6}$/i.test(style.backgroundColor)) &&
                        [-45, -30, -15, 0, 15, 30, 45].includes(style.rotation)
                        ? style
                        : null;
                };

                if (action === 'create' || action === 'restore') {
                    const restoring = action === 'restore';
                    const textStyle = getTextStyle();
                    const validRequestedDrawerId =
                        typeof requestedDrawerId === 'string' &&
                        requestedDrawerId.length > 0 &&
                        requestedDrawerId.length <= 100;
                    if (
                        (restoring && (socket.id !== producerOwnerId || !validRequestedDrawerId)) ||
                        !validAnnotationId ||
                        typeof data.text !== 'string' ||
                        data.text.length === 0 ||
                        data.text.length > 1000 ||
                        !textStyle ||
                        !validPosition ||
                        annotations.has(annotationId) ||
                        annotations.size >= 200
                    ) {
                        return;
                    }
                    const newAnnotation = {
                        type: 'text',
                        action: 'create',
                        producerId,
                        annotationId,
                        drawerId: restoring ? requestedDrawerId : socket.id,
                        peer_name: data.peer_name,
                        text: data.text,
                        x: data.x,
                        y: data.y,
                        ...textStyle,
                    };
                    annotations.set(annotationId, newAnnotation);
                    room.broadCast(socket.id, 'videoDrawing', newAnnotation);
                    return;
                } else if (action === 'clear') {
                    if (socket.id !== producerOwnerId) return;
                    room.clearVideoTextAnnotations(producerId);
                } else {
                    if (!validAnnotationId) return;
                    const annotation = annotations.get(annotationId);
                    if (!annotation || (socket.id !== annotation.drawerId && socket.id !== producerOwnerId)) return;
                    if (action === 'update') {
                        const textStyle = getTextStyle(annotation);
                        if (
                            typeof data.text !== 'string' ||
                            data.text.length === 0 ||
                            data.text.length > 1000 ||
                            !textStyle
                        ) {
                            return;
                        }
                        Object.assign(annotation, { text: data.text, ...textStyle });
                        Object.assign(data, textStyle);
                    } else if (action === 'move') {
                        if (!validPosition) return;
                        annotation.x = data.x;
                        annotation.y = data.y;
                    } else if (action === 'delete') {
                        annotations.delete(annotationId);
                    } else {
                        return;
                    }
                }
                room.broadCast(socket.id, 'videoDrawing', data);
                return;
            }

            if (data.type !== undefined && data.type !== 'pen') return;
            if (!Array.isArray(data.paths) || data.paths.length === 0 || data.paths.length > 128) return;
            // log.debug('Video drawing', data);
            room.broadCast(socket.id, 'videoDrawing', data);
        });

        socket.on('setVideoOff', (dataObject) => {
            if (!roomExists(socket)) return;

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }

            if (!Validator.isValidData(data)) return;

            log.debug('Video off data', data.peer_name);

            const { room, peer } = getRoomAndPeer(socket);

            // Persist peer_video=false so new participants joining later
            // can correctly see the videoOff tile (e.g. after a VideoAI avatar is stopped)
            if (peer) peer.updatePeerInfo({ type: 'video', status: false });

            room.broadCast(socket.id, 'setVideoOff', data);
        });

        socket.on('recordingAction', async (dataObject) => {
            if (!roomExists(socket)) return;
            if (!recordingAllowedIn(socket.room_id)) return;

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }

            if (!Validator.isValidData(data)) return;

            const room = getRoom(socket);

            // Resolve sender from server-side state — never trust client-supplied identity
            const peer = room.getPeer(socket.id);
            if (!peer) return;

            // If host-only recording is enabled, only the presenter may broadcast recording state
            if (room.isHostOnlyRecording()) {
                const isPresenter = isPeerPresenter(
                    socket.room_id,
                    socket.id,
                    peer.peer_info?.peer_name,
                    peer.peer_info?.peer_uuid
                );
                if (!isPresenter) return;
            }

            // Override client-supplied identity with server-side values to prevent spoofing
            data.peer_name = peer.peer_info?.peer_name;
            data.peer_id = socket.id;

            log.debug('Recording action', data);

            room.broadCast(socket.id, 'recordingAction', data);
        });

        socket.on('refreshParticipantsCount', () => {
            if (!roomExists(socket)) return;

            const room = getRoom(socket);

            const peerCounts = room.getPeersCount();

            const data = {
                room_id: socket.room_id,
                peer_counts: peerCounts,
            };
            log.debug('Refresh Participants count', data);
            room.broadCast(socket.id, 'refreshParticipantsCount', data);
        });

        socket.on('message', (dataObject) => {
            if (!roomExists(socket)) return;

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }

            if (!Validator.isValidData(data)) return;

            const { room, peer } = getRoomAndPeer(socket);

            const { peer_name } = peer || 'undefined';

            const realPeer = data.peer_name === peer_name;

            if (!realPeer) {
                log.warn('Fake message detected', {
                    ip: getIpSocket(socket),
                    realFrom: peer_name,
                    fakeFrom: data.peer_name,
                    msg: data.peer_msg,
                });
                return;
            }

            data.peer_id = socket.id;
            data.peer_name = peer.peer_name;
            data.peer_avatar = peer.peer_avatar || false;
            log.debug('message', { peer_id: socket.id });

            // Enforce moderator chat restrictions server-side
            const isPublicMessage = data.to_peer_id === 'all';
            const isChatGPTMessage = data.to_peer_id === 'ChatGPT';
            const isDeepSeekMessage = data.to_peer_id === 'DeepSeek';
            if (room._moderator) {
                if (isChatGPTMessage && room._moderator.chat_cant_chatgpt) {
                    log.debug('Blocking ChatGPT message: disabled by moderator', { peer_name });
                    return;
                }
                if (isDeepSeekMessage && room._moderator.chat_cant_deep_seek) {
                    log.debug('Blocking DeepSeek message: disabled by moderator', { peer_name });
                    return;
                }
                if (!isChatGPTMessage && !isDeepSeekMessage) {
                    if (isPublicMessage && room._moderator.chat_cant_publicly) {
                        log.debug('Blocking public message: disabled by moderator', { peer_name });
                        return;
                    }
                    if (!isPublicMessage && room._moderator.chat_cant_privately) {
                        log.debug('Blocking private message: disabled by moderator', { peer_name });
                        return;
                    }
                }
            }

            data.to_peer_id == 'all'
                ? room.broadCast(socket.id, 'message', data)
                : room.sendTo(data.to_peer_id, 'message', data);
        });

        socket.on('chatTyping', (dataObject) => {
            if (!roomExists(socket)) return;

            if (config.ui?.buttons?.chat?.chatTyping === false) return;

            if (!dataObject || typeof dataObject.to_peer_id !== 'string' || typeof dataObject.isTyping !== 'boolean') {
                return;
            }

            const { to_peer_id, isTyping } = dataObject;

            if (['ChatGPT', 'DeepSeek'].includes(to_peer_id)) return;

            // Throttle "typing" signals per socket, "stopped" signals are always relayed
            const now = Date.now();
            if (isTyping) {
                if (now - (socket._lastChatTyping || 0) < 1000) return;
                socket._lastChatTyping = now;
            }

            const { room, peer } = getRoomAndPeer(socket);
            if (!room || !peer) return;

            const isPublic = to_peer_id === 'all';

            if (room._moderator) {
                if (isPublic ? room._moderator.chat_cant_publicly : room._moderator.chat_cant_privately) return;
            }

            const data = {
                peer_id: socket.id,
                peer_name: peer.peer_name,
                peer_avatar: peer.peer_avatar || false,
                to_peer_id: isPublic ? 'all' : to_peer_id,
                isTyping,
            };

            isPublic ? room.broadCast(socket.id, 'chatTyping', data) : room.sendTo(to_peer_id, 'chatTyping', data);
        });

        socket.on('chatReaction', (dataObject) => {
            if (!roomExists(socket)) return;
            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }
            if (!Validator.isValidData(data)) return;
            const { room } = getRoomAndPeer(socket);
            room.broadCast(socket.id, 'chatReaction', data);
        });

        socket.on('getChatGPT', async ({ time, room, name, prompt, context }, cb) => {
            if (!roomExists(socket)) {
                return cb({ message: 'Room not found' });
            }

            const roomObj = getRoom(socket);
            if (roomObj && roomObj._moderator && roomObj._moderator.chat_cant_chatgpt) {
                log.debug('Blocking ChatGPT request: disabled by moderator', { name });
                return cb({ message: 'The moderator does not allow you to chat with ChatGPT' });
            }

            if (!config?.integrations?.chatGPT?.enabled) {
                return cb({ message: 'ChatGPT integration is disabled. Please try again later!' });
            }

            // https://platform.openai.com/docs/api-reference/completions/create
            try {
                if (!prompt || !Array.isArray(context)) {
                    throw new Error('Invalid input: Prompt or context is missing or invalid');
                }
                // Add the prompt to the context
                context.push({ role: 'user', content: prompt });

                // Call OpenAI's API to generate response (with retry on transient 5xx errors)
                const MAX_RETRIES = 3;
                let completion;
                for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
                    try {
                        completion = await chatGPT.chat.completions.create({
                            model: config?.integrations?.chatGPT?.model || 'gpt-3.5-turbo',
                            messages: context,
                            max_tokens: config?.integrations?.chatGPT?.max_tokens || 1024,
                            temperature: config?.integrations?.chatGPT?.temperature || 0.7,
                        });
                        break; // success
                    } catch (retryError) {
                        const isTransient = retryError.status >= 500 && retryError.status < 600;
                        if (isTransient && attempt < MAX_RETRIES) {
                            const delay = Math.pow(2, attempt) * 500; // 1s, 2s backoff
                            log.warn(
                                `ChatGPT transient error (attempt ${attempt}/${MAX_RETRIES}), retrying in ${delay}ms`,
                                {
                                    status: retryError.status,
                                    message: retryError.message,
                                }
                            );
                            await new Promise((resolve) => setTimeout(resolve, delay));
                        } else {
                            throw retryError;
                        }
                    }
                }

                // Extract the assistant's response
                const message = completion.choices[0].message.content.trim();
                if (!message) {
                    throw new Error('ChatGPT returned an empty response.');
                }

                // Add response to context
                context.push({ role: 'assistant', content: message });

                // Log the conversation details
                log.debug('ChatGPT Response', {
                    time,
                    room,
                    name,
                    prompt,
                    response: message,
                    context,
                });

                // Callback response to client
                cb({ message, context });
            } catch (error) {
                if (error.name === 'APIError') {
                    log.error('ChatGPT', {
                        name: error.name,
                        status: error.status,
                        message: error.message,
                        code: error.code,
                        type: error.type,
                    });
                    return cb({ message: `ChatGPT API Error: ${error.message}` });
                } else {
                    // Handle general errors
                    log.error('ChatGPT Error', error);
                    cb({ message: `Error: ${error.message}` });
                }
            }
        });

        socket.on('getDeepSeek', async ({ time, room, name, prompt, context }, cb) => {
            if (!roomExists(socket)) {
                return cb({ message: 'Room not found' });
            }

            const roomObj = getRoom(socket);
            if (roomObj && roomObj._moderator && roomObj._moderator.chat_cant_deep_seek) {
                log.debug('Blocking DeepSeek request: disabled by moderator', { name });
                return cb({ message: 'The moderator does not allow you to chat with DeepSeek' });
            }

            if (!config?.integrations?.deepSeek?.enabled) {
                return cb({ message: 'DeepSeek integration is disabled. Please try again later!' });
            }

            try {
                if (!prompt || !Array.isArray(context)) {
                    throw new Error('Invalid input: Prompt or context is missing or invalid.');
                }

                // Add the prompt to the context
                context.push({ role: 'user', content: prompt });

                // Call DeepSeek's API to generate response
                const response = await axios.post(
                    `${config?.integrations?.deepSeek?.basePath}chat/completions`,
                    {
                        model: config?.integrations?.deepSeek?.model || 'deepseek-v4-flash',
                        messages: context,
                        max_tokens: config?.integrations?.deepSeek?.max_tokens || 1024,
                        temperature: config?.integrations?.deepSeek?.temperature || 0.7,
                    },
                    {
                        headers: {
                            Authorization: `Bearer ${config?.integrations?.deepSeek?.apiKey}`,
                            'Content-Type': 'application/json',
                        },
                    }
                );

                // Extract the assistant's response
                // Reasoning models (e.g. deepseek-reasoner) may return text in `reasoning_content`
                const choice = response.data?.choices?.[0];
                const message = (choice?.message?.content || choice?.message?.reasoning_content || '').trim();
                if (!message) {
                    log.warn('DeepSeek empty response', {
                        finishReason: choice?.finish_reason,
                        data: response.data,
                    });
                    throw new Error('DeepSeek returned an empty response.');
                }

                // Add response to context
                context.push({ role: 'assistant', content: message });

                // Log the conversation details
                log.debug('DeepSeek Response', {
                    time,
                    room,
                    name,
                    prompt,
                    response: message,
                    context,
                });

                // Send the response back to the client
                cb({ message, context });
            } catch (error) {
                // Handle API-specific errors
                if (error.response) {
                    log.error('DeepSeek API Error', {
                        status: error.response.status,
                        data: error.response.data,
                    });
                    return cb({ message: `DeepSeek API Error: ${error.response.data?.message || error.message}` });
                }

                // Handle general errors
                log.error('DeepSeek Error', error);
                cb({ message: `Error: ${error.message}` });
            }
        });

        // https://platform.openai.com/docs/api-reference/audio/createTranscription
        // Reject Whisper transcription without contacting a backend.
        socket.on('getWhisperTranscription', (_data, cb) => {
            // HARDENED: reject before decoding audio or contacting a backend.
            if (typeof cb === 'function') cb({ error: 'Transcription is disabled in HARDENED' });
        });

        socket.on('talkToOpenAI', async ({ text, context }, cb) => {
            if (!roomExists(socket)) return;

            if (!config?.integrations?.videoAI?.enabled) return cb({ error: 'Video AI seems disabled, try later!' });

            try {
                const systemLimit = config?.integrations?.videoAI?.systemLimit;
                const arr = {
                    messages: [...context, { role: 'system', content: systemLimit }, { role: 'user', content: text }],
                    model: 'gpt-3.5-turbo',
                };
                const MAX_RETRIES = 3;
                let chatCompletion;
                for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
                    try {
                        chatCompletion = await chatGPT.chat.completions.create(arr);
                        break; // success
                    } catch (retryError) {
                        const isTransient = retryError.status >= 500 && retryError.status < 600;
                        if (isTransient && attempt < MAX_RETRIES) {
                            const delay = Math.pow(2, attempt) * 500; // 1s, 2s backoff
                            log.warn(
                                `talkToOpenAI transient error (attempt ${attempt}/${MAX_RETRIES}), retrying in ${delay}ms`,
                                {
                                    status: retryError.status,
                                    message: retryError.message,
                                }
                            );
                            await new Promise((resolve) => setTimeout(resolve, delay));
                        } else {
                            throw retryError;
                        }
                    }
                }
                const chatText = chatCompletion.choices[0].message.content;
                context.push({ role: 'system', content: chatText });
                context.push({ role: 'assistant', content: chatText });

                const data = { response: chatText, context: context };

                log.debug('talkToOpenAI', data);

                cb(data);
            } catch (error) {
                log.error('talkToOpenAI', error.response?.data || error.message);
                cb({
                    error:
                        error.response?.data?.message ||
                        (error.response?.status === 500 ? 'Internal server error' : error.message),
                });
            }
        });

        socket.on('getRTMP', async ({}, cb) => {
            if (!roomExists(socket)) return;

            const room = getRoom(socket);

            const rtmpFiles = await room.getRTMP(rtmpDir);

            cb(rtmpFiles);
        });

        socket.on('startRTMP', async (dataObject, cb) => {
            if (!roomExists(socket)) return;

            const totalActive = getRtmpTotalActiveStreamsCount();
            if (rtmpCfg && totalActive >= rtmpCfg.maxStreams) {
                log.warn('RTMP max streams reached', { total: totalActive, maxStreams: rtmpCfg.maxStreams });
                return cb(false);
            }

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }

            if (!Validator.isValidData(data)) return cb(false);

            const { peer_name, peer_uuid, file } = data;
            const isPresenter = isPeerPresenter(socket.room_id, socket.id, peer_name, peer_uuid);
            if (!isPresenter) return cb(false);

            const room = getRoom(socket);

            const DEFAULT_HOST = 'localhost';
            const host = config?.ngrok?.enabled
                ? DEFAULT_HOST
                : socket?.handshake?.headers?.host?.split(':')[0] || DEFAULT_HOST;

            const customRtmpUrl = data.customRtmpUrl || null;

            const rtmp = await room.startRTMP(socket.id, room, host, 1935, `${rtmpDir}/${file}`, customRtmpUrl);

            log.debug('startRTMP - rtmpTotalActiveStreamsCount ---->', getRtmpTotalActiveStreamsCount());

            cb(rtmp);
        });

        socket.on('stopRTMP', async () => {
            if (!roomExists(socket)) return;

            const room = getRoom(socket);

            const peer = room.getPeer(socket.id);
            if (!peer) return;
            const isPresenter = isPeerPresenter(
                socket.room_id,
                socket.id,
                peer.peer_info?.peer_name,
                peer.peer_info?.peer_uuid
            );
            if (!isPresenter) return;

            await room.stopRTMP();

            log.debug('stopRTMP - rtmpTotalActiveStreamsCount ---->', getRtmpTotalActiveStreamsCount());
        });

        socket.on('endOrErrorRTMP', async () => {
            if (!roomExists(socket)) return;

            log.debug('endRTMP - rtmpTotalActiveStreamsCount ---->', getRtmpTotalActiveStreamsCount());
        });

        socket.on('startRTMPfromURL', async (dataObject, cb) => {
            if (!roomExists(socket)) return;

            const totalActive = getRtmpTotalActiveStreamsCount();
            if (rtmpCfg && totalActive >= rtmpCfg.maxStreams) {
                log.warn('RTMP max streams reached', { total: totalActive, maxStreams: rtmpCfg.maxStreams });
                return cb(false);
            }

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }

            if (!Validator.isValidData(data)) return cb(false);

            const { peer_name, peer_uuid, inputVideoURL } = data;
            const isPresenter = isPeerPresenter(socket.room_id, socket.id, peer_name, peer_uuid);
            if (!isPresenter) return cb(false);

            const room = getRoom(socket);

            const DEFAULT_HOST = 'localhost';
            const host = config?.integrations?.ngrok?.enabled
                ? DEFAULT_HOST
                : socket?.handshake?.headers?.host?.split(':')[0] || DEFAULT_HOST;

            const customRtmpUrl = data.customRtmpUrl || null;

            const rtmp = await room.startRTMPfromURL(socket.id, room, host, 1935, inputVideoURL, customRtmpUrl);

            log.debug('startRTMPfromURL - rtmpTotalActiveStreamsCount ---->', getRtmpTotalActiveStreamsCount());

            cb(rtmp);
        });

        socket.on('stopRTMPfromURL', async () => {
            if (!roomExists(socket)) return;

            const room = getRoom(socket);

            const peer = room.getPeer(socket.id);
            if (!peer) return;
            const isPresenter = isPeerPresenter(
                socket.room_id,
                socket.id,
                peer.peer_info?.peer_name,
                peer.peer_info?.peer_uuid
            );
            if (!isPresenter) return;

            await room.stopRTMPfromURL();

            log.debug('stopRTMPfromURL - rtmpTotalActiveStreamsCount ---->', getRtmpTotalActiveStreamsCount());
        });

        socket.on('endOrErrorRTMPfromURL', async () => {
            if (!roomExists(socket)) return;

            log.debug('endRTMPfromURL - rtmpTotalActiveStreamsCount ---->', getRtmpTotalActiveStreamsCount());
        });

        socket.on('createPoll', (dataObject) => {
            if (!roomExists(socket)) return;

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }

            if (!Validator.isValidData(data) || typeof data.question !== 'string' ||
                !Array.isArray(data.options) || data.options.length === 0 ||
                !data.options.every((option) => typeof option === 'string')) {
                securityEvent('socket_event_rejected', socket, 'invalid_poll');
                return;
            }

            const { question, options } = data;

            const room = getRoom(socket);

            // Enforce the moderator "only presenter can create/edit/delete polls" rule server-side.
            if (room._moderator && room._moderator.polls_cant_create) {
                const peer = room.getPeer(socket.id);
                const isPresenter = isPeerPresenter(
                    socket.room_id,
                    socket.id,
                    peer?.peer_info?.peer_name,
                    peer?.peer_info?.peer_uuid
                );
                if (!isPresenter) {
                    log.debug('createPoll blocked by moderator rule (polls_cant_create)', {
                        peer_name: peer?.peer_info?.peer_name,
                    });
                    return;
                }
            }

            const newPoll = {
                question: question,
                options: options,
                voters: new Map(),
            };

            const roomPolls = room.getPolls();

            roomPolls.push(newPoll);
            room.sendToAll('updatePolls', room.convertPolls(roomPolls));
            log.debug('[Poll] createPoll', roomPolls);
        });

        socket.on('vote', (dataObject) => {
            if (!roomExists(socket)) return;

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }

            if (!Validator.isValidData(data)) {
                securityEvent('socket_event_rejected', socket, 'invalid_poll');
                return;
            }

            const { room, peer } = getRoomAndPeer(socket);

            const { peer_name } = peer || socket.id;

            const roomPolls = room.getPolls();

            if (!Validator.isValidArrayIndex(data.pollIndex, roomPolls)) {
                securityEvent('socket_event_rejected', socket, 'invalid_poll');
                return;
            }
            const poll = roomPolls[data.pollIndex];
            if (!poll || !(poll.voters instanceof Map) || typeof data.option !== 'string' ||
                !Array.isArray(poll.options) || !poll.options.includes(data.option)) {
                securityEvent('socket_event_rejected', socket, 'invalid_poll');
                return;
            }
            if (poll) {
                poll.voters.set(peer_name, data.option);
                room.sendToAll('updatePolls', room.convertPolls(roomPolls));
                log.debug('[Poll] vote', roomPolls);
            }
        });

        socket.on('updatePoll', () => {
            if (!roomExists(socket)) return;

            const room = getRoom(socket);

            const roomPolls = room.getPolls();

            if (roomPolls.length > 0) {
                room.sendToAll('updatePolls', room.convertPolls(roomPolls));
                log.debug('[Poll] updatePoll', roomPolls);
            }
        });

        socket.on('editPoll', (dataObject) => {
            if (!roomExists(socket)) return;

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }

            if (!Validator.isValidData(data) || typeof data.question !== 'string' ||
                !Array.isArray(data.options) || data.options.length === 0 ||
                !data.options.every((option) => typeof option === 'string')) {
                securityEvent('socket_event_rejected', socket, 'invalid_poll');
                return;
            }

            const { index, question, options } = data;

            const room = getRoom(socket);

            // Enforce the moderator "only presenter can create/edit/delete polls" rule server-side.
            if (room._moderator && room._moderator.polls_cant_create) {
                const peer = room.getPeer(socket.id);
                const isPresenter = isPeerPresenter(
                    socket.room_id,
                    socket.id,
                    peer?.peer_info?.peer_name,
                    peer?.peer_info?.peer_uuid
                );
                if (!isPresenter) {
                    log.debug('editPoll blocked by moderator rule (polls_cant_create)', {
                        peer_name: peer?.peer_info?.peer_name,
                    });
                    return;
                }
            }

            const roomPolls = room.getPolls();

            if (!Validator.isValidArrayIndex(index, roomPolls) || !roomPolls[index] ||
                !(roomPolls[index].voters instanceof Map)) {
                securityEvent('socket_event_rejected', socket, 'invalid_poll');
                return;
            }
            if (roomPolls[index]) {
                roomPolls[index].question = question;
                roomPolls[index].options = options;
                room.sendToAll('updatePolls', roomPolls);
                log.debug('[Poll] editPoll', roomPolls);
            }
        });

        socket.on('deletePoll', async (dataObject) => {
            if (!roomExists(socket)) return;

            let data;
            try {
                data = checkXSS(dataObject);
            } catch {
                securityEvent('socket_event_rejected', socket, 'sanitization_failed');
                return;
            }
            if (!Validator.isValidData(data)) {
                securityEvent('socket_event_rejected', socket, 'invalid_poll');
                return;
            }
            const { index, peer_name, peer_uuid } = data;

            const room = getRoom(socket);

            // Enforce the moderator "only presenter can create/edit/delete polls" rule server-side.
            if (room._moderator && room._moderator.polls_cant_create) {
                const isPresenter = isPeerPresenter(socket.room_id, socket.id, peer_name, peer_uuid);
                if (!isPresenter) {
                    log.debug('deletePoll blocked by moderator rule (polls_cant_create)', { peer_name });
                    return;
                }
            }

            const roomPolls = room.getPolls();

            if (!Validator.isValidArrayIndex(index, roomPolls) || !roomPolls[index] ||
                !(roomPolls[index].voters instanceof Map)) {
                securityEvent('socket_event_rejected', socket, 'invalid_poll');
                return;
            }
            if (roomPolls[index]) {
                roomPolls.splice(index, 1);
                room.sendToAll('updatePolls', roomPolls);
                log.debug('[Poll] deletePoll', roomPolls);
            }
        });

        // Room collaborative editor

        // File/editor authorization lives in ParticipantMessages above.

        socket.on('disconnect', (reason) => {
            meetingAccess.leave(socket, isShuttingDown ? 'shutdown' : 'disconnect');
            releaseWhiteboardSnapshotSocket(socket.id);
            if (!roomExists(socket)) {
                // Clean up socket listeners even if room doesn't exist
                for (const event of socket.eventNames()) {
                    if (event !== 'error') socket.removeAllListeners(event);
                }
                return;
            }

            const { room, peer } = getRoomAndPeer(socket);

            const { peer_name, peer_uuid } = peer || {};

            const isPresenter = isPeerPresenter(socket.room_id, socket.id, peer_name, peer_uuid);

            log.debug('[Disconnect] - peer name', { peer_name, reason });

            if (webhook.enabled && peer) {
                const data = {
                    timestamp: log.getDateTime(false),
                    room_id: socket.room_id,
                    session_id: room?.getSessionId ? room.getSessionId() : undefined,
                    peer: peer?.peer_info,
                    reason: reason,
                };
                // Trigger a POST request when a user disconnects
                axios
                    .post(webhook.url, { event: 'disconnect', data }, { timeout: 5000 })
                    .then((response) => log.debug('Disconnect event tracked:', response.data))
                    .catch((error) => log.error('Error tracking disconnect event:', error.message));
            }

            room.removePeer(socket.id);

            // Sockets that never joined (e.g. rejected by a lock) are not announced to the room
            if (peer) room.broadCast(socket.id, 'removeMe', removeMeData(room, peer_name, isPresenter));

            // Notify main room when a peer leaves a breakout room
            if (peer && socket.room_id.includes('_breakout_')) {
                notifyMainRoomBreakoutCountChanged(socket.room_id);
            }

            // Clean up this peer's presenter entry immediately
            if (socket.room_id in presenters && socket.id in presenters[socket.room_id]) {
                delete presenters[socket.room_id][socket.id];
            }

            const fallbackPresenter = assignFallbackPresenter(
                socket.room_id,
                room,
                presenters,
                hostCfg?.presenters?.join_first
            );
            if (fallbackPresenter) {
                log.debug('[Disconnect] - assigned fallback presenter', {
                    room_id: socket.room_id,
                    peer_id: fallbackPresenter.id,
                    peer_name: fallbackPresenter.peer_name,
                });
            }

            if (room.getPeersCount() === 0) {
                //
                stopRTMPActiveStreams(isPresenter, room);

                roomList.delete(socket.room_id);

                delete presenters[socket.room_id];

                log.debug('[Disconnect] - Last peer - current presenters grouped by roomId', presenters);

                const activeRooms = getActiveRooms();

                log.debug('[Disconnect] - Last peer - current active rooms', activeRooms);

                const activeStreams = getRTMPActiveStreams();

                log.debug('[Disconnect] - Last peer - current active RTMP streams', activeStreams);
            }

            removeIP(socket);

            socket.room_id = null;

            // Socket.IO dispatches middleware errors on nextTick. Keep the error
            // listener until this socket is collected so queued errors stay handled.
            for (const event of socket.eventNames()) {
                if (event !== 'error') socket.removeAllListeners(event);
            }
        });

        socket.on('exitRoom', (_, callback) => {
            releaseWhiteboardSnapshotSocket(socket.id);
            if (!roomExists(socket)) {
                return callback({
                    error: 'Not currently in a room',
                });
            }

            const { room, peer } = getRoomAndPeer(socket);

            const { peer_name, peer_uuid } = peer || {};

            const isPresenter = isPeerPresenter(socket.room_id, socket.id, peer_name, peer_uuid);

            log.debug('Exit room', peer_name);

            if (webhook.enabled) {
                const data = {
                    timestamp: log.getDateTime(false),
                    room_id: socket.room_id,
                    session_id: room?.getSessionId ? room.getSessionId() : undefined,
                    peer: peer?.peer_info,
                };
                // Trigger a POST request when a user exits
                axios
                    .post(webhook.url, { event: 'exit', data }, { timeout: 5000 })
                    .then((response) => log.debug('ExitRoom event tracked:', response.data))
                    .catch((error) => log.error('Error tracking exitRoom event:', error.message));
            }

            room.removePeer(socket.id);
            meetingAccess.leave(socket, 'leave');
            socket.authenticatedMeeting = false;

            room.broadCast(socket.id, 'removeMe', removeMeData(room, peer_name, isPresenter));

            // Clean up this peer's presenter entry immediately
            if (socket.room_id in presenters && socket.id in presenters[socket.room_id]) {
                delete presenters[socket.room_id][socket.id];
            }

            const fallbackPresenter = assignFallbackPresenter(
                socket.room_id,
                room,
                presenters,
                hostCfg?.presenters?.join_first
            );
            if (fallbackPresenter) {
                log.debug('[REMOVE ME] - assigned fallback presenter', {
                    room_id: socket.room_id,
                    peer_id: fallbackPresenter.id,
                    peer_name: fallbackPresenter.peer_name,
                });
            }

            if (room.getPeersCount() === 0) {
                //
                stopRTMPActiveStreams(isPresenter, room);

                roomList.delete(socket.room_id);

                delete presenters[socket.room_id];

                log.debug('[REMOVE ME] - Last peer - current presenters grouped by roomId', presenters);

                const activeRooms = getActiveRooms();

                log.debug('[REMOVE ME] - Last peer - current active rooms', activeRooms);

                const activeStreams = getRTMPActiveStreams();

                log.debug('[REMOVE ME] - Last peer - current active RTMP streams', activeStreams);
            }

            removeIP(socket);

            socket.room_id = null;

            callback('Successfully exited room');
        });

        // Helpers

        async function handleJoinWebHook(room_id, session_id, peer_info) {
            // handle WebHook
            if (webhook.enabled) {
                // Trigger a POST request when a user joins
                const data = {
                    timestamp: log.getDateTime(false),
                    room_id,
                    session_id,
                    peer_info,
                };

                axios
                    .post(webhook.url, { event: 'join', data }, { timeout: 5000 })
                    .then((response) => log.debug('Join event tracked:', response.data))
                    .catch((error) => log.error('Error tracking join event:', error.message));
            }
        }

        function getRoomAndPeer(socket) {
            const room = getRoom(socket);

            const peer = getPeer(socket);

            return { room, peer };
        }

        function getRoom(socket) {
            return roomList.get(socket.room_id) || null;
        }

        function getPeer(socket) {
            const room = getRoom(socket); // Reusing getRoom to retrieve the room

            return room?.getPeer ? room.getPeer(socket.id) || null : null;
        }

        function roomExists(socket) {
            return roomList.has(socket.room_id);
        }

        // Security: true only if this socket proved the current room password via checkPassword
        function isSocketUnlocked(socket, room) {
            const unlock = socket.roomUnlock;
            return Boolean(
                unlock &&
                unlock.room_id === room.id &&
                RoomPassword.passwordMatches(unlock.password, room.getPassword())
            );
        }

        // Client events must never change admission or role state, including
        // events such as producerClosed that also update peer metadata.
        function rejectProtectedPeerInfo(data) {
            if (data?.type !== 'lobby' && data?.type !== 'presenter') return false;
            securityEvent('socket_event_rejected', socket, 'protected_peer_info');
            return true;
        }

        // Security: block lobby-waiting peers from WebRTC/media handlers.
        function isPeerInLobby(peer) {
            return Boolean(peer && peer.peer_lobby === true);
        }

        function getPeerInfo(peer) {
            if (!peer || !peer.peer_info) {
                return {
                    peer_name: peer?.peer_name || 'Unknown',
                    isDesktop: false,
                    os: 'Unknown',
                    browser: 'Unknown',
                };
            }

            const { peer_name, peer_info } = peer;
            const { is_desktop_device, os_name, os_version, browser_name, browser_version } = peer_info;

            return {
                peer_name: peer_name || 'Unknown',
                isDesktop: Boolean(is_desktop_device),
                os: os_name && os_version ? `${os_name} ${os_version}` : os_name || 'Unknown',
                browser:
                    browser_name && browser_version ? `${browser_name} ${browser_version}` : browser_name || 'Unknown',
            };
        }

        function isValidFileName(fileName) {
            const invalidChars = /[\\\/\?\*\|:"<>]/;
            return !invalidChars.test(fileName);
        }

        function isValidHttpURL(input) {
            try {
                const url = new URL(input);
                return url.protocol === 'http:' || url.protocol === 'https:';
            } catch (_) {
                return false;
            }
        }

        function removeMeData(room, peerName, isPresenter) {
            const roomId = room && socket.room_id;
            const peerCounts = room && room.getPeersCount();
            const data = {
                room_id: roomId,
                peer_id: socket.id,
                peer_name: peerName,
                peer_counts: peerCounts,
                isPresenter: isPresenter,
            };
            log.debug('Peer removed from the room', data);
            return data;
        }

        function notifyMainRoomBreakoutCountChanged(breakoutRoomId) {
            const mainRoomId = breakoutRoomId.split('_breakout_')[0];
            const mainRoom = roomList.get(mainRoomId);
            if (mainRoom) {
                mainRoom.sendToAll('breakoutRoomCountsChanged', { breakoutRoom: breakoutRoomId });
            }
        }
    });

    function generateRTMPUrl(baseURL, streamPath, secretKey, expirationHours = 4) {
        const currentTime = Math.floor(Date.now() / 1000);
        const expirationTime = currentTime + expirationHours * 3600;
        const hashValue = nodeCrypto.createHash('md5').update(`${streamPath}-${expirationTime}-${secretKey}`).digest('hex');
        const rtmpUrl = `${baseURL}${streamPath}?sign=${expirationTime}-${hashValue}`;

        log.debug('generateRTMPUrl', {
            currentTime,
            expirationTime,
            hashValue,
            rtmpUrl,
        });

        return rtmpUrl;
    }

    function getRTMPActiveStreams() {
        return {
            rtmpTotalActiveStreamsCount: getRtmpTotalActiveStreamsCount(),
        };
    }

    function stopRTMPActiveStreams(isPresenter, room) {
        // When the room is closing (last peer), clean up regardless of presenter status
        const forceCleanup = room.getPeersCount() === 0;

        if (isPresenter || forceCleanup) {
            if (room.isRtmpFileStreamerActive()) {
                room.stopRTMP();
                log.debug(
                    'stopRTMPActiveStreams - file stream stopped, rtmpTotalActiveStreamsCount',
                    getRtmpTotalActiveStreamsCount()
                );
            }
            if (room.isRtmpUrlStreamerActive()) {
                room.stopRTMPfromURL();
                log.debug(
                    'stopRTMPActiveStreams - URL stream stopped, rtmpTotalActiveStreamsCount',
                    getRtmpTotalActiveStreamsCount()
                );
            }
        }
    }

    function bytesToSize(bytes) {
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        if (bytes == 0) return '0 Byte';
        const i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)));
        return Math.round(bytes / Math.pow(1024, i), 2) + ' ' + sizes[i];
    }

    function clone(value) {
        if (value === undefined) return undefined;
        if (Number.isNaN(value)) return NaN;
        if (typeof structuredClone === 'function') return structuredClone(value);
        return JSON.parse(JSON.stringify(value));
    }

    function isPeerPresenter() {
        // Kaigi has no participant with authority over another participant.
        return false;
    }

    async function authenticateIdentity(username, password, context = {}) {
        const matches = hostCfg.users.filter((user) => user.username === username);
        if (matches.length) {
            if (matches.length !== 1 || !Validator.isValidPassword(password) || matches[0].password !== password) return null;
            const user = matches[0];
            return { username: user.username, displayName: user.displayname || user.username, source: 'local', rooms: user.allowed_rooms || ['*'] };
        }
        if (ldapBackend) {
            const identity = await ldapBackend.authenticate(username, password, context);
            if (!Array.isArray(identity.rooms) || !identity.rooms.length) {
                const error = new Error('LDAP credentials were verified, but login is denied because no meetings are authorized.');
                error.code = 'NO_MEETING_GRANTS';
                throw error;
            }
            // An LDAP alias must not impersonate a canonical local username.
            if (hostCfg.users.some((user) => user.username === identity.username)) return null;
            const localMaxAge = authSessionCfg.maxAgeMs;
            return { ...identity, source: 'ldap', maxAgeMs: localMaxAge > 0 ? Math.min(localMaxAge, ldapBackend.maxAgeMs) : ldapBackend.maxAgeMs };
        }
        if (!(await isAuthPeer(username, password))) return null;
        const rooms = await getUserAllowedRooms(username, password);
        if (!Array.isArray(rooms) || !rooms.every((room) => typeof room === 'string')) return null;
        return { username, displayName: username, source: 'http', rooms };
    }

    function authenticatedSession(token) {
        const { username, sessionId } = decodeToken(token);
        const session = requireAuthSession(sessionId);
        if (session.username !== username) throw new Error('Session identity mismatch');
        if (session.source === 'local' && !hostCfg.users.some((user) => user.username === username)) throw new Error('Local account removed');
        return session;
    }

    async function sessionAllowsRoom(session, roomId) {
        return (await meetingAccess.check(session, roomId)).allowed;
    }

    async function localSessionMeetings(session) {
        if (session.source === 'http') return session.rooms;
        const user = session.source === 'local' ? hostCfg.users.find(user => user.username === session.username) : null;
        if (session.source === 'local' && !user) return [];
        return user ? (user.allowed_rooms || ['*']) : session.rooms;
    }

    async function localSessionAllowsRoom(session, roomId) {
        if (session.source === 'http') return isRoomAllowedForUser('[session]', session.username, roomId);
        const user = session.source === 'local' ? hostCfg.users.find((user) => user.username === session.username) : null;
        const rooms = user ? (user.allowed_rooms || ['*']) : session.rooms;
        const allowed = Array.isArray(rooms) && ((session.source === 'local' && rooms.includes('*')) || rooms.includes(roomId));
        if (session.source === 'ldap') log[allowed ? 'info' : 'warn']('LDAP meeting access decision', { loginName: session.username, ip: session.ip, meeting: roomId, allowed, meetings: rooms });
        return allowed;
    }

    async function isAuthPeer(username, password) {
        if (!Validator.isValidPassword(password)) {
            return false;
        }

        if (hostCfg.users_from_db && hostCfg.users_api_endpoint) {
            try {
                // Using either email or username, as the username can also be an email here.
                const response = await axios.post(
                    hostCfg.users_api_endpoint,
                    {
                        email: username,
                        username: username,
                        password: password,
                        api_secret_key: hostCfg.users_api_secret_key,
                    },
                    {
                        timeout: 5000, // Timeout set to 5 seconds (5000 milliseconds)
                    }
                );
                return response.data && response.data.message === true;
            } catch (error) {
                log.error('AXIOS isAuthPeer error', error.message);
                return false;
            }
        } else {
            return (
                hostCfg.users && hostCfg.users.some((user) => user.username === username && user.password === password)
            );
        }
    }

    function getActiveRooms() {
        const roomIds = Array.from(roomList.keys());
        const roomPeersArray = roomIds.map((roomId) => {
            const room = roomList.get(roomId);
            const peerCount = (room && room.getPeersCount()) || 0;
            const broadcasting = (room && room.isBroadcasting()) || false;
            return {
                room: roomId,
                broadcasting: broadcasting,
                peers: peerCount,
            };
        });
        return roomPeersArray;
    }

    function isAllowedRoomAccess(logMessage, req, hostCfg, roomList, roomId) {
        const OIDCUserAuthenticated = OIDC.enabled && req.oidc.isAuthenticated();
        const hostUserAuthenticated = hostCfg.protected && hostCfg.authenticated;
        const roomExist = roomList.has(roomId);
        const roomCount = roomList.size;
        const OIDCAllowRoomCreationForAuthUsers = OIDC.allow_rooms_creation_for_auth_users;

        const allowRoomAccess =
            (!hostCfg.protected && !OIDC.enabled) || // Default open access
            (OIDCUserAuthenticated && roomExist) || // OIDC auth & room exists
            (hostUserAuthenticated && roomExist) || // Host login auth & room exists
            ((OIDCUserAuthenticated || hostUserAuthenticated) && roomCount === 0) || // First room creation
            (OIDCUserAuthenticated && OIDCAllowRoomCreationForAuthUsers) || // Allow room creation if authenticated via OIDC
            roomExist; // Fallback: allow anyone if room exists

        log.debug(logMessage, {
            OIDCUserAuthenticated,
            hostUserAuthenticated,
            roomExist,
            roomCount,
            extraInfo: {
                roomId,
                OIDCUserEnabled: OIDC.enabled,
                hostProtected: hostCfg.protected,
                hostAuthenticated: hostCfg.authenticated,
                OIDCAllowRoomCreationForAuthUsers,
            },
            allowRoomAccess,
        });

        return allowRoomAccess;
    }

    // With OIDC enabled, the `name` query param is self-asserted and must never grant room access
    function isDirectJoinAllowed(allowRoomAccess, roomAllowedForUser) {
        return allowRoomAccess || (!OIDC.enabled && roomAllowedForUser);
    }

    async function roomExistsForUser(room) {
        if (hostCfg.protected || hostCfg.user_auth) {
            // Check if passed room exists
            if (hostCfg.users_from_db && hostCfg.api_room_exists) {
                try {
                    const response = await axios.post(
                        hostCfg.api_room_exists,
                        {
                            room: room,
                            api_secret_key: hostCfg.users_api_secret_key,
                        },
                        {
                            timeout: 5000, // Timeout set to 5 seconds (5000 milliseconds)
                        }
                    );
                    log.debug('AXIOS roomExistsForUser', { room: room, exists: true });
                    return response.data && response.data.message === true;
                } catch (error) {
                    log.error('AXIOS roomExistsForUser error', error.message);
                    return false;
                }
            }
        }
    }

    async function getUserAllowedRooms(username, password) {
        // Gel user allowed rooms from db...
        if (hostCfg.protected && hostCfg.users_from_db && hostCfg.users_api_rooms_allowed) {
            try {
                // Using either email or username, as the username can also be an email here.
                const response = await axios.post(
                    hostCfg.users_api_rooms_allowed,
                    {
                        email: username,
                        username: username,
                        password: password,
                        api_secret_key: hostCfg.users_api_secret_key,
                    },
                    {
                        timeout: 5000, // Timeout set to 5 seconds (5000 milliseconds)
                    }
                );
                const allowedRooms = response.data ? response.data.message : {};
                log.debug('AXIOS getUserAllowedRooms', allowedRooms);
                return allowedRooms;
            } catch (error) {
                log.error('AXIOS getUserAllowedRooms error', error.message);
                return {};
            }
        }

        // Get allowed rooms for user from config.js file
        if (hostCfg.protected && !hostCfg.users_from_db) {
            const isOIDCEnabled = config?.security?.oidc?.enabled;

            const user = hostCfg.users.find((user) => user.displayname === username || user.username === username);

            if (!isOIDCEnabled && !user) {
                log.debug('getUserAllowedRooms - user not found', username);
                return false;
            }
            log.debug('CONFIG getUserAllowedRooms', user.allowed_rooms);
            return user.allowed_rooms;
        }

        log.debug('getUserAllowedRooms *');
        return ['*'];
    }

    async function isRoomAllowedForUser(message, username, room) {
        if (!username || !room) {
            log.debug('isRoomAllowedForUser - missing username or room', { username, room });
            return false;
        }

        const logData = { message, username, room };
        log.debug('isRoomAllowedForUser ------>', logData);

        try {
            const isOIDCEnabled = config?.security?.oidc?.enabled;

            if (hostCfg.protected || hostCfg.user_auth) {
                // Check API first if configured
                if (hostCfg.users_from_db && hostCfg.users_api_room_allowed) {
                    try {
                        const response = await axios.post(
                            hostCfg.users_api_room_allowed,
                            {
                                email: username,
                                username: username,
                                room: room,
                                api_secret_key: hostCfg.users_api_secret_key,
                            },
                            {
                                timeout: hostCfg.users_api_timeout || 5000,
                            }
                        );

                        if (response.data && (response.data === true || response.data.message === true)) {
                            log.debug('AXIOS isRoomAllowedForUser - allowed access', { room, username });
                            return true;
                        }
                        log.debug('AXIOS isRoomAllowedForUser - denied access', { room, username });
                        return false;
                    } catch (error) {
                        log.error('AXIOS isRoomAllowedForUser - check failed', error.message);
                        // Fail closed (deny access) if API check fails
                        return false;
                    }
                }

                // Check presenter list
                if (hostCfg?.presenters?.list?.includes(username)) {
                    log.debug('isRoomAllowedForUser - User in presenters list', { username });
                    return true;
                }

                // Find user in configuration
                const user = hostCfg.users?.find((u) => u.displayname === username || u.username === username);

                // For OIDC, we might want additional checks even when enabled
                if (isOIDCEnabled) {
                    log.debug('isRoomAllowedForUser - OIDC enabled, allowing access', { username });
                    return true;
                }

                if (!user) {
                    log.debug('isRoomAllowedForUser - User not found in configuration', { username });
                    return false;
                }

                // Check allowed rooms
                const isAllowed =
                    !user.allowed_rooms || user.allowed_rooms.includes('*') || user.allowed_rooms.includes(room);

                log.debug(
                    isAllowed ? 'isRoomAllowedForUser - Room allowed' : 'isRoomAllowedForUser - Room not allowed',
                    { room, username }
                );
                return isAllowed;
            }

            log.debug('isRoomAllowedForUser - No protection enabled, allowing access', { room, username });
            return true;
        } catch (error) {
            log.error('isRoomAllowedForUser - Unexpected error', error);
            return false; // Fail closed
        }
    }

    function getIP(req) { return peerAddress(req); }

    function getIpSocket(socket) { return peerAddress(socket); }

    function updateHostAuthenticatedFlag() {
        hostCfg.authenticated = !hostCfg.protected || authHost.getAuthorizedIPs().length > 0;
    }

    function allowedIP(ip) {
        const authorizedIPs = authHost.getAuthorizedIPs();
        const authorizedIP = authHost.isAuthorizedIP(ip);
        log.debug('Allowed IPs', {
            ip: ip,
            authorizedIP: authorizedIP,
            authorizedIPs: authorizedIPs,
        });
        return authHost != null && authorizedIP;
    }

    function removeIP(socket) {
        if (hostCfg.protected) {
            const ip = getIpSocket(socket);
            if (ip && allowedIP(ip)) {
                authHost.deleteIP(ip);
                hostCfg.authenticated = false;
                log.debug('Remove IP from auth', {
                    removedIp: ip,
                    authorizedIps: authHost.getAuthorizedIPs(),
                });
            }
        }
    }
}

// ####################################################
// AUTHENTICATION HELPERS
// ####################################################

async function isValidToken(token) {
    return new Promise((resolve, reject) => {
        jwt.verify(token, jwtKeys.auth, JWT_VERIFY_OPTIONS, (err, decoded) => {
            if (err) {
                // Token is invalid
                resolve(false);
            } else {
                // Token is valid
                resolve(true);
            }
        });
    });
}

function encodeToken(token) {
    if (!token) return '';

    const { username, sessionId, expire } = token;
    if (!username || !sessionId) throw new Error('Authenticated session required');

    const expireValue = expire || jwtCfg.JWT_EXP;

    // Constructing payload
    const payload = {
        username: String(username),
        presenter: 'false',
        sessionId: String(sessionId),
    };

    // Encrypt session identity with versioned, purpose-bound AES-256-GCM.
    const payloadString = JSON.stringify(payload);
    const encryptedPayload = encryptPayload(payloadString, jwtKeys.authPayload);

    // Constructing JWT token
    const signOptions = expireValue ? { expiresIn: expireValue } : {};
    const jwtToken = jwt.sign({ data: encryptedPayload }, jwtKeys.auth, signOptions);

    return jwtToken;
}

function decodeToken(jwtToken) {
    if (!jwtToken) return null;

    // Verify and decode the JWT token
    const decodedToken = jwt.verify(jwtToken, jwtKeys.auth, JWT_VERIFY_OPTIONS);
    if (!decodedToken || !decodedToken.data) {
        throw new Error('Invalid token');
    }

    // Authenticate the encrypted payload before parsing session identity.
    const decryptedPayload = decryptPayload(decodedToken.data, jwtKeys.authPayload);

    // Parse the decrypted payload as JSON
    const payload = JSON.parse(decryptedPayload);

    if (!payload || typeof payload.username !== 'string' || typeof payload.sessionId !== 'string' || !payload.sessionId) throw new Error('Invalid token payload');
    const session = requireAuthSession(payload.sessionId);
    if (session.username !== payload.username) throw new Error('Session identity mismatch');

    return payload;
}


function getBearerToken(req) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return null;
    }
    return authHeader.split(' ')[1] || null;
}

async function getScheduleMeetingAuthState(req) {
    const denied = { authorized: false, requester: 'anonymous' };

    if (OIDC.enabled && req.oidc?.isAuthenticated()) {
        return {
            authorized: true,
            requester: req.oidc?.user?.email || req.oidc?.user?.name || req.oidc?.user?.sub || 'oidc-user',
        };
    }

    if (hostCfg.protected || hostCfg.user_auth) {
        const token = getBearerToken(req);
        if (!token) return denied;
        try {
            const { username, sessionId } = decodeToken(token);
            const session = requireAuthSession(sessionId);
            return session.username === username ? { authorized: true, requester: username } : denied;
        } catch {
            return denied;
        }
    }

    return denied;
}

// ####################################################
// GRACEFUL SHUTDOWN HANDLERS
// ####################################################

let isShuttingDown = false;
let shutdownStartedAt = 0;

async function gracefulShutdown(signal) {
    if (isShuttingDown) {
        if (Date.now() - shutdownStartedAt < 2000) return;
        log.warn(`${signal} received again, forcing exit...`);
        process.exit(1);
        return;
    }

    isShuttingDown = true;
    shutdownStartedAt = Date.now();
    log.info(`${signal} received, starting graceful shutdown...`);

    try {
        // 1. Stop accepting new connections
        log.debug('Closing HTTP server...');
        server.close(() => {
            log.info('HTTP server closed');
        });

        // Notify before closing media transports, allowing the event to flush.
        io.emit('serverShutdown');
        await new Promise((resolve) => setTimeout(resolve, 1000));

        // 2. Close all active rooms
        log.debug(`Closing ${roomList.size} active rooms...`);
        for (const [roomId, room] of roomList.entries()) {
            try {
                // Stop any active RTMP streams
                if (room.isRtmpFileStreamerActive()) {
                    await room.stopRTMP();
                }
                if (room.isRtmpUrlStreamerActive()) {
                    await room.stopRTMPfromURL();
                }

                // Remove all peers from the room
                const peers = room.getPeers();
                for (const [peerId] of peers) {
                    room.removePeer(peerId);
                }

                roomList.delete(roomId);
            } catch (err) {
                log.error(`Error closing room ${roomId}:`, err.message);
            }
        }

        // 3. Close all RTMP streams
        log.debug(`Closing ${Object.keys(streams).length} RTMP streams...`);
        for (const [key, stream] of Object.entries(streams)) {
            try {
                if (stream && typeof stream.end === 'function') {
                    stream.end();
                }
                delete streams[key];
            } catch (err) {
                log.error(`Error closing RTMP stream ${key}:`, err.message);
            }
        }

        // Close transports without sending a namespace disconnect, which disables retries.
        log.debug('Closing Socket.IO server...');
        await io.close();

        // 6. Close all mediasoup workers
        log.debug(`Closing ${workers.length} mediasoup workers...`);
        for (const worker of workers) {
            try {
                worker.close();
            } catch (err) {
                log.error('Error closing mediasoup worker:', err.message);
            }
        }

        // 7. Cleanup HTML injector
        log.debug('Cleaning up HTML injector...');
        htmlInjector.cleanup();

        // 8. Close ngrok if active
        if (config?.integrations?.ngrok?.enabled) {
            log.debug('Closing ngrok tunnel...');
            await ngrok.kill();
        }

        log.info('Graceful shutdown completed successfully');
        process.exit(0);
    } catch (err) {
        log.error('Error during graceful shutdown:', err.message);
        process.exit(1);
    }
}

// Set a timeout for forced shutdown if graceful shutdown takes too long
function forceShutdown(signal) {
    setTimeout(() => {
        log.error(`Graceful shutdown timeout exceeded, forcing exit...`);
        process.exit(1);
    }, 30000); // 30 seconds timeout
}

process.on('SIGINT', () => {
    log.debug('PROCESS', 'SIGINT');
    forceShutdown('SIGINT');
    gracefulShutdown('SIGINT');
});

process.on('SIGTERM', () => {
    log.debug('PROCESS', 'SIGTERM');
    forceShutdown('SIGTERM');
    gracefulShutdown('SIGTERM');
});

// Handle uncaught exceptions and rejections
process.removeListener('uncaughtException', earlyStartupFailure);
process.on('uncaughtException', (err) => {
    if (!startupReady) return reportStartupFailure(err);
    log.error('Uncaught Exception:', err);
    forceShutdown('uncaughtException');
    gracefulShutdown('uncaughtException');
});

process.on('unhandledRejection', (reason, promise) => {
    if (!startupReady) return reportStartupFailure(reason instanceof Error ? reason : Error('Startup promise rejected'));
    log.error('Unhandled Rejection at:', promise, 'reason:', reason);
    // Don't exit on unhandled rejection, just log it
});
