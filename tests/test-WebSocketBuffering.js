'use strict';
const assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const http = require('node:http');
const { Server } = require('socket.io');
const WebSocket = require('ws');
describe('WebSocket security dependency', () => {
    it('resolves every retained consumer to the patched ws', () => {
        for (const consumer of ['engine.io', 'socket.io-adapter']) {
            const r = createRequire(require.resolve(consumer));
            assert.equal(r('ws/package.json').version, '8.23.4');
        }
        const lock = require('../package-lock.json');
        for (const [name, data] of Object.entries(lock.packages)) if (name.endsWith('node_modules/ws')) assert.equal(data.version, '8.23.4');
    });
    it('terminates a connection when automatic Pong responses cannot drain', async () => {
        const server = http.createServer();
        const wss = new WebSocket.Server({ server, maxPendingAutoPongs: 2 });
        await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
        const client = new WebSocket(`ws://127.0.0.1:${server.address().port}`);
        try {
            const peer = await new Promise(resolve => wss.once('connection', resolve));
            await new Promise(resolve => client.once('open', resolve));
            const closed = new Promise(resolve => peer.once('close', resolve));
            // Hold server writes so auto-Pong completions remain pending; exercise real incoming Ping frames.
            peer._socket.cork();
            client._socket.cork();
            for (let n = 0; n < 8; n++) client.ping('ping');
            client._socket.uncork();
            await closed;
            assert(peer._pendingAutoPongs <= 2);
        } finally { client.terminate();wss.close(); await new Promise(resolve => server.close(resolve)); }
    });
    it('retains a finite auto-Pong limit on Engine.IO WebSockets', () => {
        const server = http.createServer(), io = new Server(server);
        assert.equal(io.engine.ws.options.maxPendingAutoPongs, 60);
        io.close();
    });
    it('consumes a frame split across tiny buffers without repeated array shifting', done => {
        const receiver = new WebSocket.Receiver();
        let shifts = 0;
        receiver._buffers.shift = function () { shifts++; return Array.prototype.shift.call(this); };
        receiver.on('error', done);
        receiver.on('message', data => {
            try {
                assert.equal(data.length, 1024);
                assert(data.every(byte => byte === 97));
                assert.equal(shifts, 0, 'queue consumption must not repeatedly move remaining entries');
                setImmediate(() => {
                    try { assert.equal(receiver._buffers.length, 0); done(); } catch (error) { done(error); }
                });
            } catch (error) { done(error); }
        });
        receiver.write(Buffer.from('827e0400', 'hex'));
        for (let n = 0; n < 1024; n++) receiver.write(Buffer.from('a'));
    });
    it('closes the inflate stream as soon as the payload limit is exceeded', done => {
        const path = require('node:path'), zlib = require('node:zlib');
        const Deflate = require(path.join(path.dirname(require.resolve('ws')), 'lib/permessage-deflate'));
        const extension = new Deflate({ maxPayload: 16 });
        extension.accept([{}]);
        extension.decompress(zlib.deflateRawSync(Buffer.alloc(1024, 97)), true, error => {
            try {
                assert.equal(error.code, 'WS_ERR_UNSUPPORTED_MESSAGE_LENGTH');
                assert.equal(extension._inflate, null, 'the over-limit stream must be closed, not reset');
                done();
            } catch (failure) { done(failure); }
            finally { extension.cleanup(); }
        });
    });
});
