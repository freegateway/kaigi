'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const Peer = require('../app/src/Peer');
const deferred = () => {
    let resolve;
    const promise = new Promise((r) => (resolve = r));
    return { promise, resolve };
};
const consumer = () => ({
    id: 'consumer',
    dataProducerId: 'producer',
    closed: false,
    sctpStreamParameters: {},
    events: {},
    once(name, fn) {
        this.events[name] = fn;
    },
    on(name, fn) {
        this.events[name] = fn;
    },
    close() {
        this.closed = true;
    },
});

describe('data consumer lifecycle races', () => {
    for (const change of ['peer', 'transport', 'replacement'])
        it(`closes a server consumer completed after ${change} closure/change`, async () => {
            const peer = new Peer('peer-id', { peer_info: { peer_uuid: 'uuid', peer_name: 'Alice' } });
            const pending = deferred(),
                dc = consumer();
            const transport = { consumeData: () => pending.promise, closed: false };
            peer.transports.set('transport', transport);
            const result = peer.createDataConsumer('transport', 'producer');
            if (change === 'peer') peer.closed = true;
            if (change === 'transport') transport.closed = true;
            if (change === 'replacement') peer.transports.set('transport', {});
            pending.resolve(dc);
            await assert.rejects(result, (error) => error.transient === true);
            assert.equal(dc.closed, true);
            assert.equal(peer.dataConsumers.size, 0);
        });
    it('treats missing and closed transports as transient and permits a later retry', async () => {
        const peer = new Peer('peer', { peer_info: { peer_uuid: 'uuid', peer_name: 'Alice' } });
        await assert.rejects(peer.createDataConsumer('gone', 'producer'), (e) => e.transient === true);
        peer.transports.set('current', { closed: true });
        await assert.rejects(peer.createDataConsumer('current', 'producer'), (e) => e.transient === true);
        const dc = consumer();
        peer.transports.set('current', { consumeData: async () => dc });
        assert.equal((await peer.createDataConsumer('current', 'producer')).dataConsumer, dc);
        assert.equal(peer.dataConsumers.size, 1);
        dc.events.transportclose();
        assert.equal(peer.dataConsumers.size, 0);
    });
    function browser() {
        const context = vm.createContext({ console: { log() {}, warn() {}, error() {} } });
        vm.runInContext(
            fs.readFileSync(require.resolve('../public/js/RoomClient.js'), 'utf8') +
                ';globalThis.proto = RoomClient.prototype;',
            context
        );
        return Object.assign(Object.create(context.proto), {
            chatDataConsumers: new Map(),
            _moderator: {},
            showMessage(msg) {
                this.message = msg;
            },
        });
    }
    const identity = { peer_id: 'alice-id', peer_name: 'Alice' };
    for (const stage of ['server response', 'client creation'])
        it(`discards a stale browser ${stage} and recovers with server-bound identity`, async () => {
            const client = browser(),
                pending = deferred(),
                started = deferred(),
                dc = consumer();
            let calls = 0;
            const old = {
                id: 'old',
                consumeData: () => {
                    calls++;
                    started.resolve();
                    return stage === 'client creation' ? pending.promise : Promise.resolve(dc);
                },
            };
            client.consumerTransport = old;
            client.socket = {
                request: () => (stage === 'server response' ? pending.promise : Promise.resolve({ id: dc.id })),
            };
            const result = client.consumeData('producer', identity);
            if (stage === 'client creation') await started.promise;
            client.consumerTransport = { id: 'new', consumeData: async () => consumer() };
            pending.resolve(stage === 'server response' ? { id: dc.id } : dc);
            await result;
            assert.equal(client.chatDataConsumers.size, 0);
            assert.equal(calls, stage === 'server response' ? 0 : 1);
            assert.equal(dc.closed, stage === 'client creation');
            client.socket = { request: async () => ({ id: 'consumer', dataProducerId: 'producer' }) };
            await client.consumeData('producer', identity);
            const current = client.chatDataConsumers.get('consumer');
            current.events.message(
                JSON.stringify({ type: 'chat', peer_id: 'forged', peer_name: 'Forged', to_peer_id: 'all' })
            );
            assert.equal(client.message.peer_id, 'alice-id');
            assert.equal(client.message.peer_name, 'Alice');
            current.events.transportclose();
            assert.equal(client.chatDataConsumers.size, 0);
        });
});
