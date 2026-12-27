'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const Policy = require('../app/src/FeaturePolicy');
const source = fs.readFileSync('app/src/Server.js', 'utf8');
describe('F60 instance authorization', () => {
    it('loads immutable strict instance policy, ignores inherited values and rejects obsolete settings', () => {
        const policy = Policy.loadFeaturePolicy({ ENABLE_CHAT: 'false', ENABLE_CHAT_TYPING: 'true' }, { ENABLE_CHAT: 'true' });
        assert(Object.isFrozen(policy));
        assert.equal(policy.ENABLE_CHAT, false);
        assert.equal(policy.ENABLE_CHAT_TYPING, false);
        for (const key of Object.keys(Policy.defaults)) {
            assert.throws(() => Policy.loadFeaturePolicy({ [key]: 'TRUE' }), /true or false/);
        }
        for (const [key, replacement] of Object.entries(Policy.obsolete)) {
            assert.throws(() => Policy.loadFeaturePolicy({ [key]: 'false' }), new RegExp(replacement));
            assert.throws(() => Policy.loadFeaturePolicy({}, { [key]: 'false' }), new RegExp(replacement));
        }
    });
    it('disallows all feature routes using the real production middleware with typed acknowledgements', () => {
        const policy = Policy.loadFeaturePolicy(Object.fromEntries(Object.keys(Policy.defaults).map(key => [key, 'false'])));
        const start = source.indexOf('        socket.use((packet, next) => {\n            const [event, data]');
        const end = source.indexOf("        socket.on('clientError'", start);
        assert(start >= 0 && end > start);
        let middleware;
        const reports = [];
        vm.runInNewContext(source.slice(start, end), {
            socket: { use(fn) { middleware = fn; }, peer_presenter: true },
            FeaturePolicy: Policy, features: policy, securityEvent: (...args) => reports.push(args),
        });
        const packets = [
            ['message', { to_peer_id: 'all' }], ['message', { to_peer_id: 'private' }], ['chatTyping', {}],
            ['chatReaction', {}], ['fileInfo', {}], ['file', {}], ['createPoll', {}], ['vote', {}],
            ['updatePoll', {}], ['editPoll', {}], ['deletePoll', {}], ['whiteboardPanelState', {}],
            ['requestWhiteboardSnapshot'], ['whiteboardSnapshotResponse', {}], ['wbCanvasToJson', {}],
            ['whiteboardObject', {}], ['whiteboardPointer', {}], ['whiteboardAction', {}],
            ['editorChange', {}], ['editorActions', {}], ['editorReady'], ['editorUpdate', {}],
            ['cmd', { type: 'roomEmoji' }], ['updatePeerInfo', { type: 'hand' }],
            ['shareVideoAction', {}], ['videoDrawing', {}], ['recordingAction', {}], ['getRecUploadToken'],
            ['updatePeerInfo', { type: 'screenType' }], ['updatePeerInfo', { type: 'recording' }],
            ['produce', { kind: 'video', appData: { mediaType: 'screenType' } }],
            ['produce', { kind: 'audio', appData: { mediaType: 'audioTab' } }],
        ];
        for (const packet of packets) {
            let reply;
            middleware([...packet, value => { reply = value; }], () => assert.fail(packet[0]));
            assert.equal(reply.code, 'FEATURE_DENIED', packet[0]);
        }
        assert.equal(reports.length, packets.length);
        let passed = false;
        middleware(['produce', { kind: 'video', appData: { mediaType: 'videoType' } }], () => { passed = true; });
        assert(passed);
    });
    it('validates authoritative media kind/type and normalizes disabled join states', () => {
        const p = Policy.loadFeaturePolicy({ ENABLE_SCREEN_SHARING: 'false', ENABLE_RAISE_HAND: 'false' });
        assert(Policy.mediaAllowed(p, 'audioType', 'audio'));
        assert(Policy.mediaAllowed(p, 'videoType', 'video'));
        assert(!Policy.mediaAllowed(p, 'audioType', 'video'));
        assert(!Policy.mediaAllowed(p, 'screenType', 'video'));
        assert(!Policy.mediaAllowed(p, 'audioTab', 'audio'));
        assert(!Policy.mediaAllowed(p, '__proto__', 'audio'));
        const initial = { peer_screen: true, peer_hand: true, peer_recording: true, peer_audio: true };
        Policy.normalizePeer(p, initial, false);
        assert.deepEqual(initial, { peer_screen: false, peer_hand: false, peer_recording: false, peer_audio: true });
    });
    it('accepts only configured static media origin and supported paths', () => {
        const origin = 'https://meet.example';
        assert.equal(Policy.localMediaURL('/site-assets/media.mp4', origin), origin + '/site-assets/media.mp4');
        for (const url of ['https://other.test/site-assets/media.mp4', '//other.test/site-assets/media.mp4', '/media.mp4', '/site-assets/foo.txt', 'https://u:p@meet.example/site-assets/media.mp4', '/site-assets/../media.mp4', '/site-assets/%2fmedia.mp4']) {
            assert.equal(Policy.localMediaURL(url, origin), null, url);
        }
    });
    it('has no application data channel handlers and explicitly disables SCTP', () => {
        for (const name of ['Room','Peer','Server','SocketEventGuard']) {
            assert(!/\b(?:produceData|consumeData|getDataProducers)\b/.test(fs.readFileSync('app/src/' + name + '.js','utf8')));
        }
        assert.match(fs.readFileSync('app/src/Room.js','utf8'), /enableSctp: false/);
        assert(!/\b(?:produceData|consumeData|getDataProducers|sendChatDataChannelMessage)\b/.test(fs.readFileSync('public/js/RoomClient.js','utf8')));
    });
});
