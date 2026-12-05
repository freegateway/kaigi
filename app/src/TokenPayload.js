'use strict';
const { createCipheriv, createDecipheriv, randomBytes } = require('node:crypto');

const VERSION = 'v1';
const NONCE_BYTES = 12;
const TAG_BYTES = 16;
const MAX_BYTES = 16 * 1024;
const CONTEXT = Buffer.from('kaigi:auth-payload:v1', 'utf8');
const invalid = () => new Error('Invalid token payload');
function keyBytes(key) {
    if (typeof key !== 'string' || !/^[a-f0-9]{64}$/.test(key)) throw invalid();
    return Buffer.from(key, 'hex');
}

function encryptPayload(plainText, key) {
    if (typeof plainText !== 'string' || !plainText || Buffer.byteLength(plainText) > MAX_BYTES) throw invalid();
    const nonce = randomBytes(NONCE_BYTES);
    const cipher = createCipheriv('aes-256-gcm', keyBytes(key), nonce, { authTagLength: TAG_BYTES });
    cipher.setAAD(CONTEXT);
    const encrypted = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
    return VERSION + '.' + Buffer.concat([nonce, cipher.getAuthTag(), encrypted]).toString('base64url');
}

function decryptPayload(encoded, key) {
    // Bound allocation and require a canonical, unpadded encoding. No legacy fallback.
    if (
        typeof encoded !== 'string' ||
        encoded.length > Math.ceil(((MAX_BYTES + NONCE_BYTES + TAG_BYTES) * 4) / 3) + 3 ||
        !/^v1\.[A-Za-z0-9_-]+$/.test(encoded)
    )
        throw invalid();
    const text = encoded.slice(3);
    const bytes = Buffer.from(text, 'base64url');
    if (
        bytes.toString('base64url') !== text ||
        bytes.length <= NONCE_BYTES + TAG_BYTES ||
        bytes.length > MAX_BYTES + NONCE_BYTES + TAG_BYTES
    )
        throw invalid();
    try {
        const decipher = createDecipheriv('aes-256-gcm', keyBytes(key), bytes.subarray(0, NONCE_BYTES), {
            authTagLength: TAG_BYTES,
        });
        decipher.setAAD(CONTEXT);
        decipher.setAuthTag(bytes.subarray(NONCE_BYTES, NONCE_BYTES + TAG_BYTES));
        // Do not expose any plaintext unless final() authenticates the entire payload.
        return Buffer.concat([decipher.update(bytes.subarray(NONCE_BYTES + TAG_BYTES)), decipher.final()]).toString(
            'utf8'
        );
    } catch {
        throw invalid();
    }
}
module.exports = { encryptPayload, decryptPayload };
