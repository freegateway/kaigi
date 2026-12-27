'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const http = require('node:http');
const { Server } = require('socket.io');
const WebSocket = require('ws');
const register = require('../app/src/ParticipantMessages');
const source = fs.readFileSync(require.resolve('../app/src/Server'), 'utf8');
const section = (start, end) => source.slice(source.indexOf(start), source.indexOf(end, source.indexOf(start)));

describe('participant message boundaries over real Socket.IO frames', function () {
    this.timeout(5000);
    let io, server, clients, rooms, logs, sockets, fileSharingAllowed, features;
    beforeEach(async () => {
        server = http.createServer();
        io = new Server(server, { transports: ['websocket'] });
        logs = [];
        fileSharingAllowed = true;
        features = require('../app/src/FeaturePolicy').loadFeaturePolicy({});
        clients = [];
        sockets = new Map();
        rooms = new Map();
        for (const name of ['meeting', 'other']) {
            const room = {
                peers: new Map(),
                getPeers() {
                    return this.peers;
                },
                getPeer(id) {
                    return this.peers.get(id);
                },
                sendTo(id, event, data) {
                    if (this.peers.has(id)) io.to(id).emit(event, data);
                },
                broadCast(from, event, data) {
                    for (const id of this.peers.keys()) if (id !== from) this.sendTo(id, event, data);
                },
            };
            rooms.set(name, room);
        }
        const securityEvent = (...args) => logs.push(args);
        vm.runInNewContext(section('    io.use((socket, next) => {', "    io.on('connection'"), {
            io,
            securityEvent,
            authenticatedSession: (token) => {
                if (!token) throw Error('session');
                return { id: token };
            },
        });
        io.on('connection', (socket) => {
            const { name, room: roomName = 'meeting', admitted = true } = socket.handshake.auth;
            socket.room_id = roomName;
            socket.authenticatedMeeting = admitted;
            const room = rooms.get(roomName);
            room.peers.set(socket.id, { peer_name: name, peer_avatar: false });
            sockets.set(name, socket);
            vm.runInNewContext(section('        socket.use((packet, next) => {', "        socket.on('clientError'"), {
                socket,
                roomList: rooms,
                FeaturePolicy: require('../app/src/FeaturePolicy'), features,
                securityEvent,
                requireAuthSession: (id) => {
                    if (id === 'revoked') throw Error('expired');
                },
            });
            register(socket, {
                getRoom: () => room,
                fileSharingAllowed: () => fileSharingAllowed,
                getPeer: () => room.getPeer(socket.id),
                securityEvent,
                checkXSS: (data) => { if (socket.handshake.auth.failSanitizer) throw Error('private payload'); return data; },
                isValidFileName: (name) => typeof name === 'string' && !name.includes('/'),
            });
            room.updateShareMedia = data => { room.lastShare = data; };
            vm.runInNewContext(section("        socket.on('shareVideoAction',", "        socket.on('whiteboardPanelState'"), {
                socket, roomExists: () => true, getRoom: () => room, getPeer: () => room.getPeer(socket.id),
                Validator: require('../app/src/Validator'), checkXSS: value => value,
                securityEvent, FeaturePolicy: require('../app/src/FeaturePolicy'), config: {server: {hostUrl: 'https://meet.example'}}, isPeerPresenter: () => false,
                log: { debug() {} },
            });
            vm.runInNewContext(section("        socket.on('message',", "        socket.on('chatTyping'"), {
                socket, roomExists: () => true, getRoomAndPeer: () => ({ room, peer: room.getPeer(socket.id) }),
                Validator: require('../app/src/Validator'), checkXSS: value => value, securityEvent,
                getIpSocket: () => '127.0.0.1', log: { debug() {}, warn() {} },
            });
            socket.on('getMeetingRecordingPolicy', (_, ack) => ack(true));
            socket.on('disconnect', () => room.peers.delete(socket.id));
        });
        await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    });
    it('rejects direct and broadcast file packets with file sharing disabled, without role exceptions', async () => {
        const a = await connect('sender'), b = await connect('recipient');
        rooms.get('meeting').getPeer(sockets.get('sender').id).peer_presenter = true;
        fileSharingAllowed = false;
        a.send('fileInfo', { fileName: 'secret.txt', peer_id: sockets.get('recipient').id, peer_presenter: true });
        a.send('fileInfo', { fileName: 'secret.txt', broadcast: true });
        a.send('file', { fileData: 'private data' });
        await a.barrier(); await b.barrier();
        assert.equal(b.events.length, 0);
        assert.equal(logs.filter(args => args[2] === 'file_sharing_disabled').length, 3);
        a.send('editorChange', { ops: [{ insert: 'still works' }] });
        await a.barrier(); await b.barrier();
        assert.equal(b.events[0][0], 'editorChange');
    });
    it('revokes an ongoing transfer and requires a new announcement if enabled again', async () => {
        const a = await connect('sender'), b = await connect('recipient');
        a.send('fileInfo', { fileName: 'a.txt', broadcast: true });
        await a.barrier(); await b.barrier();
        fileSharingAllowed = false;
        a.send('file', { fileData: 'denied' });
        await a.barrier(); await b.barrier();
        assert.deepEqual(b.events.map(e => e[0]), ['fileInfo', 'fileAbort']);
        fileSharingAllowed = true;
        a.send('file', { fileData: 'stale' });
        await a.barrier(); await b.barrier();
        assert.equal(b.events.length, 2);
        a.send('fileInfo', { fileName: 'b.txt', broadcast: true });
        a.send('file', { fileData: 'new' });
        await a.barrier(); await b.barrier();
        assert.deepEqual(b.events.map(e => e[0]), ['fileInfo','fileAbort','fileInfo','file']);
    });
    it('drops file announcements on sanitizer failure without relaying or killing the connection', async () => {
        const sender = await connect('sender', { failSanitizer: true });
        const receiver = await connect('receiver');
        sender.send('fileInfo', { fileName: 'private payload', broadcast: true });
        await sender.barrier();
        await receiver.barrier();
        assert.equal(receiver.events.filter(([name]) => name === 'fileInfo').length, 0);
        assert(logs.some(([event, , reason]) => event === 'socket_event_rejected' && reason === 'sanitization_failed'));
        assert(!JSON.stringify(logs.map(([event, , reason]) => [event, reason])).includes('private payload'));
    });

    it('binds shared-media sender identity to server state and does not enable playback sync', async () => {
        const sender = await connect('sender'), receiver = await connect('receiver');
        sender.send('shareVideoAction', { action: 'open', peer_id: 'all', peer_name: 'Forged', peer_uuid: 'Forged', video_url: '/site-assets/media.mp4' });
        await sender.barrier(); await receiver.barrier();
        const delivered = receiver.events.filter(([event]) => event === 'shareVideoAction');
        assert.equal(delivered.length, 1);
        assert.equal(delivered[0][1].peer_name, 'sender');
        assert.equal(delivered[0][1].from_peer_id, sockets.get('sender').id);
        assert.equal(delivered[0][1].peer_uuid, undefined);
        sender.send('shareVideoAction', { action: 'sync', peer_id: 'all', paused: true, time: 99 });
        await sender.barrier(); await receiver.barrier();
        assert.equal(receiver.events.filter(([event]) => event === 'shareVideoAction').length, 1);
    });

    it('enforces disabled chat, editor and shared media on real admitted sockets without changing file sharing', async () => {
        features = require('../app/src/FeaturePolicy').loadFeaturePolicy({ ENABLE_CHAT: 'false', ENABLE_EDITOR: 'false', ENABLE_SHARED_MEDIA: 'false' });
        const a = await connect('Alice'), b = await connect('Bob');
        rooms.get('meeting').getPeer(sockets.get('Alice').id).peer_presenter = true;
        a.send('message', { peer_name: 'Alice', to_peer_id: 'all', peer_msg: 'private' });
        a.send('message', { peer_name: 'Alice', to_peer_id: sockets.get('Bob').id, peer_msg: 'private' });
        a.send('editorChange', { ops: [{ insert: 'disabled' }] });
        a.send('shareVideoAction', { action: 'open', peer_id: 'all', video_url: '/site-assets/test.mp4' });
        a.send('fileInfo', { fileName: 'allowed.txt', broadcast: true });
        await a.barrier(); await b.barrier();
        assert.deepEqual(b.events.map(e => e[0]), ['fileInfo']);
        assert.equal(rooms.get('meeting').lastShare, undefined);
        assert.equal(logs.filter(e => e[2] === 'feature_disabled_or_invalid').length, 4);
    });
    it('preserves ordered public and private chat during a binary transfer burst over WebSocket', async () => {
        const a = await connect('Alice'), b = await connect('Bob'), c = await connect('Carol');
        a.send('fileInfo', { fileName: 'test.bin', peer_id: sockets.get('Bob').id });
        for (let n = 0; n < 32; n++) {
            a.send('file', { fileData: 'x'.repeat(16384) });
            a.send('message', { peer_name: 'Alice', peer_id: 'forged', to_peer_id: sockets.get('Bob').id, peer_msg: String(n) });
        }
        a.send('message', { peer_name: 'Alice', to_peer_id: 'all', peer_msg: 'public' });
        await a.barrier(); await b.barrier(); await c.barrier();
        const bob = b.events.filter(e => e[0] === 'message').map(e => e[1]);
        assert.deepEqual(bob.map(m => m.peer_msg), [...Array.from({ length: 32 }, (_, n) => String(n)), 'public']);
        assert(bob.every(m => m.peer_id === sockets.get('Alice').id));
        assert.deepEqual(c.events.filter(e => e[0] === 'message').map(e => e[1].peer_msg), ['public']);
        assert.equal(b.events.filter(e => e[0] === 'file').length, 32);
    });

    afterEach(async () => {
        for (const client of clients) client.ws.terminate();
        await new Promise((resolve) => io.close(resolve));
    });
    async function connect(name, extra = {}) {
        const ws = new WebSocket(`ws://127.0.0.1:${server.address().port}/socket.io/?EIO=4&transport=websocket`);
        let ack = 0;
        const pending = new Map(),
            events = [];
        const client = {
            ws,
            events,
            send: (event, payload) => {
                if (event === 'file' && typeof payload.fileData === 'string') {
                    ws.send('451-' + JSON.stringify([event, { ...payload, fileData: { _placeholder: true, num: 0 } }]));
                    ws.send(Buffer.from(payload.fileData));
                } else ws.send('42' + JSON.stringify([event, payload]));
            },
            barrier: () =>
                new Promise((resolve) => {
                    const id = ++ack;
                    pending.set(id, resolve);
                    ws.send('42' + id + JSON.stringify(['getMeetingRecordingPolicy', {}]));
                }),
        };
        clients.push(client);
        await new Promise((resolve, reject) => {
            ws.on('error', reject);
            let binaryEvent;
            ws.on('message', (raw, isBinary) => {
                if (isBinary) {
                    assert(binaryEvent);
                    // Inspect decoded attachment bytes as text for these fixtures.
                    binaryEvent[1].fileData = raw.toString();
                    events.push(binaryEvent);
                    binaryEvent = null;
                    return;
                }
                const packet = String(raw);
                if (packet.startsWith('0')) ws.send('40' + JSON.stringify({ token: name, name, ...extra }));
                else if (packet === '2') ws.send('3');
                else if (packet.startsWith('40')) resolve();
                else if (packet.startsWith('42')) events.push(JSON.parse(packet.slice(2)));
                else if (packet.startsWith('451-')) binaryEvent = JSON.parse(packet.slice(4));
                else if (packet.startsWith('43')) {
                    const m = /^43(\d+)(.*)$/.exec(packet);
                    pending.get(Number(m[1]))?.(JSON.parse(m[2]));
                }
            });
        });
        return client;
    }
    it('stamps announcement/chunk identity and cannot redirect chunks into another meeting', async () => {
        const a = await connect('Alice'),
            b = await connect('Bob'),
            c = await connect('Carol', { room: 'other' });
        a.send('fileInfo', {
            broadcast: true,
            fileName: 'a.txt',
            peer_name: 'Carol',
            sender_id: sockets.get('Carol').id,
        });
        a.send('file', { peer_id: sockets.get('Carol').id, sender_id: 'fake', fileData: 'payload' });
        await a.barrier();
        await b.barrier();
        await c.barrier();
        assert.equal(b.events[0][1].peer_name, 'Alice');
        assert.equal(b.events[0][1].sender_id, sockets.get('Alice').id);
        assert.deepEqual(b.events[1][1], { fileData: 'payload', sender_id: sockets.get('Alice').id });
        assert.equal(c.events.length, 0);
    });
    it('an unrelated peer cannot inject chunks or cancel another sender transfer', async () => {
        const a = await connect('Alice'),
            b = await connect('Bob'),
            c = await connect('Carol');
        a.send('fileInfo', { peer_id: sockets.get('Bob').id, fileName: 'a.txt' });
        await a.barrier();
        await b.barrier();
        b.events.length = 0;
        c.send('file', { peer_id: sockets.get('Bob').id, sender_id: sockets.get('Alice').id, fileData: 'fake' });
        c.send('fileAbort', { sender_id: sockets.get('Alice').id });
        await c.barrier();
        await b.barrier();
        assert.equal(b.events.length, 0);
        a.send('file', { fileData: 'real' });
        await a.barrier();
        await b.barrier();
        assert.equal(b.events[0][1].fileData, 'real');
    });
    it('receiver cancellation removes only that recipient', async () => {
        const a = await connect('Alice'),
            b = await connect('Bob'),
            c = await connect('Carol');
        a.send('fileInfo', { broadcast: true, fileName: 'a.txt' });
        await a.barrier();
        await b.barrier();
        await c.barrier();
        b.events.length = 0;
        c.events.length = 0;
        b.send('receiveFileAbort', { peer_id: sockets.get('Alice').id });
        await b.barrier();
        a.send('file', { fileData: 'still-sharing' });
        await a.barrier();
        await b.barrier();
        await c.barrier();
        assert.equal(b.events.length, 0);
        assert.equal(c.events.length, 1);
    });
    it('denies editor control and unsolicited replacement but preserves edits and clean attribution', async () => {
        const a = await connect('Alice'),
            b = await connect('Bob');
        for (const action of ['lock', 'unlock', 'open', 'close', 'bogus'])
            a.send('editorActions', { action, peer_name: 'Bob' });
        a.send('editorUpdate', { ops: [{ insert: 'replacement' }] });
        await a.barrier();
        await b.barrier();
        assert.equal(b.events.length, 0);
        a.send('editorChange', { ops: [{ insert: 'edit' }] });
        a.send('editorActions', { action: 'clean', peer_name: 'Bob' });
        await a.barrier();
        await b.barrier();
        assert.equal(b.events.length, 2);
        assert.equal(b.events[1][1].peer_name, 'Alice');
        assert(logs.some((args) => args[2] === 'editor_action_denied'));
    });
    it('accepts only one requested snapshot from the chosen donor for the new member', async () => {
        const a = await connect('Alice'),
            b = await connect('Bob'),
            c = await connect('Carol');
        b.send('editorReady');
        await b.barrier();
        await a.barrier();
        const requestId = a.events.find((e) => e[0] === 'editorSnapshotRequest')[1].requestId;
        c.send('editorUpdate', { requestId, content: { ops: [{ insert: 'fake' }] } });
        await c.barrier();
        a.send('editorUpdate', { requestId, content: { ops: [{ insert: 'snapshot' }] } });
        await a.barrier();
        await b.barrier();
        await c.barrier();
        assert.equal(b.events.filter((e) => e[0] === 'editorUpdate').length, 1);
        assert.equal(c.events.filter((e) => e[0] === 'editorUpdate').length, 0);
        a.send('editorUpdate', { requestId, content: { ops: [] } });
        await a.barrier();
        await b.barrier();
        assert.equal(b.events.filter((e) => e[0] === 'editorUpdate').length, 1);
    });
    it('production admission gate rejects file and editor operations before admission', async () => {
        const a = await connect('Alice', { admitted: false }),
            b = await connect('Bob');
        for (const event of ['fileInfo', 'file', 'editorChange', 'editorReady'])
            a.send(event, { broadcast: true, fileName: 'a.txt', ops: [] });
        await a.barrier();
        await b.barrier();
        assert.equal(b.events.length, 0);
        assert(logs.some((args) => args[2] === 'not_admitted'));
    });
    it('revoked sessions cannot relay file/editor messages', async () => {
        const a = await connect('Alice'),
            b = await connect('Bob');
        sockets.get('Alice').authSessionId = 'revoked';
        const closed = new Promise((resolve) => a.ws.once('close', resolve));
        a.send('editorChange', { ops: [{ insert: 'denied' }] });
        await closed;
        await b.barrier();
        assert.equal(b.events.length, 0);
        assert(logs.some((args) => args[2] === 'session_expired'));
    });
    it('expired snapshot requests cannot replace a new member document', async () => {
        const a = await connect('Alice'),
            b = await connect('Bob');
        b.send('editorReady');
        await b.barrier();
        await a.barrier();
        const requestId = a.events.find((event) => event[0] === 'editorSnapshotRequest')[1].requestId;
        const now = Date.now();
        const clock = require('sinon')
            .stub(Date, 'now')
            .returns(now + 11000);
        try {
            a.send('editorUpdate', { requestId, content: { ops: [] } });
            await a.barrier();
            await b.barrier();
            assert.equal(b.events.length, 0);
        } finally {
            clock.restore();
        }
    });
});

describe('receiving browser participant messages', () => {
    it('snapshot replies never read private editor contents', () => {
        const code = fs.readFileSync(require.resolve('../public/js/RoomClient'), 'utf8');
        const start = code.indexOf("        this.socket.on('editorSnapshotRequest',");
        const end = code.indexOf('\n        });', start) + '\n        });'.length;
        let handler, emitted;
        const context = {
            isEditorPrivate: true,
            collabEditorDelta: { ops: [{ insert: 'shared' }] },
            socket: {
                on: (_, fn) => {
                    handler = fn;
                },
                emit: (_, payload) => {
                    emitted = payload;
                },
            },
            quill: {
                getContents: () => {
                    throw Error('Private notes read');
                },
            },
        };
        vm.runInNewContext(code.slice(start, end), context);
        handler({ requestId: 'request' });
        assert.deepEqual(emitted.content, context.collabEditorDelta);
    });
    it('receiver chunk/abort guards reject other senders and preserve its active transfer', () => {
        const code = fs.readFileSync(require.resolve('../public/js/RoomClient'), 'utf8');
        for (const [field, handler] of [
            ['handleFileData', 'handleFile'],
            ['handleFileAbortData', 'handleFileAbort'],
        ]) {
            const start = code.indexOf(`    ${field} = `) + `    ${field} = `.length;
            const end = code.indexOf('\n    };', start) + '\n    }'.length;
            let calls = 0;
            const client = {
                receiveInProgress: true,
                incomingFileInfo: { sender_id: 'Alice' },
                [handler]: () => calls++,
            };
            vm.runInNewContext(`(${code.slice(start, end)}).call(null, { sender_id: 'Bob' });`, client);
            // Arrow functions capture the VM global object, which stands in for the receiving client.
            assert.equal(calls, 0);
            vm.runInNewContext(`(${code.slice(start, end)})({ sender_id: 'Alice' });`, client);
            assert.equal(calls, 1);
        }
    });

});
