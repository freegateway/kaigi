'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { FakeMediaStreamTrack } = require('fake-mediastreamtrack');
const sdk = require('mediasoup-client');
const context = vm.createContext({
    console,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    queueMicrotask,
    performance,
    Event,
    EventTarget,
    DOMException,
    structuredClone,
    crypto: require('node:crypto').webcrypto,
});
vm.runInContext(fs.readFileSync(require.resolve('../public/sfu/MediasoupClient.js'), 'utf8'), context);

// These exercise the shipped SDKs with their deterministic WebRTC handler;
// they do not substitute for browser/native-worker interoperability tests.
for (const [name, client] of [
    ['Node', sdk],
    ['browser bundle', context.mediasoupClient],
]) {
    describe(`mediasoup-client 3.29.2 ${name}`, () => {
        it('clears all event listeners when called without an event name', () => {
            const emitter = new client.enhancedEvents.EnhancedEventEmitter();
            emitter.on('a', () => {});
            emitter.on('b', () => {});
            emitter.removeAllListeners();
            assert.equal(emitter.listenerCount('a'), 0);
            assert.equal(emitter.listenerCount('b'), 0);
        });
        it('negotiates modern SCTP data channels, restarts ICE and tears down media cleanly', async () => {
            assert.equal(client.version, '3.29.2');
            const f = client.testFakeParameters;
            const device = new client.Device({ handlerFactory: client.FakeHandler.createFactory(f) });
            await device.load({ routerRtpCapabilities: f.generateRouterRtpCapabilities() });
            assert.equal(device.canProduce('video'), true);
            assert(device.rtpCapabilities.codecs.some((c) => c.mimeType.toLowerCase() === 'video/vp9'));
            const parameters = f.generateTransportRemoteParameters();
            assert.equal(parameters.sctpParameters.maxMessageSize, undefined);
            assert(
                parameters.sctpParameters.maxSendMessageSize > 0 && parameters.sctpParameters.maxReceiveMessageSize > 0
            );
            const send = device.createSendTransport(parameters),
                recv = device.createRecvTransport(f.generateTransportRemoteParameters());
            try {
                for (const transport of [send, recv]) transport.on('connect', (_data, done) => done());
                send.on('produce', (_data, done) => done({ id: 'video-producer' }));
                send.on('producedata', (_data, done) => done({ id: 'chat-producer' }));
                const video = await send.produce({ track: new FakeMediaStreamTrack({ kind: 'video' }) });
                const replacement = new FakeMediaStreamTrack({ kind: 'video' });
                await video.replaceTrack({ track: replacement });
                assert.equal(video.track, replacement);
                const media = await recv.consume(f.generateConsumerRemoteParameters({ codecMimeType: 'video/VP8' }));
                assert.equal(media.closed, false);
                const data = await send.produceData({ label: 'chat', ordered: true });
                const consumed = await recv.consumeData({ ...f.generateDataConsumerRemoteParameters(), label: 'chat' });
                assert.equal(data.closed, false);
                assert.equal(consumed.closed, false);
                assert.equal(data.sctpStreamParameters.ordered, true);
                await send.restartIce({ iceParameters: f.generateTransportRemoteParameters().iceParameters });
                const track = video.track;
                let observerClosed = 0;
                video.observer.on('close', () => observerClosed++);
                send.close();
                recv.close();
                assert.equal(observerClosed, 1);
                assert.equal(media.closed, true);
                assert.equal(video.closed, true);
                assert.equal(data.closed, true);
                assert.equal(consumed.closed, true);
                assert.equal(track.readyState, 'ended');
                await assert.rejects(send.produceData({ label: 'chat' }), (e) => e.name === 'InvalidStateError');
            } finally {
                send.close();
                recv.close();
            }
        });
    });
}
