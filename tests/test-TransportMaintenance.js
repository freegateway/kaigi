'use strict';
const assert = require('node:assert/strict');
const http = require('node:http');
const { PassThrough } = require('node:stream');
const { Server } = require('socket.io');
const WebSocket = require('ws');

describe('Engine.IO middleware and upgrade failure containment', () => {
    let server, io, clients;
    beforeEach(async () => {
        server = http.createServer();
        io = new Server(server, { transports: ['websocket'], destroyUpgradeTimeout: 5 });
        clients = [];
        await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    });
    afterEach(async () => {
        for (const client of clients) client.terminate();
        await new Promise(resolve => io.close(resolve));
    });
    function connect(query = '') {
        const client = new WebSocket(`ws://127.0.0.1:${server.address().port}/socket.io/?EIO=4&transport=websocket${query}`);
        clients.push(client);
        return client;
    }
    async function healthy() {
        const client = connect();
        const packet = await new Promise((resolve, reject) => { client.once('message', resolve); client.once('error', reject); });
        assert.equal(String(packet)[0], '0');
        client.terminate();
    }
    it('contains synchronous and rejected asynchronous middleware errors and continues accepting connections', async () => {
        io.engine.use((req, res, next) => {
            if (req.url.includes('failure=sync')) throw Error('fixture middleware failure');
            if (req.url.includes('failure=async')) return Promise.reject(Error('fixture middleware failure'));
            // Exercise the WebSocket response EventEmitter facade too.
            res.on('close', () => {});
            next();
        });
        for (const kind of ['sync', 'async']) {
            const client = connect(`&failure=${kind}`);
            const error = await new Promise(resolve => client.once('error', resolve));
            assert.match(error.message, /Unexpected server response: 400/);
            await healthy();
        }
    });
    it('ignores a second middleware completion without overriding successful admission', async () => {
        io.engine.use((_req, _res, next) => { next(); next(Error('late duplicate failure')); });
        await healthy();
    });
    it('handles connection-reset errors immediately on non-Engine.IO upgrades', async () => {
        const socket = new PassThrough();
        socket.bytesWritten = 0;
        server.emit('upgrade', { url: '/other', headers: {} }, socket, Buffer.alloc(0));
        assert.doesNotThrow(() => socket.emit('error', Object.assign(Error('reset'), { code: 'ECONNRESET' })));
        socket.destroy();
        await healthy();
    });
    it('rejects malformed WebSocket versions without admitting an Engine.IO connection', async () => {
        let accepted = 0;
        io.engine.on('connection', () => accepted++);
        const status = await new Promise((resolve, reject) => {
            const req = http.request({ host: '127.0.0.1', port: server.address().port,
                path: '/socket.io/?EIO=4&transport=websocket', headers: { Connection: 'Upgrade', Upgrade: 'websocket',
                    'Sec-WebSocket-Key': Buffer.alloc(16).toString('base64'), 'Sec-WebSocket-Version': '013' } }, res => {
                res.resume(); res.once('end', () => resolve(res.statusCode));
            });
            req.once('error', reject); req.end();
        });
        assert.equal(status, 400);
        assert.equal(accepted, 0);
        await healthy();
    });
});
