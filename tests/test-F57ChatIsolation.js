'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { JSDOM } = require('jsdom');
const source = fs.readFileSync(require.resolve('../public/js/RoomClient.js'), 'utf8');
const tick = () => new Promise(resolve => setImmediate(resolve));

describe('F57 private conversation isolation', () => {
    let dom, c, rc, input, document, sent, clipboard;
    beforeEach(() => {
        dom = new JSDOM('<textarea id="chatMessage"></textarea><ul id="participantsList">' +
            '<li id="all" data-to-id="all" data-to-name="Public chat"></li>' +
            '<li id="peer" data-to-id="peer" data-to-name="Peer"></li>' +
            '<li id="peer-long" data-to-id="peer-long" data-to-name="Peer Long"></li></ul>' +
            '<div id="chatAbout"></div><div id="plist"></div><ul id="chatPrivateMessages"></ul>' +
            '<ul id="chatPublicMessages"></ul><ul id="chatGPTMessages"></ul><ul id="deepSeekMessages"></ul>');
        document = dom.window.document; input = document.getElementById('chatMessage'); sent = [];
        c = vm.createContext({ BUTTONS: { main: { chatButton: true }, chat: { reactions: true } },
            document, window: dom.window, plist: document.getElementById('plist'), chatMessage: input, isChatPasteTxt: false,
            hljs: { highlightAll() {} }, isChatGPTOn: false, isDeepSeekOn: false, isChatMarkdownOn: false,
            console: { log() {}, warn() {}, error() {} }, chatMessagesId: 0,
            chatPrivateMessages: document.getElementById('chatPrivateMessages'),
            chatPublicMessages: document.getElementById('chatPublicMessages'),
            chatHistory: { scrollTop: 0 }, filterXSS: value => value,
            getId: id => document.getElementById(id), image: { all: '/images/all.svg' },
            participantsCount: 3, getParticipantAvatar: () => '/images/avatar.svg',
            elemDisplay: (id, visible) => { document.getElementById(id).style.display = visible ? 'block' : 'none'; },
            updateChatCharCount() {}, updateChatEmptyNotice() {}, userLog() {},
            navigator: { clipboard: { readText: () => new Promise(resolve => { clipboard = resolve; }) } },
        });
        vm.runInContext(source + ';globalThis.proto = RoomClient.prototype;', c);
        rc = Object.assign(Object.create(c.proto), {
            peer_id: 'me', peer_name: 'Me', room_id: 'room', chatPeerId: 'all', chatDraftPeerId: 'all',
            chatDrafts: new Map(), chatDraftGeneration: 0, chatDraftsDisposed: false, unreadMessageCounts: {},
            _moderator: {}, isChatOpen: true, isMobileDevice: true, chatMessages: [], chatMessageTimeBetween: 0, chatMessageTimeLast: 0, chatMessageSpamCount: 0, chatMessageSpamCountToBan: 10,
            socket: { emit: (event, data) => sent.push([event, data]) }, thereAreParticipants: () => true,
            stopChatTyping() {}, renderChatTyping() {}, toggleShowParticipants() {}, userLog() {},
            setMsgAvatar() {}, isValidAvatarURL: () => true, getTimeNow: () => '12:00',
            formatMsg: x => x, isSpeechSynthesisSupported: false, sound() {}, clearChatTyping() {},
            showChatOnMessage: false, speechInMessages: false,
        });
        rc.showPeerAboutAndMessages('all', 'all');
    });
    afterEach(() => dom.window.close());
    it('restores text and paste state per exact participant and sends only to the active draft owner', () => {
        input.value = 'public draft';
        rc.showPeerAboutAndMessages('peer', 'Peer');
        input.value = 'private\nmessage'; c.isChatPasteTxt = true;
        rc.showPeerAboutAndMessages('peer-long', 'Peer Long');
        assert.equal(input.value, ''); assert.equal(c.isChatPasteTxt, false);
        input.value = 'another draft';
        rc.showPeerAboutAndMessages('all', 'all');
        assert.equal(input.value, 'public draft');
        rc.showPeerAboutAndMessages('peer', 'Peer');
        assert.equal(input.value, 'private\nmessage'); assert.equal(c.isChatPasteTxt, true);
        rc.sendMessage();
        assert.equal(sent.length, 1); assert.equal(sent[0][1].to_peer_id, 'peer');
        assert.equal(input.value, ''); assert.equal(c.isChatPasteTxt, false);
        rc.showPeerAboutAndMessages('peer-long', 'Peer Long');
        assert.equal(input.value, 'another draft');
    });
    it('filters both incoming and outgoing private rows immediately using exact IDs', async () => {
        rc.showPeerAboutAndMessages('peer', 'Peer');
        await rc.showMessage({ peer_id: 'peer-long', peer_name: 'Peer Long', to_peer_id: 'me', to_peer_name: 'Me', peer_msg: 'incoming other' });
        rc.appendMessage('left', '', 'Me', 'me', 'outgoing other', 'peer-long', 'Peer Long');
        rc.appendMessage('right', '', 'Peer', 'peer', 'incoming current', 'me', 'Me');
        const rows = [...c.chatPrivateMessages.children];
        assert.deepEqual(rows.map(row => row.style.display), ['none', 'none', '']);
        rc.showPeerAboutAndMessages('peer-long', 'Peer Long');
        assert.deepEqual(rows.map(row => row.style.display), ['', '', 'none']);
    });
    it('discards asynchronous paste when the conversation changes or is disposed', async () => {
        rc.showPeerAboutAndMessages('peer', 'Peer'); rc.pasteMessage();
        rc.showPeerAboutAndMessages('all', 'all'); clipboard('private clipboard'); await tick();
        assert.equal(input.value, '');
        rc.showPeerAboutAndMessages('peer', 'Peer'); input.value = 'private draft'; rc.pasteMessage();
        rc.disposeChatDrafts(); clipboard('late clipboard'); await tick();
        assert.equal(input.value, ''); assert.equal(rc.chatDrafts.size, 0);
    });
    it('forgets the departed peer draft without leaking it to public chat', () => {
        input.value = 'public draft'; rc.showPeerAboutAndMessages('peer', 'Peer'); input.value = 'private';
        rc.forgetChatDraft('peer');
        assert.equal(input.value, 'public draft'); assert.equal(rc.chatDrafts.has('peer'), false);
    });
});
