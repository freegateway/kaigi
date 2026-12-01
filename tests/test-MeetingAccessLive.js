'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const { spawn, spawnSync } = require('node:child_process');
const { once } = require('node:events');
const WebSocket = require('ws');
const root = path.resolve(__dirname, '..');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

async function fixture(settings = {}) {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'kaigi-transition-'));
    const reserve = http.createServer();
    await new Promise(resolve => reserve.listen(0, '127.0.0.1', resolve));
    const port = reserve.address().port;
    await new Promise(resolve => reserve.close(resolve));
    const min = port >= 10000 && port <= 10100 ? 20000 : 10000;
    const values = { WEB_LISTEN_IP: '127.0.0.1', WEB_LISTEN_PORT: port, WEB_URL: `https://127.0.0.1:${port}`,
        MEDIA_ANNOUNCED_IP: '127.0.0.1', MEDIA_MIN_PORT: min, MEDIA_MAX_PORT: min + 100, MEDIA_NUM_WORKERS: 1,
        HOST_PROTECTED: 'true', HOST_USER_AUTH: 'true', LOGS_JSON: 'true', ...settings };
    fs.writeFileSync(path.join(directory, 'kaigi.conf'), Object.entries(values).map(([k, v]) => `${k}=${v}`).join('\n'));
    const child = spawn(process.execPath, ['tests/fixtures/instance-server.cjs'], { cwd: root,
        env: { PATH: process.env.PATH, NODE_ENV: 'production', KAIGI_INSTANCE: 'test', KAIGI_CONFIG_DIR: directory,
            KAIGI_STATE_DIR: path.join(directory, 'state'), JWT_SECRET: 'fixture-only-never-deploy-01234567890123456789',
            HOST_USERS: 'alice|private-password|Alice|["meeting","second"]\nbob|private-password|Bob|["meeting"]' },
        stdio: ['ignore', 'pipe', 'pipe'] });
    let output = ''; const sockets = [];
    child.stdout.on('data', b => { output += b; }); child.stderr.on('data', b => { output += b; });
    async function request(route, body, token) {
        return new Promise((resolve, reject) => {
            const req = http.request({ hostname: '127.0.0.1', port, path: route, method: body === undefined ? 'GET' : 'POST',
                headers: { ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}) } }, res => {
                let text = ''; res.setEncoding('utf8'); res.on('data', b => { text += b; });
                res.on('end', () => resolve({ status: res.statusCode, json: () => JSON.parse(text), headers: res.headers }));
            });
            req.on('error', reject); req.end(body === undefined ? undefined : JSON.stringify(body));
        });
    }
    async function close() {
        for (const ws of sockets) ws.terminate();
        if (child.exitCode === null) {
            child.kill('SIGTERM');
            const timer = setTimeout(() => child.kill('SIGKILL'), 4000).unref();
            await once(child, 'exit'); clearTimeout(timer);
        }
        fs.rmSync(directory, { recursive: true, force: true });
    }
    try {
        let ready = false;
        for (let i = 0; i < 160; i++) {
            if (child.exitCode !== null) throw Error('Startup failed: ' + output);
            try { if ((await request('/')).status === 200) { ready = true; break; } } catch {}
            await pause(50);
        }
        if (!ready) throw Error('Startup timed out: ' + output);
    } catch (error) { await close(); throw error; }
    async function connect(token) {
        const ws = new WebSocket(`ws://127.0.0.1:${port}/socket.io/?EIO=4&transport=websocket`);
        sockets.push(ws); const pending = new Map(); let seq = 0;
        await new Promise((resolve, reject) => {
            ws.on('error', reject);
            ws.on('message', raw => {
                const frame = String(raw);
                if (frame.startsWith('0')) ws.send('40' + JSON.stringify({ token }));
                else if (frame === '2') ws.send('3');
                else if (frame.startsWith('40')) resolve();
                else if (frame.startsWith('44')) reject(Error('Authentication rejected'));
                else {
                    const ack = /^43(\d+)(\[.*\])$/.exec(frame);
                    if (ack) { const done = pending.get(+ack[1]); pending.delete(+ack[1]); done?.(JSON.parse(ack[2])[0]); }
                }
            });
        });
        return { ws, call: (event, payload = {}) => new Promise((resolve, reject) => {
            const id = ++seq; const timer = setTimeout(() => reject(Error('Ack timed out: ' + event)), 2500);
            pending.set(id, value => { clearTimeout(timer); resolve(value); });
            ws.send('42' + id + JSON.stringify([event, payload]));
        }) };
    }
    const login = (username = 'alice', password = 'private-password') => request('/auth/session/login', { username, password });
    const attendance = () => output.split('\n').flatMap(line => { try { const event = JSON.parse(line); return event.message === 'Meeting attendance' ? [event.data] : []; } catch { return []; } });
    return { directory, request, login, connect, close, attendance };
}

describe('meeting transition over real HTTP and Socket.IO', function () {
    this.timeout(20000);
    it('keeps legacy multi-session login by default and claims optional account slots after credential verification', async () => {
        let f = await fixture();
        try { assert.equal((await f.login()).status, 200); assert.equal((await f.login()).status, 200); }
        finally { await f.close(); }
        f = await fixture({ SINGLE_SESSION_PER_ACCOUNT: 'true' });
        try {
            const replies = await Promise.all([f.login(), f.login()]);
            assert.deepEqual(replies.map(r => r.status).sort(), [200, 409]);
            const valid = replies.find(r => r.status === 200).json().message;
            const duplicate = replies.find(r => r.status === 409);
            assert.equal(duplicate.json().code, 'SESSION_ALREADY_ACTIVE');
            assert(!duplicate.headers['set-cookie']);
            assert.equal((await f.login('alice', 'wrong-password')).status, 401);
            assert.equal((await f.request('/auth/session/touch', {}, valid)).status, 200);
            assert.equal((await f.request('/auth/meetings', undefined, valid)).status, 200);
            assert.deepEqual((await f.request('/auth/meetings', undefined, valid)).json().allowedRooms, ['meeting', 'second']);
            assert.equal((await f.login('bob')).status, 200);
            await f.request('/auth/session/logout', {}, valid);
            assert.equal((await f.login()).status, 200);
        } finally { await f.close(); }
    });
    it('releases an abandoned single-session slot at absolute expiry', async () => {
        const f = await fixture({ SINGLE_SESSION_PER_ACCOUNT: 'true', AUTH_SESSION_MAX_AGE: 1 });
        try {
            const first = (await f.login()).json().message;
            assert.equal((await f.login()).status, 409);
            await pause(1150);
            assert.equal((await f.login()).status, 200);
            assert.equal((await f.request('/auth/session/touch', {}, first)).status, 401);
        } finally { await f.close(); }
    });
    it('prevents duplicate tabs, preserves the first connection, and pairs real join/leave/reconnect events', async () => {
        const f = await fixture();
        try {
            const token = (await f.login()).json().message;
            const cap = (await f.request('/auth/meeting/create-token', { meeting: 'meeting' }, token)).json().token;
            const first = await f.connect(token), second = await f.connect(token);
            const create = { room_id: 'meeting', peer_token: token, token: cap };
            await first.call('createRoom', create); await second.call('createRoom', create);
            assert.equal(f.attendance().length, 0, 'listing, approval and creation are not attendance');
            assert.equal(await first.call('join', { peer_info: { peer_name: 'Forged', peer_token: token } }), 'unauthorized');
            assert.equal(f.attendance().length, 0, 'rejected join is not attendance');
            const join = { peer_info: { peer_name: 'Alice', peer_uuid: 'fixture', peer_token: token } };
            const replies = await Promise.all([first.call('join', join), second.call('join', join)]);
            assert.equal(replies.filter(r => typeof r === 'object' && r.peers).length, 1);
            assert.equal(replies.filter(r => r === 'alreadyInMeeting').length, 1);
            const admitted = replies[0] === 'alreadyInMeeting' ? second : first;
            const rejected = admitted === first ? second : first;
            assert((await admitted.call('getRoomInfo')).peers);
            // Repeated join and room switching cannot replace an admitted socket's peer/slot.
            assert.equal(await admitted.call('join', join), 'alreadyInMeeting');
            assert.equal((await admitted.call('createRoom', create)).error, 'ALREADY_IN_MEETING');
            await admitted.call('exitRoom');
            await rejected.call('createRoom', create);
            assert((await rejected.call('join', join)).peers);
            // A late disconnect from the departed owner cannot clear the replacement slot.
            admitted.ws.terminate(); await pause(80);
            assert((await rejected.call('getRoomInfo')).peers);
            rejected.ws.terminate(); await pause(100);
            const reconnect = await f.connect(token);
            await reconnect.call('createRoom', create);
            assert((await reconnect.call('join', join)).peers);
            await reconnect.call('exitRoom'); await pause(100);
            const events = f.attendance();
            assert.deepEqual(events.map(e => e.type), ['joined', 'departed', 'joined', 'departed', 'joined', 'departed']);
            assert.equal(events[1].reason, 'leave'); assert.equal(events[3].reason, 'disconnect');
            for (let i = 0; i < events.length; i += 2) assert.equal(events[i].attendanceId, events[i + 1].attendanceId);
            assert(!JSON.stringify(events).includes(token));
        } finally { await f.close(); }
    });
    it('takes transition settings only from kaigi.conf and refuses unimplemented Manager mode', () => {
        const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'kaigi-mode-'));
        try {
            const config = 'WEB_LISTEN_PORT=7443\nWEB_LISTEN_IP=127.0.0.1\nWEB_URL=https://example.invalid\nMEDIA_MIN_PORT=40000\nMEDIA_MAX_PORT=40100\nMEDIA_ANNOUNCED_IP=127.0.0.1\n';
            fs.writeFileSync(path.join(directory, 'kaigi.conf'), config);
            fs.writeFileSync(path.join(directory, 'users'), 'alice|private-password|Alice|["meeting"]\n', { mode: 0o600 });
            const env = { PATH: process.env.PATH, KAIGI_INSTANCE: 'test', KAIGI_CONFIG_DIR: directory, KAIGI_STATE_DIR: path.join(directory, 'state'),
                MEETING_AUTHORIZATION_MODE: 'meeting-manager', SINGLE_SESSION_PER_ACCOUNT: 'true' };
            let result = spawnSync(process.execPath, ['-e', "console.log(JSON.stringify(require('./app/src/config').meetingAccess))"], { cwd: root, env, encoding: 'utf8' });
            assert.equal(result.status, 0, result.stderr); assert.equal(JSON.parse(result.stdout).mode, 'local');
            assert.equal(JSON.parse(result.stdout).singleSession, false);
            fs.appendFileSync(path.join(directory, 'kaigi.conf'), 'MEETING_AUTHORIZATION_MODE=meeting-manager\n');
            result = spawnSync(process.execPath, ['app/src/StartupSafety.js', 'inspect', 'test', directory, path.join(directory, 'state'), os.userInfo().username, String(os.userInfo().gid)], { cwd: root, env, encoding: 'utf8' });
            assert.notEqual(result.status, 0);
            const detail = require('../app/src/StartupDiagnostics').formatDiagnostic(JSON.parse(result.stderr));
            assert.match(detail, /Meeting Manager mode is not implemented yet/); assert.match(detail, /no local fallback/);
        } finally { fs.rmSync(directory, { recursive: true, force: true }); }
    });
});
