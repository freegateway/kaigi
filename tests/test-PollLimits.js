'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const sinon = require('sinon');
const { JSDOM } = require('jsdom');
const policy = require('../app/src/RoomPolls');

describe('poll resource bounds and feedback', () => {
    it('rejects unbounded input before invoking the sanitizer and validates its output', () => {
        let calls = 0;
        const sanitize = (data) => {
            calls++;
            return data;
        };
        for (const data of [
            null,
            [],
            { question: 'x'.repeat(301), options: ['A', 'B'] },
            { question: 'Q', options: Array(11).fill('A') },
            { question: 'Q', options: ['A'] },
            { question: 'Q', options: ['A', 'x'.repeat(121)] },
        ])
            assert.equal(policy.parseInput(data, sanitize), null);
        assert.equal(calls, 0);
        assert(policy.parseInput({ question: 'x'.repeat(300), options: Array(10).fill('x'.repeat(120)) }, sanitize));
        assert.equal(
            policy.parseInput({ question: 'Q', options: ['A', 'B'] }, () => ({ question: '', options: ['A', 'B'] })),
            null
        );
        assert.equal(
            policy.parseInput({ question: 'Q', options: ['A', 'B'] }, () => ({
                question: 'x'.repeat(301),
                options: ['A', 'B'],
            })),
            null
        );
    });
    it('permits separate action bursts, bounds repeats and recovers after the refill interval', () => {
        const socket = {};
        for (const action of ['create', 'vote', 'edit', 'delete']) {
            for (let i = 0; i < 4; i++) assert.equal(policy.takeAction(socket, action, 1000), true);
            assert.equal(policy.takeAction(socket, action, 1000), false);
            assert.equal(policy.takeAction(socket, action, 1199), false);
            assert.equal(policy.takeAction(socket, action, 1200), true);
        }
        assert.equal(policy.takeAction({}, 'create', 1000), true);
    });
    it('sends the latest room state once per broadcast window and cancels on teardown', () => {
        const clock = sinon.useFakeTimers();
        try {
            const polls = [],
                deliveries = [];
            const room = {
                getPolls: () => polls,
                convertPolls: (p) => p.slice(),
                sendToAll: (...args) => deliveries.push(args),
            };
            for (let i = 0; i < 100; i++) {
                polls[0] = i;
                policy.broadcast(room);
            }
            assert.equal(deliveries.length, 0);
            clock.tick(100);
            assert.deepEqual(deliveries, [['updatePolls', [99]]]);
            policy.broadcast(room);
            policy.cancelBroadcast(room);
            clock.tick(200);
            assert.equal(deliveries.length, 1);
        } finally {
            clock.restore();
        }
    });
    it('bounds invalid-request logging and never passes poll contents to the logger', () => {
        const logs = [],
            replies = [],
            socket = {};
        for (let i = 0; i < 30; i++)
            policy.reject(
                socket,
                (reply) => replies.push(reply),
                'POLL_INVALID',
                (...args) => logs.push(args)
            );
        assert.equal(logs.length, 10);
        assert.equal(replies.length, 30);
        assert(
            logs.every(
                ([event, s, reason]) => event === 'socket_event_rejected' && s === socket && reason === 'invalid_poll'
            )
        );
    });
    function browser() {
        const dom = new JSDOM(
            '<form id="form"><input name="question" id="question"><div id="optionsContainer"><input class="option-input" value="Yes"><input class="option-input" value="No"></div></form><div id="pollsContainer"></div>'
        );
        const document = dom.window.document,
            notices = [];
        const context = vm.createContext({
            window: dom.window,
            document,
            userLog: (_level, message) => notices.push(message),
            optionsContainer: document.getElementById('optionsContainer'),
            pollsContainer: document.getElementById('pollsContainer'),
        });
        vm.runInContext(
            fs.readFileSync(require.resolve('../public/js/RoomClient.js'), 'utf8') +
                ';globalThis.proto=RoomClient.prototype;',
            context
        );
        const client = Object.assign(Object.create(context.proto), {
            _moderator: {},
            pollsCount: 0,
            isPollOpen: true,
            isMobileDevice: true,
            pollSelectedOptions: {},
        });
        return { dom, document, notices, client };
    }
    it('keeps authentication credentials local when announcing camera-off state', () => {
        const b = browser();
        try {
            let sent;
            b.client.peer_info = { peer_token: 'secret', peer_name: 'Alice' };
            b.client.socket = { emit: (...args) => (sent = args) };
            b.client.sendVideoOff();
            assert.equal(sent[0], 'setVideoOff');
            assert.deepEqual(JSON.parse(JSON.stringify(sent[1])), {});
            assert.equal(b.client.peer_info.peer_token, 'secret');
        } finally {
            b.dom.window.close();
        }
    });
    it('keeps rejected poll drafts and only clears an acknowledged creation', async () => {
        const b = browser();
        try {
            const form = b.document.getElementById('form');
            form.question = b.document.getElementById('question');
            form.question.value = 'Question?';
            let response = { error: 'POLL_RATE_LIMIT' },
                calls = 0;
            b.client.socket = {
                timeout: () => ({
                    emit: (_event, _data, ack) => {
                        calls++;
                        ack(null, response);
                    },
                }),
                emit() {},
            };
            await b.client.pollCreateNewForm({ preventDefault() {}, target: form });
            assert.equal(form.question.value, 'Question?');
            assert.equal(b.document.querySelector('.option-input').value, 'Yes');
            assert.equal(b.notices[0], 'Too many poll actions. Please wait a moment and try again.');
            response = { ok: true };
            await b.client.pollCreateNewForm({ preventDefault() {}, target: form });
            assert.equal(form.question.value, '');
            assert.equal(b.document.querySelectorAll('.option-input').length, 2);
            assert.equal(calls, 2);
        } finally {
            b.dom.window.close();
        }
    });
    it('bounds browser fields and options and renders edit values without attribute injection', async () => {
        const b = browser();
        try {
            let calls = 0;
            b.client.socket = {
                timeout() {
                    calls++;
                    throw Error('should not send');
                },
            };
            assert.equal(
                await b.client.pollAction('createPoll', { question: 'Q', options: Array(11).fill('A') }),
                false
            );
            assert.equal(calls, 0);
            while (b.document.querySelectorAll('.option-input').length < 10) b.client.pollAddOptions();
            b.client.pollAddOptions();
            assert.equal(b.document.querySelectorAll('.option-input').length, 10);
            assert.equal(b.client.createPollOptionInput(3).maxLength, 120);
            const html = b.client.createPollInputs({ question: '" autofocus onfocus="alert(1)', options: ['A', 'B'] });
            const panel = b.document.createElement('div');
            panel.innerHTML = html;
            assert.equal(panel.querySelector('[onfocus], [autofocus]'), null);
            assert.equal(panel.firstChild.value, '" autofocus onfocus="alert(1)');
            assert.equal(panel.firstChild.maxLength, 300);
            assert.equal(panel.lastChild.maxLength, 120);
        } finally {
            b.dom.window.close();
        }
    });
    it('restores the server-confirmed vote when refreshing after a rejected local choice', () => {
        const b = browser();
        try {
            b.client.peer_name = 'Alice';
            b.client.pollSelectedOptions[0] = 'No';
            b.client.pollsUpdate([{ question: 'Q', options: ['Yes', 'No'], voters: { Alice: 'Yes' } }]);
            assert.equal(b.document.querySelector('input[type=radio]:checked').value, 'Yes');
            b.client.pollsUpdate([{ question: 'Q', options: ['Yes', 'No'], voters: {} }]);
            assert.equal(b.document.querySelector('input[type=radio]:checked'), null);
            b.client.isPollOpen = false;
            b.client.pollsUpdate([]);
            assert.equal(b.client.isPollOpen, false);
        } finally {
            b.dom.window.close();
        }
    });
    it('documents the limits in all maintained help languages', () => {
        const help = require('../app/src/Help');
        for (const language of ['en', 'en-CA', 'ja', 'fr-CA']) {
            const dom = new JSDOM(help.renderHelp({}, language));
            try {
                const section = dom.window.document.getElementById('help-polls').parentElement;
                for (const number of ['20', '300', '120']) assert(section.textContent.includes(number));
            } finally {
                dom.window.close();
            }
        }
    });
});
