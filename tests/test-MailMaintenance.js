'use strict';
const assert = require('node:assert/strict');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const net = require('node:net');
const nodemailer = require('nodemailer');
const proxyquire = require('proxyquire').noCallThru();

describe('retained SMTP mail maintenance', () => {
    let server, sockets, messages, rejected;
    beforeEach(async () => {
        sockets = new Set(); messages = []; rejected = false;
        server = net.createServer(socket => {
            sockets.add(socket); socket.on('close', () => sockets.delete(socket));
            socket.write('220 localhost test SMTP\r\n');
            let buffer = '', data = false, lines = [];
            socket.on('data', chunk => {
                buffer += chunk.toString();
                let end;
                while ((end = buffer.indexOf('\r\n')) >= 0) {
                    const line = buffer.slice(0, end); buffer = buffer.slice(end + 2);
                    if (data) {
                        if (line === '.') { messages.push(lines.join('\r\n')); data = false; socket.write('250 queued\r\n'); }
                        else lines.push(line.replace(/^\.\./, '.'));
                    } else if (/^EHLO/.test(line)) socket.write('250-localhost\r\n250 AUTH PLAIN\r\n');
                    else if (/^AUTH/.test(line)) socket.write(rejected ? '535 invalid credentials\r\n' : '235 authenticated\r\n');
                    else if (/^DATA/.test(line)) { data = true; lines = []; socket.write('354 message\r\n'); }
                    else if (/^QUIT/.test(line)) socket.end('221 bye\r\n');
                    else socket.write('250 ok\r\n');
                }
            });
        });
        await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    });
    afterEach(async () => { for (const socket of sockets) socket.destroy(); await new Promise(resolve => server.close(resolve)); });
    function options() { return { host: '127.0.0.1', port: server.address().port, secure: false,
        auth: { user: 'fixture', pass: 'fixture-secret' }, connectionTimeout: 1000, socketTimeout: 1000 }; }

    it('refuses an invalid or missing notification recipient without SMTP or sensitive error logging', () => {
        let sent = 0; const logs = [];
        const wrapper = proxyquire('../app/src/lib/nodemailer', {
            nodemailer: { createTransport: () => ({ sendMail() { sent++; } }) },
            '../config': { integrations: { email: { notify: true, host: 'localhost', port: 25,
                username: 'fixture', password: 'fixture-secret', from: 'fixture@example.test' } },
                ui: { brand: { app: { name: 'Fixture' } } }, server: { hostUrl: 'https://example.test/', listen: {port: 3000} } },
            '../Logger': class { debug(...args) { logs.push(args); } info() {} error(...args) { logs.push(args); } },
        });
        for (const email of [undefined, null, 42, 'private-invalid', 'user@example.test @else.test', 'a..b@example.test', 'a@-example.test', 'a@example.test\n']) {
            assert.equal(wrapper.sendEmailNotifications('join', { room_id: 'fixture', peer_name: 'fixture' }, {mode:{email}}), false);
        }
        assert.equal(sent, 0);
        assert(!JSON.stringify(logs).includes('private-invalid'));
        assert(!JSON.stringify(logs).includes('fixture-secret'));
        assert.equal(wrapper.sendEmailNotifications('unknown', {}, {mode:{email:'recipient@example.test'}}), false);
        assert.equal(sent, 0);
    });
    it('does not disclose SMTP envelope errors in application logs or send when notifications are disabled', async () => {
        const logs = []; let sent = 0;
        function wrapper(notify) {
            return proxyquire('../app/src/lib/nodemailer', {
                nodemailer: { createTransport: () => ({ sendMail() {
                    sent++;
                    return Promise.reject(Object.assign(new Error('private@example.test secret'), {
                        code:'EENVELOPE', responseCode:550, rejected:['private@example.test']
                    }));
                } }) },
                '../config': { integrations: { email: { notify, host:'localhost', port:25, username:'fixture',
                    password:'fixture-secret', from:'fixture@example.test' } }, ui:{brand:{app:{name:'Fixture'}}},
                    server:{hostUrl:'https://example.test/', listen:{port:3000}} },
                '../Logger': class { debug() {} info() {} error(...args) { logs.push(args); } },
            });
        }
        const payload = {mode:{email:'private@example.test'}};
        wrapper(false).sendEmailNotifications('join',{room_id:'fixture',peer_name:'fixture'},payload);
        assert.equal(sent,0);
        assert.equal(wrapper(true).sendEmailNotifications('join',{room_id:'fixture',peer_name:'fixture'},payload),true);
        await new Promise(resolve=>setImmediate(resolve));
        assert.equal(sent,1);
        assert.deepEqual(logs,[['Email delivery failed',{code:'EENVELOPE',responseCode:550}]]);
    });
    it('sends existing notification fields with Japanese and Canadian French content through SMTP', async () => {
        let sent;
        const done = new Promise((resolve, reject) => {
            const actual = nodemailer.createTransport(options());
            const wrapper = proxyquire('../app/src/lib/nodemailer', {
                nodemailer: { createTransport: () => ({ sendMail: value => {
                    sent = value;
                    return actual.sendMail(value).then(info => { resolve(info); return info; }, reject);
                } }) },
                '../config': { integrations: { email: { notify: true, host: '127.0.0.1', port: server.address().port,
                    username: 'fixture', password: 'fixture-secret', from: 'fixture@example.test' } },
                    ui: { brand: { app: { name: '会議 — Réunion' } } }, server: { hostUrl: 'https://conference.example.test:8443/', listen: { port: 3000 } } },
                '../Logger': class { debug() {} info() {} error() {} },
            });
            assert.equal(wrapper.sendEmailNotifications('join', { room_id: '会議 #3?x&y/<img src=x onerror=bad>', peer_name: '山田 — François',
                domain: 'attacker.example.test', os: 'test', browser: 'test' }, { mode: { email: 'recipient@example.test' } }), true);
        });
        const info = await done;
        assert.deepEqual(info.accepted, ['recipient@example.test']);
        assert.match(sent.subject, /会議 — Réunion/);
        const { JSDOM } = require('jsdom');
        const dom = new JSDOM(sent.html);
        try {
            const links = [...dom.window.document.querySelectorAll('a')];
            assert.deepEqual(links.map(link => link.href), ['https://conference.example.test:8443/']);
            assert(dom.window.document.body.textContent.includes('山田 — François'));
            assert(dom.window.document.body.textContent.includes('会議 #3?x&y/<img src=x onerror=bad>'));
            assert.equal(dom.window.document.querySelector('img'), null);
            assert(!sent.html.includes('attacker.example.test'));
            assert(!sent.html.includes('/join/'));
        } finally { dom.window.close(); }
        assert.match(messages[0], /Content-Type: text\/html; charset=utf-8/i);
        assert.match(messages[0], /Subject: =\?UTF-8\?/i);
    });
    it('rejects invalid senders and unmatched comments while retaining valid recipients', async () => {
        const transport = nodemailer.createTransport(options());
        try {
            for (const [from, to] of [
                ['a@example.test trailing text', 'recipient@example.test'],
                ['fixture@example.test', 'A <private@example.test> (next@example.test'],
                ['fixture@example.test', 'first@example.test trailing text'],
            ]) {
                await assert.rejects(transport.sendMail({ from, to, subject: 'fixture', text: 'test' }),
                    error => error.code === 'EENVELOPE');
            }
            assert.equal(messages.length, 0);
            const info = await transport.sendMail({ from: 'Fixture <fixture@example.test>',
                to: 'first@example.test, second@example.test', subject: 'fixture', text: 'test' });
            assert.equal(info.envelope.from, 'fixture@example.test');
            assert.deepEqual(info.envelope.to, ['first@example.test', 'second@example.test']);
        } finally { transport.close(); }
    });
    it('rejects SMTP authentication failures and can send after recovery', async () => {
        const transport = nodemailer.createTransport(options());
        const message = { from: 'fixture@example.test', to: 'recipient@example.test', subject: 'test', text: 'test' };
        rejected = true;
        await assert.rejects(transport.sendMail(message), error => error.code === 'EAUTH');
        assert.equal(messages.length, 0);
        rejected = false;
        assert.deepEqual((await transport.sendMail(message)).accepted, ['recipient@example.test']);
        transport.close();
    });
    it('rejects ambiguous recipient domains before SMTP delivery', async () => {
        const transport = nodemailer.createTransport(options());
        try {
            for (const to of ['user@outside.test @company.test', 'user@outside.test recipient@company.test']) {
                await assert.rejects(transport.sendMail({ from: 'fixture@example.test', to,
                    subject: 'fixture', text: 'test' }), error => error.code === 'EENVELOPE');
            }
            assert.equal(messages.length, 0);
            const result = await transport.sendMail({ from: 'fixture@example.test',
                to: 'first@example.test, second@example.test', subject: 'fixture', text: 'test' });
            assert.deepEqual(result.accepted, ['first@example.test', 'second@example.test']);
        } finally { transport.close(); }
    });
    it('rejects ambiguous Unicode whitespace, angle addresses and bare newlines', async () => {
        const transport = nodemailer.createTransport(options());
        try {
            for (const to of ['user@outside.test\u00a0@company.test',
                'A <first@example.test> <second@example.test>', 'first@example.test\nsecond@example.test']) {
                await assert.rejects(transport.sendMail({ from: 'fixture@example.test', to,
                    subject: 'fixture', text: 'test' }), error => error.code === 'EENVELOPE');
            }
            assert.equal(messages.length, 0);
            const valid = await transport.sendMail({ from: 'fixture@example.test',
                to: '山田 <user@例え.test>', subject: 'fixture', text: 'test' });
            assert.deepEqual(valid.envelope.to, ['user@xn--r8jz45g.test']);
            const mixed = await transport.sendMail({ from: 'fixture@example.test',
                to: 'bad@outside.test @company.test, Valid <good@example.test>', subject: 'fixture', text: 'test' });
            assert.deepEqual(mixed.envelope.to, ['good@example.test']);
            assert.match(messages.at(-1), /^To: Valid <good@example.test>/m);
        } finally { transport.close(); }
    });
    it('uses the normalized mailbox consistently for local-part whitespace', async () => {
        const transport = nodemailer.createTransport(options());
        try {
            const result = await transport.sendMail({ from: 'fixture@example.test',
                to: 'victim . attendee@example.test', subject: 'fixture', text: 'test' });
            assert.deepEqual(result.envelope.to, ['victim.attendee@example.test']);
            assert.deepEqual(result.accepted, result.envelope.to);
        } finally { transport.close(); }
    });
    it('preserves the SMTP refusal when a pipelined connection closes before DATA', async () => {
        server.removeAllListeners('connection');
        server.on('connection', socket => {
            sockets.add(socket); socket.on('close', () => sockets.delete(socket));
            socket.write('220 localhost pipeline fixture\r\n');
            let buffer = '';
            socket.on('data', chunk => {
                buffer += chunk.toString();
                let end;
                while ((end = buffer.indexOf('\r\n')) >= 0) {
                    const line = buffer.slice(0, end); buffer = buffer.slice(end + 2);
                    if (/^EHLO/.test(line)) socket.write('250-localhost\r\n250-PIPELINING\r\n250 AUTH PLAIN\r\n');
                    else if (/^AUTH/.test(line)) socket.write('235 authenticated\r\n');
                    else if (/^MAIL FROM/.test(line)) socket.write('250 sender accepted\r\n');
                    else if (/^RCPT TO/.test(line)) socket.write('550 recipient refused\r\n');
                    else if (/^DATA/.test(line)) socket.end();
                }
            });
        });
        const transport = nodemailer.createTransport(options());
        try {
            await assert.rejects(transport.sendMail({ from: 'fixture@example.test', to: 'refused@example.test',
                subject: 'fixture', text: 'test' }), error => {
                assert.equal(error.code, 'EENVELOPE');
                assert.equal(error.responseCode, 550);
                assert.deepEqual(error.rejected, ['refused@example.test']);
                return true;
            });
        } finally { transport.close(); }
    });
    it('rejects malformed asynchronous message construction without terminating Node', async () => {
        const program = `const mail=require('nodemailer');const t=mail.createTransport({streamTransport:true,buffer:true});
            t.sendMail({from:'a@example.test',to:'b@example.test',text:'hello',references:{toString:1}})
            .then(()=>{process.exitCode=2},e=>{console.log('caught');t.close()});`;
        const { stdout } = await promisify(execFile)(process.execPath, ['-e', program], { cwd: require('node:path').join(__dirname, '..'), timeout: 3000 });
        assert.equal(stdout.trim(), 'caught');
    });
});
