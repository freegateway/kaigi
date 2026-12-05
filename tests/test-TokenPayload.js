'use strict';
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const vm = require('node:vm');
const jwt = require('jsonwebtoken');
const { encryptPayload, decryptPayload } = require('../app/src/TokenPayload');
const { getJwtKeys, deriveKey } = require('../app/src/JwtSecret');

describe('authenticated token payloads', () => {
    const keys = getJwtKeys('token-test-master-0123456789-abcdefghijkl');
    const text = JSON.stringify({ username: '利用者', sessionId: 'session-id' });
    it('uses random 96-bit nonces, 128-bit tags and an independent 256-bit purpose key', () => {
        const first = encryptPayload(text, keys.authPayload),
            second = encryptPayload(text, keys.authPayload);
        assert.notEqual(first, second);
        assert.equal(decryptPayload(first, keys.authPayload), text);
        assert.equal(Buffer.from(first.slice(3), 'base64url').length, Buffer.byteLength(text) + 12 + 16);
        assert.equal(keys.authPayload.length, 64);
        for (const key of [keys.auth, keys.recUpload, keys.rtmp, keys.createRoom])
            assert.throws(() => decryptPayload(first, key), /Invalid token payload/);
        // Existing signing keys remain byte-for-byte compatible.
        assert.equal(keys.auth, deriveKey('token-test-master-0123456789-abcdefghijkl', 'auth'));
    });
    it('authenticates every nonce, tag and ciphertext byte before releasing plaintext', () => {
        const encoded = encryptPayload(text, keys.authPayload);
        const original = Buffer.from(encoded.slice(3), 'base64url');
        for (let i = 0; i < original.length; i++) {
            const changed = Buffer.from(original);
            changed[i] ^= 1;
            assert.throws(
                () => decryptPayload('v1.' + changed.toString('base64url'), keys.authPayload),
                /Invalid token payload/
            );
        }
        const nonce = crypto.randomBytes(12);
        const cipher = crypto.createCipheriv('aes-256-gcm', Buffer.from(keys.authPayload, 'hex'), nonce);
        cipher.setAAD(Buffer.from('kaigi:another-purpose:v1'));
        const ciphertext = Buffer.concat([cipher.update(text), cipher.final()]);
        const wrongContext = 'v1.' + Buffer.concat([nonce, cipher.getAuthTag(), ciphertext]).toString('base64url');
        assert.throws(() => decryptPayload(wrongContext, keys.authPayload), /Invalid token payload/);
    });
    it('rejects unsupported, legacy, truncated, noncanonical and oversized encodings', () => {
        const valid = encryptPayload(text, keys.authPayload);
        for (const value of [
            null,
            {},
            '',
            'U2FsdGVkX1/legacy',
            valid.replace('v1.', 'v2.'),
            valid + '=',
            'v1.' + Buffer.alloc(28).toString('base64url'),
            valid + '\n',
            'v1.' + 'A'.repeat(30000),
        ])
            assert.throws(() => decryptPayload(value, keys.authPayload), /Invalid token payload/);
        assert.throws(() => encryptPayload('x'.repeat(16385), keys.authPayload));
        assert.throws(() => encryptPayload('x', 'bad-key'));
        assert.equal(
            decryptPayload(encryptPayload('x'.repeat(16384), keys.authPayload), keys.authPayload).length,
            16384
        );
    });
    it('preserves production signature, expiry, revocation and session identity checks', () => {
        const source = fs.readFileSync(require.resolve('../app/src/Server'), 'utf8');
        const code = source.slice(
            source.indexOf('function encodeToken(token)'),
            source.indexOf('function getBearerToken(req)')
        );
        const sessions = new Map([['session-id', { username: 'alice' }]]);
        const context = vm.createContext({
            jwt,
            jwtKeys: keys,
            jwtCfg: { JWT_EXP: '1h' },
            JWT_VERIFY_OPTIONS: { algorithms: ['HS256'] },
            encryptPayload,
            decryptPayload,
            requireAuthSession(id) {
                if (!sessions.has(id)) throw Error('Revoked session');
                return sessions.get(id);
            },
        });
        vm.runInContext(code + ';globalThis.api = { encodeToken, decodeToken };', context);
        const { encodeToken, decodeToken } = context.api;
        const token = encodeToken({ username: 'alice', sessionId: 'session-id', password: 'secret', presenter: true });
        assert.deepEqual(JSON.parse(JSON.stringify(decodeToken(token))), {
            username: 'alice',
            sessionId: 'session-id',
            presenter: 'false',
        });
        const claims = jwt.verify(token, keys.auth);
        assert.throws(() => decodeToken(jwt.sign({ data: claims.data }, keys.recUpload)), /signature/);
        assert.throws(() => decodeToken(jwt.sign({ data: claims.data }, keys.auth, { expiresIn: -1 })), /expired/);
        assert.throws(() => decodeToken(jwt.sign({ data: 'U2FsdGVkX1/legacy' }, keys.auth)), /Invalid token payload/);
        assert.throws(
            () => decodeToken(encodeToken({ username: 'mallory', sessionId: 'session-id' })),
            /identity mismatch/
        );
        sessions.clear();
        assert.throws(() => decodeToken(token), /Revoked session/);
        assert.throws(() => encodeToken({ username: 'alice', password: 'secret' }), /session required/);
    });
});
