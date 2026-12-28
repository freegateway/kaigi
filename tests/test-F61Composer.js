'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { JSDOM } = require('jsdom');
const client = fs.readFileSync(require.resolve('../public/js/RoomClient.js'), 'utf8');
const room = fs.readFileSync(require.resolve('../public/js/Room.js'), 'utf8');

describe('F61 composer and compact controls', () => {
    let dom, document, input, chat, context, rc, count, sent, callback, disconnected;
    beforeEach(() => {
        dom = new JSDOM('<div id="chat"><div class="chat-message"><textarea id="chatMessage"></textarea></div>' +
            '<div id="chatTypingIndicator"></div></div><button id="send"></button>');
        document = dom.window.document; input = document.getElementById('chatMessage'); chat = document.getElementById('chat');
        count = sent = 0; disconnected = false;
        Object.defineProperties(input, { offsetWidth: { value: 250, configurable: true }, scrollHeight: { get: () => input.value.length + 37 } });
        Object.defineProperty(chat, 'offsetHeight', { value: 500 });
        Object.defineProperty(chat.querySelector('.chat-message'), 'offsetHeight', { value: 81 });
        Object.defineProperty(document.getElementById('chatTypingIndicator'), 'offsetHeight', { value: 14 });
        context = vm.createContext({ document, window: dom.window, chatMessage: input, isChatPasteTxt: false,
            isMobileDevice: false, chatSendButton: { click: () => sent++ }, updateChatCharCount: () => count++,
            replaceEmojiShortcuts: text => text.replace(':)', '🙂'), ResizeObserver: class {
                constructor(fn) { callback = fn; } observe() {} disconnect() { disconnected = true; }
            }, clearTimeout, setTimeout, console });
        vm.runInContext(client + ';globalThis.proto = RoomClient.prototype;', context);
        rc = Object.assign(Object.create(context.proto), { emitChatTyping() {}, chatDrafts: new Map(), chatDraftGeneration: 0 });
        context.rc = rc;
        vm.runInContext(room.slice(room.indexOf('function handleInputs()'), room.indexOf('// EMOJI PIKER', room.indexOf('function handleInputs()'))) + '\nhandleInputs();', context);
    });
    afterEach(() => dom.window.close());
    it('measures native paste and input, shrinks after clear, remeasures on resize, and disposes observer', () => {
        input.onpaste(); input.value = 'a'.repeat(160); input.oninput({});
        assert.equal(input.style.height, '197px'); assert.equal(count, 1);
        assert.equal(chat.style.getPropertyValue('--chat-composer-height'), '95px');
        input.value = ''; input.oninput({}); assert.equal(input.style.height, '37px');
        const before = count; callback(); assert.equal(count, before + 1);
        callback(); assert.equal(count, before + 1);
        rc.disposeChatDrafts(); assert.equal(disconnected, true);
    });
    it('does not send on IME candidate confirmation, but sends on normal Enter', () => {
        const enter = overrides => input.onkeydown({ key: 'Enter', preventDefault() {}, ...overrides });
        input.oncompositionstart(); enter({}); input.value = ':)'; input.oninput({ isComposing: true });
        assert.equal(input.value, ':)'); input.oncompositionend();
        enter({ isComposing: true }); enter({ keyCode: 229 }); enter({ shiftKey: true });
        assert.equal(sent, 0); enter({}); assert.equal(sent, 1);
        input.oninput({}); assert.equal(input.value, '🙂');
    });
    it('suppresses only a visible original compact action and retains a focused proxy', () => {
        const div = document.createElement('div'), button = document.createElement('button'), menu = document.createElement('div');
        const source = document.createElement('button'), item = document.createElement('button');
        item.className = 'navbar-dropdown-item'; item._compactSource = source; menu.append(item); div.append(button); document.body.append(div, menu, source);
        source.style.visibility = 'visible'; let visible = true; source.getClientRects = () => visible ? [{}] : [];
        rc.handleDropdownEvents(div, button, menu); menu._positionDropdown(); assert.equal(item.classList.contains('in-bar'), true);
        visible = false; menu._positionDropdown(); assert.equal(item.classList.contains('in-bar'), false);
        item.focus(); visible = true; menu._positionDropdown(); assert.equal(item.classList.contains('in-bar'), false);
    });
    it('removes Slack route and configuration without unpinning runtime transitive qs', () => {
        for (const file of ['../.env.template', '../app/src/config.template.js', '../app/src/Server.js']) {
            assert.doesNotMatch(fs.readFileSync(require.resolve(file), 'utf8'), /\bslack\b|SLACK_/i);
        }
        const pkg = require('../package.json'), lock = require('../package-lock.json');
        assert.equal(pkg.dependencies.qs, undefined); assert.equal(pkg.devDependencies.qs, '6.17.2');
        assert.equal(lock.packages['node_modules/qs'].version, '6.17.2'); assert.notEqual(lock.packages['node_modules/qs'].dev, true);
    });
});
