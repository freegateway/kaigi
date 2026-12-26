'use strict';
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');
const vm = require('node:vm');
const { JSDOM } = require('jsdom');
const WebSocket = require('ws');
const { MemoryStore } = require('express-rate-limit');
const qs = require('qs');

describe('December transport and limiter security fixes', () => {
    it('does not retain large network backing buffers for small unfinished fragments', done => {
        const receiver = new WebSocket.Receiver({ binaryType: 'fragments' });
        receiver.on('error', done);
        receiver.on('message', fragments => {
            try {
                assert.equal(fragments.length, 3);
                assert.equal(fragments[0].toString(), 'a');
                assert.equal(fragments[0].buffer.byteLength, 1);
                assert.equal(fragments[1].buffer.byteLength, 1);
                done();
            } catch (error) { done(error); }
        });
        const pongs = new Array(500).fill(Buffer.concat([Buffer.from('8a7d', 'hex'), Buffer.alloc(125)]));
        receiver.write(Buffer.concat([Buffer.from('020161', 'hex'), ...pongs]));
        receiver.write(Buffer.concat([Buffer.from('000161', 'hex'), ...pongs]));
        receiver.write(Buffer.from('800161', 'hex'));
    });

    it('releases compressed fragment backing buffers as well', done => {
        const PerMessageDeflate = require(path.join(path.dirname(require.resolve('ws')), 'lib/permessage-deflate'));
        const zlib = require('node:zlib');
        const extension = new PerMessageDeflate();
        extension.accept([{}]);
        const receiver = new WebSocket.Receiver({ binaryType: 'fragments', extensions: { 'permessage-deflate': extension } });
        receiver.on('error', error => { extension.cleanup(); done(error); });
        receiver.on('message', fragments => {
            extension.cleanup();
            try {
                assert.equal(fragments.length, 3);
                assert.equal(fragments[0].buffer.byteLength, 1);
                assert.equal(fragments[1].buffer.byteLength, 1);
                assert(fragments.every(fragment => fragment.toString() === 'a'));
                done();
            } catch (error) { done(error); }
        });
        const payload = Buffer.concat([zlib.deflateRawSync('a'), Buffer.alloc(1)]);
        for (const opcode of [0x42, 0x00, 0x80]) {
            receiver.write(Buffer.from([opcode, payload.length]));
            receiver.write(payload);
        }
    });

    it('discards frames queued after a parser error without crashing Node', () => {
        const program = `const assert=require('node:assert/strict'),path=require('node:path'),{Receiver}=require('ws');
            const Deflate=require(path.join(path.dirname(require.resolve('ws')),'lib/permessage-deflate'));
            const ext=new Deflate();ext.accept([{}]);
            const receiver=new Receiver({extensions:{'permessage-deflate':ext}});const messages=[];
            receiver.on('message',data=>messages.push(data.toString()));
            receiver.on('error',error=>{assert.equal(error.code,'WS_ERR_INVALID_OPCODE');
                setImmediate(()=>{assert.deepEqual(messages,['']);ext.cleanup();console.log('contained')});});
            receiver.write(Buffer.from('c10100','hex'));receiver.write(Buffer.from('8500','hex'));
            receiver.write(Buffer.from('810161','hex'));`;
        assert.equal(execFileSync(process.execPath, ['-e', program], { cwd: path.join(__dirname, '..'), timeout: 3000 }).toString().trim(), 'contained');
    });

    it('keeps inherited polluted options out of limiter defaults', () => {
        const program = `const assert=require('node:assert/strict'),{rateLimit,MemoryStore}=require('express-rate-limit');
            const store=new MemoryStore();let options;const init=store.init.bind(store);store.init=o=>{options=o;init(o)};
            Object.assign(Object.prototype,{max:1000000,headers:false,retryAfter:999999});
            try {rateLimit({store,windowMs:1000});assert.equal(options.limit,5);assert.equal(options.legacyHeaders,true);
                assert.equal(options.retryAfter,undefined);} finally {delete Object.prototype.max;delete Object.prototype.headers;
                delete Object.prototype.retryAfter;store.shutdown();}`;
        execFileSync(process.execPath, ['-e', program], { cwd: path.join(__dirname, '..'), timeout: 3000 });
    });

    it('keeps simultaneous limiter increment results independent', async () => {
        const store = new MemoryStore();
        store.init({ windowMs: 1000 });
        try {
            const [first, second] = await Promise.all([store.increment('same-client'), store.increment('same-client')]);
            assert.equal(first.totalHits, 1);
            assert.equal(second.totalHits, 2);
        } finally { store.shutdown(); }
    });

    it('replaces invalid numeric entities without throwing and preserves duplicate form fields', () => {
        assert.equal(qs.parse('a=%26%2355296%3B', { charset: 'iso-8859-1', interpretNumericEntities: true }).a, '\uFFFD');
        assert.deepEqual(qs.parse('name=first&name=second&message=a%5Bb%5D=c'), { name: ['first', 'second'], message: 'a[b]=c' });
    });
});

describe('video wheel direction', () => {
    for (const centered of [true, false]) {
        it(`preserves horizontal scrolling and vertical zoom in ${centered ? 'center' : 'pointer'} mode`, () => {
            const dom = new JSDOM('<div id="wrap"><video id="video"></video></div>');
            try {
                const context = vm.createContext({ window: dom.window, document: dom.window.document, isVideoPrivacyActive: false });
                vm.runInContext(fs.readFileSync('public/js/RoomClient.js', 'utf8') + ';globalThis.proto = RoomClient.prototype;', context);
                const client = Object.assign(Object.create(context.proto), { getId: id => dom.window.document.getElementById(id), isZoomCenterMode: centered, peer_id: 'local' });
                client.handleZV('video', 'wrap', 'local');
                const video = client.getId('video');
                Object.defineProperties(video, { offsetWidth: {value: 320}, offsetHeight: {value: 180} });
                const wheel = (deltaX, deltaY) => {
                    const event = new dom.window.WheelEvent('wheel', { deltaX, deltaY, cancelable: true });
                    video.dispatchEvent(event);
                    return event;
                };
                for (const [x, y] of [[20, 0], [20, 1], [0, 0]]) {
                    assert.equal(wheel(x, y).defaultPrevented, false);
                    assert.equal(video.style.scale, '');
                    assert.equal(video.style.transform, '');
                }
                assert.equal(wheel(0, -10).defaultPrevented, true);
                assert.equal(Number(video.style.scale), centered ? 1.2 : 1.1);
                assert.equal(video.style.transform, '', 'zoom preserves CSS mirroring');
                const before = video.getAttribute('style');
                assert.equal(wheel(50, 1).defaultPrevented, false);
                assert.equal(video.getAttribute('style'), before);
                wheel(0, 10);
                assert.equal(video.style.scale, '');
                context.isVideoPrivacyActive = true;
                assert.equal(wheel(0, -10).defaultPrevented, false);
                assert.equal(video.style.scale, '');
                context.isVideoPrivacyActive = false;
                if (!centered) {
                    wheel(0, -10);
                    client.getId('wrap').dispatchEvent(new dom.window.Event('mouseleave'));
                    assert.equal(video.style.scale, '');
                }
                video.classList.add('videoCircle');
                assert.equal(wheel(0, -10).defaultPrevented, false);
            } finally { dom.window.close(); }
        });
    }
});
