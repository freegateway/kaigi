'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const sinon = require('sinon');
const { JSDOM } = require('jsdom');
const source = fs.readFileSync(require.resolve('../public/js/RoomClient'), 'utf8');
const tick = () => new Promise(resolve => setImmediate(resolve));

function fixture() {
    const dom = new JSDOM('<button id="close"></button><div id="tiles"></div><div id="local"></div>', { url: 'https://meet.example/' });
    const { window } = dom, { document } = window;
    window.HTMLMediaElement.prototype.play = () => Promise.resolve();
    window.HTMLMediaElement.prototype.pause = () => {};
    window.HTMLMediaElement.prototype.load = () => {};
    const sounds = [], events = [], mixes = [];
    let meterStops = 0;
    const context = vm.createContext({ window, document, URL, setTimeout, clearTimeout, setInterval, clearInterval,
        console: { log() {}, warn() {}, error() {} }, isPushToTalkActive: false,
        videoCloseBtn: document.getElementById('close'), show() {}, hide() {}, setColor() {},
        BUTTONS: { videoShare: { fullScreenButton: true }, main: { startAudioButton: true }, settings: {} },
        handleAspectRatio() {}, stopMicrophoneProcessing() { meterStops++; }, getMicrophoneVolumeIndicator() {},
        navigator: { mediaDevices: { getSupportedConstraints: () => ({}) } }, handleMediaError() {},
    });
    vm.runInContext(source + ';globalThis.proto = RoomClient.prototype; globalThis.types = mediaType;', context);
    const client = Object.assign(Object.create(context.proto), {
        isIOSDevice: true, isMobileDevice: true, _moderator: {}, microphoneRequest: 0, noiseSuppressionRequest: 0,
        videoMediaContainer: document.getElementById('tiles'), localAudioEl: document.getElementById('local'),
        producerLabel: new Map(), producers: new Map(), consumers: new Map(), consumersProducer: new Map(),
        resumedConsumers: new Set(), audioConsumers: new Map(), blockedAudioElements: new Set(),
        getId: id => document.getElementById(id), device: { canProduce: () => true }, peer_info: {},
        socket: { emit() {}, request: async () => ({}) },
        createButton(id, className) { const button = document.createElement('button'); button.id = id; button.className = className; return button; },
        handlePN() {}, setTippy() {}, sound: sound => sounds.push(sound), event: event => events.push(event),
        setIsAudio() {}, getAudioConstraints: () => ({}), resumeInterruptedAudio: sinon.spy(),
        syncRecordingAudio() { mixes.push([...document.querySelectorAll('audio')].map(audio => audio.srcObject)); },
        async handleProducer(id, _type, stream) {
            const audio = document.createElement('audio'); audio.id = id; audio.srcObject = stream;
            this.localAudioEl.appendChild(audio); this.syncRecordingAudio(); return audio;
        },
    });
    const track = () => ({ enabled: true, readyState: 'live', getSettings: () => ({}), stop() { this.readyState = 'ended'; } });
    const stream = (input = track()) => ({ active: true, getAudioTracks: () => [input], getTracks: () => [input] });
    let id = 0;
    client.producerTransport = { produce: async ({ track }) => ({ id: `mic${++id}`, track, paused: false,
        close() {}, on() {}, pause() { this.paused = true; this.track.enabled = false; },
        resume() { this.paused = false; this.track.enabled = true; } }) };
    context.navigator.mediaDevices.getUserMedia = async () => stream();
    return { dom, window, document, client, context, sounds, events, mixes, track, stream, meterStops: () => meterStops };
}

describe('iOS microphone release', () => {
    let f;
    beforeEach(() => { f = fixture(); });
    afterEach(() => f.dom.window.close());
    it('detects iPhone browsers and desktop-mode iPads independently of Safari branding', () => {
        const detection = source.match(/this\.isIOSDevice = [^;]+;/)[0];
        const detect = vm.runInContext(`(function(peer_info) { ${detection} return this.isIOSDevice; })`, f.context);
        for (const peer of [{ os_name: 'iOS', browser_name: 'Chrome' }, { os_name: 'Mac OS', is_ipad_pro_device: true }])
            assert.equal(detect.call({}, peer), true);
        assert.equal(detect.call({}, { os_name: 'Android' }), false);
    });
    it('releases raw/processed capture and the meter, preserves screen audio, then reacquires silently', async () => {
        const { client, context } = f;
        const raw = f.stream(), processed = f.stream(), screen = f.track();
        context.navigator.mediaDevices.getUserMedia = async () => processed;
        await client.produce(context.types.audio);
        client.RNNoiseProcessor = { stopProcessing(stopInput) { assert.equal(stopInput, true); raw.getAudioTracks()[0].stop(); } };
        client.producerLabel.set(context.types.audioTab, 'screen');
        client.producers.set('screen', { track: screen });
        f.sounds.length = 0;
        await client.muteMicrophone();
        assert.equal(raw.getAudioTracks()[0].readyState, 'ended');
        assert.equal(processed.getAudioTracks()[0].readyState, 'ended');
        assert.equal(client.localAudioStream, null);
        assert.equal(f.document.querySelector('audio'), null);
        assert.equal(f.meterStops(), 1);
        assert.equal(screen.readyState, 'live');
        assert.equal(client.resumeInterruptedAudio.calledOnce, true);
        assert.deepEqual(f.mixes.at(-1), []);
        context.navigator.mediaDevices.getUserMedia = async () => f.stream();
        await client.produce(context.types.audio);
        assert.equal(client.localAudioStream.getAudioTracks()[0].readyState, 'live');
        assert.equal(f.mixes.at(-1).length, 1);
        assert.deepEqual(f.sounds, []);
    });
    for (const mode of ['desktop', 'push-to-talk']) it(`retains capture for ${mode} pause/resume`, async () => {
        const { client, context } = f;
        if (mode === 'desktop') client.isIOSDevice = false;
        else context.isPushToTalkActive = true;
        const producer = await client.produce(context.types.audio);
        await client.muteMicrophone();
        assert.equal(producer.paused, true);
        assert.equal(producer.track.readyState, 'live');
        assert.equal(f.meterStops(), 0);
        await client.resumeProducer(context.types.audio);
        assert.equal(producer.track.enabled, true);
    });
    it('continues camera startup after a microphone capture rejection', async () => {
        const { client, context } = f;
        context.isEnumerateAudioDevices = context.isEnumerateVideoDevices = true;
        context.startAudioButton = {}; context.startVideoButton = {}; context.updateMediaUnavailableUI = () => {};
        context.microphoneSelect = { value: 'mic' }; context.videoSelect = { value: 'camera' };
        client.isAudioAllowed = client.isVideoAllowed = true;
        const attempts = [];
        client.produce = async (type, id) => {
            attempts.push([type, id]);
            if (type === context.types.audio) throw new Error('microphone busy');
            return {};
        };
        await client.startLocalMedia();
        assert.deepEqual(attempts, [[context.types.audio, 'mic'], [context.types.video, 'camera']]);
    });
    it('does not acquire a microphone when joining muted on iOS', async () => {
        const { client, context } = f;
        context.isEnumerateAudioDevices = true; context.isEnumerateVideoDevices = true;
        context.startAudioButton = {}; context.startVideoButton = {}; context.updateMediaUnavailableUI = () => {};
        client.isAudioAllowed = false; client.isVideoAllowed = false;
        client.setVideoOff = client.sendVideoOff = client.updatePeerInfo = () => {};
        const capture = sinon.spy(context.navigator.mediaDevices, 'getUserMedia');
        await client.startLocalMedia();
        assert.equal(capture.called, false);
    });
    it('invalidates a pending capture when muted again', async () => {
        const { client, context } = f;
        let finish;
        context.navigator.mediaDevices.getUserMedia = () => new Promise(resolve => { finish = resolve; });
        const producing = client.produce(context.types.audio), input = f.stream();
        await client.muteMicrophone(); finish(input); await producing;
        assert.equal(input.getAudioTracks()[0].readyState, 'ended');
        assert.equal(client.producers.size, 0);
    });
    it('closes a producer that finishes publication after mute', async () => {
        const { client, context } = f;
        let finish, closed = false;
        client.producerTransport.produce = ({ track }) => new Promise(resolve => {
            finish = () => resolve({ track, close() { closed = true; } });
        });
        const producing = client.produce(context.types.audio);
        await tick(); await client.muteMicrophone(); finish(); await producing;
        assert.equal(closed, true); assert.equal(client.producers.size, 0);
    });
    it('leaves capture closed after a failed unmute and allows a later retry', async () => {
        const { client, context } = f;
        context.setAudioButtonsDisabled = () => {};
        await client.produce(context.types.audio); await client.muteMicrophone();
        context.navigator.mediaDevices.getUserMedia = async () => { throw Error('device unavailable'); };
        assert.equal(await client.produce(context.types.audio), undefined);
        assert.equal(client.producerExist(context.types.audio), false);
        assert.equal(client.localAudioStream, null);
        context.navigator.mediaDevices.getUserMedia = async () => f.stream();
        assert(await client.produce(context.types.audio));
    });
    it('guards reacquired raw and RNNoise tracks while read-aloud is active', async () => {
        const { client, context } = f;
        await client.produce(context.types.audio); await client.muteMicrophone();
        const raw = f.stream(), processed = f.stream();
        context.navigator.mediaDevices.getUserMedia = async () => raw;
        context.BUTTONS.settings.customNoiseSuppression = true;
        client.speechUtterances = new Set(['private speech']);
        client.initRNNoiseSuppression = async () => ({});
        client.getRNNoiseSuppressionStream = async input => {
            assert.equal(input.getAudioTracks()[0].enabled, false); return processed;
        };
        await client.produce(context.types.audio);
        assert.equal(raw.getAudioTracks()[0].enabled, false);
        assert.equal(processed.getAudioTracks()[0].enabled, false);
        client.speechUtterances.clear(); client.syncSpeechMicrophone();
        assert.equal(raw.getAudioTracks()[0].enabled, true);
        assert.equal(processed.getAudioTracks()[0].enabled, true);
    });
    it('silences microphone consumer removal without silencing screen-audio removal', () => {
        for (const type of [f.context.types.audio, f.context.types.audioTab]) {
            f.client.consumers.set('remote', { appData: { mediaType: type }, close() {} });
            f.client.removeConsumer('remote', 'audio');
        }
        assert.deepEqual(f.sounds, ['left']);
    });
});

describe('shared-media fullscreen ownership', () => {
    let f, clock;
    beforeEach(() => { clock = sinon.useFakeTimers(); f = fixture(); });
    afterEach(() => { f.client.closeVideo(); f.dom.window.close(); clock.restore(); });
    const open = () => {
        f.client.openVideo({ video_url: '/site-assets/clip.mp4' });
        return { tile: f.document.getElementById('__shareVideo'), button: f.document.getElementById('__videoFS') };
    };
    it('uses a reversible whole-tile fallback with controls and keyboard escape', () => {
        const { tile, button } = open(); button.click();
        assert(tile.classList.contains('share-media-maximized'));
        assert(tile.parentElement.classList.contains('share-media-maximized-host'));
        assert.equal(button.getAttribute('aria-pressed'), 'true');
        assert(tile.contains(f.document.getElementById('__videoExit')));
        f.document.dispatchEvent(new f.window.KeyboardEvent('keydown', { key: 'Escape' }));
        assert(!tile.classList.contains('share-media-maximized'));
        assert.equal(f.document.activeElement, button);
        button.click(); button.click();
        assert(!tile.classList.contains('share-media-maximized'));
    });
    for (const failure of ['throw', 'reject', 'silent']) it(`falls back after native API ${failure}`, async () => {
        const { tile, button } = open();
        tile.requestFullscreen = () => {
            if (failure === 'throw') throw Error('unsupported');
            if (failure === 'reject') return Promise.reject(Error('denied'));
        };
        button.click(); await Promise.resolve(); clock.tick(500);
        assert(tile.classList.contains('share-media-maximized'));
    });
    it('preserves native fullscreen and contains exit rejection', async () => {
        const { tile, button } = open();
        tile.requestFullscreen = () => {
            f.document.fullscreenElement = tile;
            f.document.dispatchEvent(new f.window.Event('fullscreenchange'));
            return Promise.resolve();
        };
        f.document.exitFullscreen = () => Promise.reject(Error('denied'));
        button.click(); await Promise.resolve(); clock.tick(1000);
        assert(!tile.classList.contains('share-media-maximized'));
        assert.equal(button.getAttribute('aria-pressed'), 'true');
        button.click(); await Promise.resolve();
        f.document.fullscreenElement = null;
        f.document.dispatchEvent(new f.window.Event('fullscreenchange'));
        assert.equal(button.getAttribute('aria-pressed'), 'false');
    });
    it('ignores old rejections and timers after replacement or restore', async () => {
        const first = open(); let reject;
        first.tile.requestFullscreen = () => new Promise((_resolve, fail) => { reject = fail; });
        first.button.click(); const second = open(); second.button.click();
        reject(Error('late')); await Promise.resolve(); clock.tick(1000);
        assert(!first.tile.classList.contains('share-media-maximized'));
        assert(second.tile.classList.contains('share-media-maximized'));
        assert(second.tile.parentElement.classList.contains('share-media-maximized-host'));
        f.client.closeVideo(); clock.tick(1000);
        assert.equal(f.document.querySelector('.share-media-maximized-host'), null);
        assert.equal(clock.countTimers(), 0);
    });
    it('removes fallback when native fullscreen arrives after the timeout', () => {
        const { tile, button } = open(); tile.requestFullscreen = () => {};
        button.click(); clock.tick(500);
        assert(tile.classList.contains('share-media-maximized'));
        f.document.fullscreenElement = tile;
        f.document.dispatchEvent(new f.window.Event('fullscreenchange'));
        assert(!tile.classList.contains('share-media-maximized'));
    });
});


describe('microphone volume meter cancellation', () => {
    it('does not reconnect an old worklet or stop a newer meter when module loading finishes late', async () => {
        const room = fs.readFileSync(require.resolve('../public/js/Room'), 'utf8');
        const pending = [], contexts = [];
        let nodes = 0;
        class AudioContext {
            constructor() { this.state = 'running'; contexts.push(this); }
            createMediaStreamSource() { return { connect() {} }; }
            audioWorklet = { addModule: () => new Promise((resolve, reject) => pending.push({ resolve, reject })) };
            close() { this.state = 'closed'; return Promise.resolve(); }
        }
        const context = vm.createContext({ window: { AudioContext }, audioContext: null, workletNode: null,
            console: { log() {}, warn() {}, error() {} }, isAudioContextSupported: () => true,
            hasAudioTrack: () => true, AudioWorkletNode: class {
                constructor() { nodes++; } port = {}; connect() {} disconnect() {}
            },
        });
        for (const name of ['getMicrophoneVolumeIndicator', 'stopMicrophoneProcessing']) {
            const match = room.match(new RegExp(`(?:async )?function ${name}\\([^)]*\\) \\{[\\s\\S]*?\\n\\}`));
            assert(match, name); vm.runInContext(match[0], context);
        }
        const stream = { getAudioTracks: () => [{ readyState: 'live' }] };
        const old = context.getMicrophoneVolumeIndicator(stream);
        context.stopMicrophoneProcessing();
        const current = context.getMicrophoneVolumeIndicator(stream);
        pending[0].reject(Error('old context closed')); await old;
        assert.equal(context.audioContext, contexts[1]);
        assert.equal(contexts[1].state, 'running');
        pending[1].resolve(); await current;
        assert.equal(nodes, 1);
        const muted = context.getMicrophoneVolumeIndicator(stream);
        context.stopMicrophoneProcessing(); pending[2].resolve(); await muted;
        assert.equal(nodes, 1);
    });
});
