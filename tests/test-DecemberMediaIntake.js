'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { JSDOM } = require('jsdom');
const root = process.env.KAIGI_MEDIA_TEST_ROOT || path.join(__dirname, '..');
const room = fs.readFileSync(path.join(root, 'public/js/Room.js'), 'utf8');
const clientSource = fs.readFileSync(path.join(root, 'public/js/RoomClient.js'), 'utf8');
const tick = () => new Promise(resolve => setImmediate(resolve));

function extract(name) {
    const match = room.match(new RegExp(`(?:async )?function ${name}\\([^)]*\\) \\{[\\s\\S]*?\\n\\}`));
    assert(match, name);
    return match[0];
}

function fixture() {
    const ids = ['initVideo', 'initVideoSelect', 'initVideoButton', 'initAudioVideoButton',
        'initVideoAudioRefreshButton', 'initVirtualBackgroundButton', 'initStartScreenButton',
        'initStopScreenButton', 'participantsCountBadge', 'pip'];
    const dom = new JSDOM(ids.map(id => `<${id === 'initVideo' ? 'video' : 'button'} id="${id}"></${id === 'initVideo' ? 'video' : 'button'}>`).join(''));
    const document = dom.window.document;
    const cameraRequests = [], screenRequests = [];
    const pending = list => new Promise((resolve, reject) => list.push({ resolve, reject }));
    const context = vm.createContext({
        window: dom.window, document, videoQuality: Object.assign(document.createElement('select'), { innerHTML: '<option value="default">Default</option><option value="hd">HD</option>' }), console: { log() {}, warn() {}, error() {} },
        navigator: { mediaDevices: { getUserMedia: () => pending(cameraRequests), getDisplayMedia: () => pending(screenRequests) } },
        initStream: null, initVideoRequest: 0, joinRoomWithScreen: false, isVideoAllowed: true,
        isInitVideoLoaded: false, rc: null, localStorageSettings: { screen_fps: 0 },
        BUTTONS: { main: { startVideoButton: true, startScreenButton: true } },
        initVideoOffShow() {}, initVideoContainerShow() {}, checkInitConfig() {},
        handleCameraMirror() {}, detectCameraFacingMode: () => 'user',
        loadVirtualBackgroundSettings: async () => {}, mediaErrors: {}, handleMediaError() {},
        sound() {}, elemDisplay(id, visible) { document.getElementById(id)?.style.setProperty('display', visible ? 'flex' : 'none'); },
        show(el) { if (typeof el !== 'string') el.hidden = false; },
        hide(el) { if (typeof el !== 'string') el.hidden = true; },
        disable(el, disabled) { el.disabled = disabled; },
        getId: id => id === 'videoFps' ? { options: [{ value: 'max' }] } : document.getElementById(id),
    });
    for (const id of ids) context[id] = document.getElementById(id);
    context.initVideo.srcObject = null;
    context.initVideoSelect.value = 'camera';
    for (const name of ['stopTracks', 'changeCamera', 'checkInitVideo', 'toggleScreenSharing']) {
        vm.runInContext(extract(name), context);
    }
    if (room.includes('function restoreInitCameraAfterScreen')) vm.runInContext(extract('restoreInitCameraAfterScreen'), context);
    vm.runInContext(clientSource + ';globalThis.proto = RoomClient.prototype;', context);
    function stream() {
        const track = new dom.window.EventTarget();
        track.readyState = 'live'; track.stops = 0;
        track.stop = () => { track.readyState = 'ended'; track.stops++; };
        track.getSettings = () => ({});
        return { track, getTracks: () => [track], getVideoTracks: () => [track] };
    }
    return { context, document, cameraRequests, screenRequests, stream, close: () => dom.window.close() };
}

describe('pre-meeting capture ownership', () => {
    let f;
    beforeEach(() => { f = fixture(); });
    afterEach(() => f.close());

    it('permits camera-off joining after a current preview failure', async () => {
        f.context.isEnumerateVideoDevices = true;
        f.context.isAudioVideoAllowed = true;
        f.context.initAudioVideoButton = f.document.createElement('button');
        f.context.updateMediaUnavailableUI = () => {};
        const changing = f.context.changeCamera('camera');
        f.cameraRequests[0].reject(Object.assign(new Error('busy'), { name: 'NotReadableError' }));
        await changing;
        assert.equal(f.context.isVideoAllowed, false);
        assert.equal(f.context.isInitVideoLoaded, true);
        assert.equal(f.context.initVideoSelect.disabled, true);
        assert.equal(f.context.initStream, null);
    });

    it('keeps screen capture when a slow camera result arrives later', async () => {
        const camera = f.stream(), screen = f.stream();
        const changing = f.context.changeCamera('camera');
        const sharing = f.context.toggleScreenSharing();
        f.screenRequests[0].resolve(screen); await sharing;
        f.cameraRequests[0].resolve(camera); await changing;
        assert.equal(f.context.initStream, screen);
        assert.equal(camera.track.stops, 1);
        assert.equal(screen.track.stops, 0);
        assert.equal(f.context.isInitVideoLoaded, true);
    });

    it('does not acquire a camera or stop an active screen through camera refresh', async () => {
        const screen = f.stream();
        f.context.joinRoomWithScreen = true; f.context.initStream = screen;
        await f.context.changeCamera('camera');
        await f.context.checkInitVideo(false);
        assert.equal(f.cameraRequests.length, 0);
        assert.equal(screen.track.stops, 0);
    });

    it('stops a camera returned after the user turns the camera off', async () => {
        const camera = f.stream();
        const changing = f.context.changeCamera('camera');
        f.context.isVideoAllowed = false;
        await f.context.checkInitVideo(false);
        f.cameraRequests[0].resolve(camera); await changing;
        assert.equal(camera.track.stops, 1);
        assert.equal(f.context.initVideo.srcObject, null);
        assert.equal(f.context.isInitVideoLoaded, true);
    });

    it('restores the camera-off choice when the browser ends screen capture', async () => {
        f.context.isVideoAllowed = false;
        const screen = f.stream(), sharing = f.context.toggleScreenSharing();
        f.screenRequests[0].resolve(screen); await sharing;
        screen.track.readyState = 'ended';
        screen.track.dispatchEvent(new f.context.window.Event('ended')); await tick();
        assert.equal(f.context.joinRoomWithScreen, false);
        assert.equal(f.context.initStream, null);
        assert.equal(f.cameraRequests.length, 0);
        assert.equal(f.context.initVideoSelect.disabled, true);
        assert.equal(f.context.initVideoButton.disabled, false);
        assert.equal(f.context.initStopScreenButton.hidden, true);
    });

    it('restores an enabled camera after the browser ends capture', async () => {
        const screen = f.stream(), camera = f.stream(), sharing = f.context.toggleScreenSharing();
        f.screenRequests[0].resolve(screen); await sharing;
        screen.track.dispatchEvent(new f.context.window.Event('ended')); await tick();
        assert.equal(f.cameraRequests.length, 1);
        f.cameraRequests[0].resolve(camera); await tick();
        assert.equal(f.context.initStream, camera);
        assert.equal(f.context.joinRoomWithScreen, false);
    });

    it('stops obsolete display results without replacing a newer share', async () => {
        f.context.isVideoAllowed = false;
        const old = f.stream(), current = f.stream();
        const first = f.context.toggleScreenSharing();
        await f.context.toggleScreenSharing();
        const second = f.context.toggleScreenSharing();
        f.screenRequests[1].resolve(current); await second;
        f.screenRequests[0].resolve(old); await first;
        assert.equal(old.track.stops, 1);
        assert.equal(f.context.initStream, current);
    });

    it('restores controls after cancellation without opening a camera that was off', async () => {
        f.context.isVideoAllowed = false;
        const sharing = f.context.toggleScreenSharing();
        f.screenRequests[0].reject(new Error('cancelled')); await sharing;
        assert.equal(f.context.joinRoomWithScreen, false);
        assert.equal(f.cameraRequests.length, 0);
        assert.equal(f.context.initVideoButton.disabled, false);
        assert.equal(f.context.isInitVideoLoaded, true);
    });

    for (const readyState of ['live', 'ended']) {
        it(`only publishes a live pre-meeting screen (${readyState})`, async () => {
            const screen = f.stream(); screen.track.readyState = readyState; f.context.initStream = screen;
            Object.assign(f.context, { mediaType: { audio: 'audio', video: 'video', screen: 'screen' },
                _EVENTS: { stopVideo: 'stopVideo' },
                isEnumerateAudioDevices: true, isEnumerateVideoDevices: true,
                setColor() {}, startAudioButton: {}, startVideoButton: {}, updateMediaUnavailableUI() {} });
            const calls = [];
            const client = Object.assign(Object.create(f.context.proto), {
                isAudioAllowed: false, isVideoAllowed: false, joinRoomWithScreen: true, _moderator: {}, peer_info: {},
                producerExist: () => true, produce: async type => { calls.push(type); },
                setVideoOff() {}, sendVideoOff() {}, event() {}, updatePeerInfo() {},
            });
            await client.startLocalMedia();
            assert.deepEqual(calls, readyState === 'live' ? ['screenType'] : []);
        });
    }
});

describe('video Picture-in-Picture', () => {
    let f, client, current, entered, exited, warnings;
    beforeEach(() => {
        f = fixture(); entered = 0; exited = 0; warnings = 0; current = null;
        Object.defineProperties(f.document, {
            pictureInPictureEnabled: { configurable: true, value: true },
            pictureInPictureElement: { configurable: true, get: () => current },
        });
        f.context.initVideo.requestPictureInPicture = async () => { entered++; current = f.context.initVideo; };
        f.document.exitPictureInPicture = async () => { exited++; current = null; };
        client = Object.assign(Object.create(f.context.proto), {
            getId: id => f.document.getElementById(id), userLog() { warnings++; },
        });
        client.handlePIP('initVideo', 'pip');
    });
    afterEach(() => f.close());
    const click = async () => { f.document.getElementById('pip').click(); await tick(); };

    it('uses the document API to exit and permits repeated entry', async () => {
        await click(); await click(); await click();
        assert.equal(entered, 2); assert.equal(exited, 1);
    });
    it('switches from another tile and does not request PiP for removed video', async () => {
        current = f.document.createElement('video');
        await click(); assert.equal(entered, 1); assert.equal(exited, 0);
        f.context.initVideo.remove(); await click(); assert.equal(entered, 1);
    });
    it('contains rejected requests and permits retry without hiding the control', async () => {
        f.context.initVideo.requestPictureInPicture = async () => { throw new Error('denied'); };
        await click(); assert.equal(warnings, 1);
        f.context.initVideo.requestPictureInPicture = async () => { entered++; };
        await click(); assert.equal(entered, 1);
        assert.notEqual(f.document.getElementById('pip').style.display, 'none');
    });
    it('serializes pending requests and contains rejected exits', async () => {
        let resolve;
        f.context.initVideo.requestPictureInPicture = () => { entered++; return new Promise(r => { resolve = r; }); };
        f.document.getElementById('pip').click(); f.document.getElementById('pip').click();
        assert.equal(entered, 1); resolve(); await tick();
        current = f.context.initVideo;
        f.document.exitPictureInPicture = async () => { throw new Error('denied'); };
        await click(); assert.equal(warnings, 1);
    });
});

describe('participant badge independent of layout', () => {
    it('counts attendees through selected aspect ratios, hidden/pinned tiles and screen shares', () => {
        const f = fixture();
        try {
            Object.assign(f.context, { participantsCount: 4, BtnAspectRatio: { selectedIndex: 2 },
                setAspectRatio() {}, refreshExitButtonTooltip() {} });
            for (const name of ['refreshParticipantsCountBadge', 'adaptAspectRatio', 'refreshParticipantsCount']) {
                if (name !== 'refreshParticipantsCountBadge' || room.includes('function ' + name)) vm.runInContext(extract(name), f.context);
            }
            for (const tileCount of [1, 3, 6]) {
                f.context.refreshParticipantsCount(tileCount);
                assert.equal(f.context.participantsCountBadge.textContent, '4');
            }
            f.context.participantsCount = 2;
            f.context.refreshParticipantsCount(5, false);
            assert.equal(f.context.participantsCountBadge.textContent, '2');
            f.context.participantsCount = 1;
            f.context.refreshParticipantsCount(4, false);
            assert.equal(f.context.participantsCountBadge.style.display, 'none');
        } finally { f.close(); }
    });
});
