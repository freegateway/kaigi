'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'public/js/RoomClient.js'), 'utf8');
const translations = fs.readFileSync(path.join(root, 'public/js/I18n.js'), 'utf8');
const readLocale = (lang) => JSON.parse(fs.readFileSync(path.join(root, 'public/lang', lang + '.json'), 'utf8'));
const tick = () => new Promise((resolve) => setImmediate(resolve));

describe('screen preview configuration', () => {
    it('defaults to hidden and accepts the explicit administrator override', () => {
        const { spawnSync } = require('node:child_process');
        for (const value of [undefined, 'true', 'false']) {
            const env = { ...process.env };
            delete env.HIDE_LOCAL_SCREEN_SHARE_PREVIEW;
            if (value !== undefined) env.HIDE_LOCAL_SCREEN_SHARE_PREVIEW = value;
            const result = spawnSync(process.execPath, ['-e',
                'console.log(require("./app/src/config").ui.buttons.producerVideo.hideLocalScreenSharePreview)'],
                { cwd: root, env, encoding: 'utf8' });
            assert.equal(result.status, 0, result.stderr);
            assert.equal(result.stdout.trim().split('\n').pop(), String(value !== 'false'));
        }
    });

    it('preserves original producer media logic apart from reviewed UI changes and the separate screen-audio monitor', () => {
        const method = source.slice(source.indexOf('    async handleProducer('), source.indexOf('    async pauseProducer('));
        let original = method.replace(
            /        if \(type === mediaType.screen && BUTTONS.producerVideo.hideLocalScreenSharePreview !== false\) \{\n            return this.handleLocalScreenShare\(id, stream\);\n        \}\n/, '');
        // Entire method from Kaigi 1fa0826467e68a90b58f4fa53f96d2981d6dae94,
        // before the local-screen notice was introduced. Includes camera/audio paths.
        // Normalize only the two reviewed UI adaptations before checking the
        // original media implementation; capture/production logic must not drift.
        original = original.replace('if (BUTTONS.producerVideo.pinVideoButton) this.appendPinButton(vb, pn);',
            'if (BUTTONS.producerVideo.pinVideoButton && !this.isMobileDevice) vb.appendChild(pn);');
        original = original.replace("                d.appendChild(vb);", "                const hideVideoMenu = () => {\n                    if (vb && !vb.classList.contains('hidden')) {\n                        hide(vb);\n                        setCamerasBorderNone();\n                    }\n                };\n\n                d.appendChild(vb);\n                if (!this.isMobileDevice) d.addEventListener('mouseleave', hideVideoMenu);");
        original = original.replace("                d.appendChild(vb);\n                if (!this.isMobileDevice) d.addEventListener('mouseleave', hideVideoMenu);",
            "                if (this.isMobileDevice) {\n                    vb.classList.add('mobile-floating');\n                    document.body.appendChild(vb);\n                } else {\n                    vb.classList.remove('mobile-floating');\n                    d.appendChild(vb);\n                    d.addEventListener('mouseleave', hideVideoMenu);\n                }");
        original = original.replace("this.setPeerNameWithPresenter(p, isPresenter, this.peer_name);\n                p.appendChild(this.createSelfNameLabel());",
            "this.setPeerNameWithPresenter(p, isPresenter, this.peer_name + ' (me)');");
        original = original.replace(/            case mediaType.audioTab:[\s\S]*?(?=            default:)/, '');
        assert.equal(require('node:crypto').createHash('sha256').update(original).digest('hex'),
            '56dd839f51946ca289887a34727362572567ea8cf991c7702307304e4fc16cf3');
    });
});

describe('local screen-share notice', () => {
    let dom, client, videoTrack, audioTrack, stream, stops, closed;

    beforeEach(() => {
        dom = new JSDOM('<div id="tabLanguages"></div><div id="videoMediaContainer"><div id="existing-camera">Camera preview</div></div>', {
            url: 'https://meet.example/room', runScripts: 'outside-only',
        });
        dom.window.eval(source + '\nwindow.RoomClient = RoomClient;');
        dom.window.BUTTONS = { producerVideo: { hideLocalScreenSharePreview: true } };
        dom.window.handleAspectRatio = () => {};
        dom.window.MediaStream = class {
            constructor() { this.tracks = []; }
            addTrack(track) { this.tracks.push(track); }
            getTracks() { return this.tracks; }
        };
        stops = 0;
        closed = [];
        videoTrack = { stop() { stops++; } };
        audioTrack = { stop() { throw new Error('UI must not stop screen audio'); } };
        stream = { getVideoTracks: () => [videoTrack], getAudioTracks: () => [audioTrack] };
        client = Object.create(dom.window.RoomClient.prototype);
        client.peer_id = 'local-peer';
        client.videoMediaContainer = dom.window.document.getElementById('videoMediaContainer');
        client.getId = (id) => dom.window.document.getElementById(id);
        client.closeProducer = (type) => closed.push(type);
    });

    afterEach(() => dom.window.close());

    it('restores the original visible preview, controls and auto-pin when disabled', async () => {
        dom.window.BUTTONS.producerVideo = new Proxy({ hideLocalScreenSharePreview: false }, {
            get: (target, key) => key in target ? target[key] : true,
        });
        Object.assign(dom.window, { isVideoControlsOn: true, isBroadcastingEnabled: false,
            isPresenter: false, html: new Proxy({}, { get: () => 'control' }) });
        client.peer_info = {};
        client.peer_name = 'Test';
        client.audioConsumers = new Map();
        client.isVideoPictureInPictureSupported = true;
        client.isVideoFullScreenSupported = true;
        const calls = [];
        for (const name of ['removeVideoOff', 'handleDropdownEvents', 'handlePIP', 'handleFS',
            'handleVB', 'handleDD', 'handleTS', 'handleMV', 'handleHA', 'handleDW', 'handlePN',
            'autoPinLocalScreenShare', 'handleZV', 'handlePV', 'setAV', 'popupPeerInfo',
            'checkPeerInfoStatus', 'setTippy']) {
            client[name] = (...args) => calls.push([name, ...args]);
        }
        client.createElement = (id, tag, cls) => {
            const el = dom.window.document.createElement(tag); el.id = id; el.className = cls; return el;
        };
        client.createButton = (id) => client.createElement(id, 'button', '');
        client.createVideoLoader = (id) => client.createElement(id, 'div', '');
        client.setPeerNameWithPresenter = (el, _, text) => { el.textContent = text; };
        client.createResponsiveDropdownItem = client.createDropdownItem = (el) => el;
        for (let n = 0; n < 3; n++) {
            const id = 'visible-' + n;
            const video = await client.handleProducer(id, 'screenType', stream);
            assert.equal(video.hidden, false);
            assert.equal(video.autoplay, true);
            assert.equal(video.controls, true);
            assert.equal(video.srcObject.getTracks()[0], videoTrack);
            assert.equal(video.style.objectFit, 'contain');
            assert.equal(client.myVideoEl, video);
            assert.equal(dom.window.document.querySelector('.local-screen-share-notice'), null);
            for (const suffix of ['__pin', '__pictureInPicture', '__fullScreen', '__snapshot', '__draw']) {
                assert(client.getId(id + suffix), suffix);
            }
            assert(calls.some(([name, arg]) => name === 'autoPinLocalScreenShare' && arg === id));
            client.removeVideoProducer(video, 'fixture-stop');
            assert.equal(client.getId(id + '__video'), null);
        }
        assert.equal(stops, 3);
    });

    it('renders no captured pixels or preview controls and leaves the source tracks intact', async () => {
        const video = await client.handleProducer('screen', 'screenType', stream);
        assert.equal(video.hidden, true);
        assert.equal(video.autoplay, false);
        assert.equal(video.controls, false);
        assert.equal(video.getAttribute('aria-hidden'), 'true');
        assert.equal(video.srcObject.getTracks()[0], videoTrack);
        assert.equal(stream.getAudioTracks()[0], audioTrack);
        assert.equal(stops, 0);
        const tile = client.getId('screen__video');
        assert.equal(tile.querySelector('[role="status"]').textContent, 'You are sharing your screen');
        assert.equal(tile.querySelectorAll('button').length, 1);
        assert.equal(client.getId('screen__vb').querySelector('button').textContent, 'Stop sharing');
        assert(client.getId('existing-camera'));
        assert.equal(client.getId('screen__pin'), null);
        assert.equal(client.getId('screen__pictureInPicture'), null);
        assert.equal(client.getId('screen__fullScreen'), null);
        tile.querySelector('button').click();
        assert.deepEqual(closed, ['screenType']);
        assert.equal(stops, 0, 'the UI delegates stopping to closeProducer');
        const css = fs.readFileSync(path.join(root, 'public/css/Room.css'), 'utf8');
        assert(/\.Camera\.local-screen-share-notice > video\s*\{\s*display: none !important;/.test(css));
    });

    it('uses ordinary producer cleanup and can recreate the notice after recovery/restart', async () => {
        for (let n = 0; n < 3; n++) {
            const video = await client.handleProducer('screen-' + n, 'screenType', stream);
            assert.equal(dom.window.document.querySelectorAll('.local-screen-share-notice').length, 1);
            client.removeVideoProducer(video, 'fixture-stop');
            assert.equal(dom.window.document.querySelectorAll('.local-screen-share-notice').length, 0);
            assert.equal(client.getId('screen-' + n + '__vb'), null);
            assert(client.getId('existing-camera'));
        }
        assert.equal(stops, 3);
    });

    it('localizes the notice and Stop sharing during live language switches', async () => {
        dom.window.BRAND = { app: { language: 'en-CA', translationMode: 'native' } };
        dom.window.fetch = async (url) => ({ ok: true, json: async () => readLocale(path.basename(url, '.json')) });
        dom.window.tippy = () => [];
        dom.window.Swal = { fire() {} };
        dom.window.eval(translations);
        dom.window.document.dispatchEvent(new dom.window.Event('brand:ready'));
        await dom.window.i18n.ready;
        await client.handleProducer('localized-screen', 'screenType', stream);
        await tick();
        for (const lang of ['en-CA', 'ja', 'fr-CA', 'en']) {
            const select = client.getId('i18nLanguageSelect');
            select.value = lang;
            select.dispatchEvent(new dom.window.Event('change'));
            await tick();
            await tick();
            const locale = readLocale(lang);
            assert.equal(dom.window.document.querySelector('[role="status"]').textContent, locale.labels['You are sharing your screen']);
            assert.equal(client.getId('localized-screen__vb').querySelector('button').textContent, locale.buttons['Stop sharing']);
        }
        client.getId('localized-screen__vb').querySelector('button').click();
        assert.deepEqual(closed, ['screenType']);
    });
});
