'use strict';

const path = require('path');
const net = require('net');
const dns = require('dns').promises;

const checkXSS = require('./XSS.js');

const MAX_PASSWORD_LENGTH = 36;

function isValidPassword(input) {
    return typeof input === 'string' && input.length > 0 && input.length <= MAX_PASSWORD_LENGTH;
}

// Hostnames that are internal by definition and must never be fetched server side
const BLOCKED_HOSTNAMES = new Set([
    'localhost',
    'metadata',
    'metadata.google.internal',
    'metadata.goog',
    'instance-data',
    'instance-data.ec2.internal',
]);
const BLOCKED_HOSTNAME_SUFFIXES = ['.localhost', '.internal', '.local', '.lan', '.intranet', '.home.arpa'];

function isValidRoomName(input) {
    return require('./MeetingSettings').isMeetingKey(input);
}

function isValidRecFileNameFormat(input) {
    if (!input || typeof input !== 'string') {
        return false;
    }
    const validPattern = /^Rec_[a-zA-Z0-9_.-]+\.webm$/;
    if (!validPattern.test(input)) {
        return false;
    }
    return !hasPathTraversal(input);
}

function hasPathTraversal(input) {
    if (!input || typeof input !== 'string') {
        return false;
    }

    let decodedInput = input;
    try {
        decodedInput = decodeURIComponent(input);
        decodedInput = decodeURIComponent(decodedInput);
    } catch (err) {}

    const pathTraversalPattern = /(\.\.(\/|\\))+/;
    const excessiveDotsPattern = /(\.{4,}\/+|\.{4,}\\+)/;
    const complexTraversalPattern = /(\.{2,}(\/+|\\+))/;

    if (complexTraversalPattern.test(decodedInput)) {
        return true;
    }

    const normalizedPath = path.normalize(decodedInput);

    if (pathTraversalPattern.test(normalizedPath) || excessiveDotsPattern.test(normalizedPath)) {
        return true;
    }

    return false;
}

function isValidEmail(email) {
    // A notification recipient must be a single, unquoted ASCII mailbox, not a repaired address.
    if (typeof email !== 'string' || email.length > 254 || email !== email.trim()) return false;
    const emailRegex = /^[A-Z0-9_%+-]+(?:\.[A-Z0-9_%+-]+)*@(?:[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?\.)+[A-Z]{2,63}$/i;
    return emailRegex.test(email) && email.indexOf('@') <= 64;
}

function parseEmailList(input) {
    if (typeof input !== 'string') {
        return [];
    }

    return [...new Set(input.split(',').map((email) => email.trim().toLowerCase()))].filter((email) =>
        isValidEmail(email)
    );
}

function hasAllowedEmailDomains(emails, allowedDomains = []) {
    if (!Array.isArray(emails) || emails.length === 0) {
        return false;
    }

    if (!Array.isArray(allowedDomains) || allowedDomains.length === 0) {
        return true;
    }

    const normalizedAllowedDomains = allowedDomains
        .map((domain) => String(domain).trim().toLowerCase())
        .filter(Boolean);

    if (normalizedAllowedDomains.length === 0) {
        return true;
    }

    return emails.every((email) => {
        const domain = email.split('@')[1]?.toLowerCase();
        return normalizedAllowedDomains.includes(domain);
    });
}

function isValidData(data) {
    if (!data || typeof data !== 'object') {
        return false;
    }
    return Object.keys(data).length > 0;
}

// Never resolve prototype properties or coerce client input into array indexes.
function isValidArrayIndex(index, array) {
    return Array.isArray(array) && Number.isInteger(index) && index >= 0 &&
        index < array.length && Object.hasOwn(array, index);
}

/**
 * Block private / loopback / link-local / unspecified / well known internal hosts.
 * Note: does NOT do DNS resolution, so a public domain that resolves to
 * an internal IP is not caught here — use `isPublicHttpUrl()` when the server
 * itself is about to fetch the URL.
 * @param {string} host hostname or IP literal (no brackets, no port)
 * @returns {boolean} true if the host is considered unsafe
 */
function isPrivateOrLoopbackHost(host) {
    if (!host || typeof host !== 'string') return true;
    const h = host.trim().toLowerCase().replace(/\.$/, ''); // strip FQDN trailing dot
    if (!h) return true;

    // Hostnames that always point to loopback / internal / cloud metadata services
    if (BLOCKED_HOSTNAMES.has(h)) return true;
    if (BLOCKED_HOSTNAME_SUFFIXES.some((suffix) => h.endsWith(suffix))) return true;

    // IPv4 literal
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(h)) {
        const o = h.split('.').map((x) => parseInt(x, 10));
        if (o.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return true; // malformed → unsafe
        if (o[0] === 0) return true; // 0.0.0.0/8
        if (o[0] === 10) return true; // 10/8
        if (o[0] === 127) return true; // loopback
        if (o[0] === 169 && o[1] === 254) return true; // link-local
        if (o[0] === 172 && o[1] >= 16 && o[1] <= 31) return true; // 172.16/12
        if (o[0] === 192 && o[1] === 168) return true; // 192.168/16
        if (o[0] === 100 && o[1] >= 64 && o[1] <= 127) return true; // CGNAT
        if (o[0] >= 224) return true; // multicast / reserved
        return false;
    }

    // IPv6 literal (already stripped of [])
    if (h.includes(':')) {
        if (h === '::' || h === '::1') return true;
        if (h.startsWith('fe80')) return true; // link-local
        if (/^f[cd][0-9a-f]{2}:/.test(h)) return true; // ULA fc00::/7
        if (h.startsWith('ff')) return true; // multicast
        // IPv4-mapped: ::ffff:127.0.0.1
        const v4 = h.match(/:(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})$/);
        if (v4) return isPrivateOrLoopbackHost(v4[1]);

        // Hex IPv4-mapped: ::ffff:7f00:1 or 0:0:0:0:0:ffff:7f00:1
        const hexV4 = h.match(/^(?:::ffff:|0{1,4}:0{1,4}:0{1,4}:0{1,4}:0{1,4}:ffff:)([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
        if (hexV4) {
            const high = parseInt(hexV4[1], 16);
            const low = parseInt(hexV4[2], 16);
            return isPrivateOrLoopbackHost(`${high >> 8}.${high & 0xff}.${low >> 8}.${low & 0xff}`);
        }
        return false;
    }

    // Plain hostname — not resolved here
    return false;
}

/**
 * SSRF check for URLs the server itself will fetch: enforces http(s) and
 * verifies that EVERY resolved address (all A/AAAA records) is public, so a
 * public hostname pointing at an internal/metadata address is rejected too.
 * @param {string} url
 * @returns {Promise<boolean>} true if the URL is safe to fetch
 */
async function isPublicHttpUrl(url) {
    let parsed;
    try {
        parsed = new URL(url);
    } catch (_) {
        return false;
    }
    if (!['http:', 'https:'].includes(parsed.protocol)) return false;

    let host = parsed.hostname || '';
    if (host.startsWith('[') && host.endsWith(']')) host = host.slice(1, -1); // IPv6 literal
    if (isPrivateOrLoopbackHost(host)) return false;
    if (net.isIP(host)) return true; // literal already fully checked above

    try {
        const records = await dns.lookup(host, { all: true });
        if (!records || records.length === 0) return false;
        return !records.some((record) => isPrivateOrLoopbackHost(record.address));
    } catch (_) {
        return false;
    }
}

/**
 * `dns.lookup` drop-in for http(s) requests that refuses to hand back any
 * private/loopback/link-local address, so the address actually connected to is
 * the one that was validated (defeats DNS rebinding on the second lookup).
 */
function safeDnsLookup(hostname, options, callback) {
    if (typeof options === 'function') {
        callback = options;
        options = {};
    }
    dns.lookup(hostname, { ...options, all: true })
        .then((records) => {
            const blocked = records.find((record) => isPrivateOrLoopbackHost(record.address));
            if (blocked) {
                return callback(new Error(`Blocked private/internal address for ${hostname}: ${blocked.address}`));
            }
            if (options && options.all) return callback(null, records);
            callback(null, records[0].address, records[0].family);
        })
        .catch((err) => callback(err));
}

/**
 * Validate that a fabric.js `image.src` URL is safe to broadcast.
 * Allows inline raster image data. A remote image would make every recipient's
 * browser contact a host selected by the sender; an SVG can reference remote content.
 * @param {string} src
 * @returns {boolean}
 */
function isSafeImageSrc(src) {
    if (!src || typeof src !== 'string') return false;
    const s = src.trim();
    if (!s) return false;

    return /^data:image\/(?:png|jpeg|gif|webp);base64,/i.test(s);
}

/**
 * Remove remote image sources anywhere in Fabric canvas JSON, including
 * nested groups, backgrounds, overlays, and clipping objects.
 * @param {string|object} payload
 * @param {function({src:string}):void} [onDrop] optional callback invoked per dropped image
 * @returns {string|object|null} sanitized payload (same type as input)
 */
function sanitizeWbCanvasJson(payload, onDrop) {
    if (payload == null) return payload;

    let parsed = payload;
    let wasString = false;
    if (typeof payload === 'string') {
        wasString = true;
        try {
            parsed = JSON.parse(payload);
        } catch (_) {
            return null;
        }
    }

    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.objects)) {
        return wasString ? JSON.stringify(parsed) : parsed;
    }

    const sanitizeNode = (node, depth = 0) => {
        if (depth > 16) return null;
        if (Array.isArray(node)) return node.map((value) => sanitizeNode(value, depth + 1)).filter((value) => value !== null);
        if (!node || typeof node !== 'object') return node;

        if (typeof node.src === 'string' && !isSafeImageSrc(node.src)) {
            if (typeof onDrop === 'function') onDrop({ src: node.src });
            return null;
        }
        for (const [key, value] of Object.entries(node)) {
            if (value && typeof value === 'object') {
                const safeValue = sanitizeNode(value, depth + 1);
                if (safeValue === null) delete node[key];
                else node[key] = safeValue;
            }
        }
        return node;
    };
    parsed = sanitizeNode(parsed);

    return wasString ? JSON.stringify(parsed) : parsed;
}

module.exports = {
    isValidPassword,
    isValidRoomName,
    isValidRecFileNameFormat,
    hasPathTraversal,
    isValidEmail,
    parseEmailList,
    hasAllowedEmailDomains,
    isValidData,
    isValidArrayIndex,
    isPrivateOrLoopbackHost,
    isPublicHttpUrl,
    safeDnsLookup,
    isSafeImageSrc,
    sanitizeWbCanvasJson,
};
