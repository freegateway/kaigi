'use strict';
const assert = require('node:assert/strict');
const { attendeeIdentity, accessSettings, MeetingAccess, LocalMeetingProvider } = require('../app/src/MeetingAccess');
const alice = { username: 'alice', source: 'local', displayName: 'Alice', rooms: ['meeting'] };
const owner = () => ({ connected: true });
function fixture(options = {}) {
    const events = [];
    const access = new MeetingAccess({ provider: new LocalMeetingProvider({ authorize: async (s, key) => s.rooms.includes(key), list: async s => s.rooms }),
        validateMeeting: key => typeof key === 'string' && !!key, instance: 'test', attendance: e => events.push(e), ...options });
    return { access, events };
}
describe('meeting access transition layer', () => {
    it('uses verified, source-scoped canonical usernames independently of display name or email syntax', () => {
        assert.equal(attendeeIdentity(alice).accountId, attendeeIdentity({ ...alice, displayName: 'New name' }).accountId);
        assert.notEqual(attendeeIdentity(alice).accountId, attendeeIdentity({ ...alice, source: 'ldap' }).accountId);
        assert.notEqual(attendeeIdentity(alice).accountId, attendeeIdentity({ ...alice, username: 'Alice' }).accountId);
        assert.throws(() => attendeeIdentity({ username: 'alice' }));
        assert(Object.isFrozen(attendeeIdentity(alice)));
    });
    it('retains local defaults, validates explicit configuration and fails closed on reserved Manager mode', () => {
        assert.deepEqual(accessSettings({}, 28800), { mode: 'local', singleSession: false, singleConnection: true });
        for (const mode of ['meeting-manager', 'unexpected']) assert.throws(() => accessSettings({ MEETING_AUTHORIZATION_MODE: mode }, 28800));
        for (const key of ['SINGLE_SESSION_PER_ACCOUNT', 'SINGLE_CONNECTION_PER_MEETING']) assert.throws(() => accessSettings({ [key]: 'yes' }, 28800));
        for (const max of [0, Infinity, Number.MAX_SAFE_INTEGER]) assert.throws(() => accessSettings({ SINGLE_SESSION_PER_ACCOUNT: 'true' }, max));
        assert.equal(accessSettings({ SINGLE_SESSION_PER_ACCOUNT: 'true', SINGLE_CONNECTION_PER_MEETING: 'false' }, 60).singleConnection, false);
    });
    it('rechecks current grants on every admission and supplies a deduplicated meeting list', async () => {
        const { access } = fixture(); const session = { ...alice, rooms: ['meeting', 'meeting'] };
        assert.equal((await access.check(session, 'meeting')).allowed, true);
        assert.equal((await access.check(session, 'meeting-extra')).allowed, false);
        assert.deepEqual(await access.list(session), ['meeting']);
        session.rooms = ['new-meeting'];
        assert.equal((await access.check(session, 'meeting')).allowed, false);
        assert.equal((await access.check(session, 'new-meeting')).allowed, true);
    });
    it('does not fall back to local grants when a provider fails or returns malformed data', async () => {
        const { access } = fixture({ provider: { authorize: async () => { throw Error('private'); }, list: async () => null } });
        assert.equal((await access.check(alice, 'meeting')).code, 'MEETING_BACKEND_UNAVAILABLE');
        await assert.rejects(access.list(alice), e => e.code === 'MEETING_BACKEND_UNAVAILABLE');
        access.provider.authorize = async () => ({ allowed: true });
        assert.equal((await access.check(alice, 'meeting')).allowed, false);
    });
    it('rejects revocation during an asynchronous check or list operation', async () => {
        let live = true, finish;
        const { access } = fixture({ validateSession: () => live, provider: { authorize: () => new Promise(r => { finish = r; }), list: () => new Promise(r => { finish = r; }) } });
        const admission = access.check(alice, 'meeting'); live = false; finish(true);
        assert.equal((await admission).code, 'AUTH_REQUIRED');
        live = true; const list = access.list(alice); live = false; finish(['meeting']);
        await assert.rejects(list, e => e.code === 'AUTH_REQUIRED');
    });
    it('reserves a single connection atomically across concurrent tabs and sessions for one account', async () => {
        const { access } = fixture(); const first = owner(), second = owner();
        await Promise.all([access.check(alice, 'meeting'), access.check({ ...alice }, 'meeting')]);
        assert(access.claim(alice, 'meeting', first).slot);
        assert.equal(access.claim({ ...alice }, 'meeting', second).code, 'ALREADY_IN_MEETING');
        assert(access.claim({ ...alice, source: 'ldap' }, 'meeting', second).slot);
        assert.equal(access.claim(alice, 'another', first).code, 'ALREADY_IN_MEETING');
    });
    it('keeps independent meetings and supports the explicit legacy connection policy', () => {
        const { access } = fixture();
        assert(access.claim(alice, 'meeting', owner()).slot);
        assert(access.claim(alice, 'other', owner()).slot);
        const legacy = fixture({ singleConnection: false }).access;
        assert(legacy.claim(alice, 'meeting', owner()).slot);
        assert(legacy.claim(alice, 'meeting', owner()).slot);
    });
    it('records only actual joined connections, pairs departures and ignores stale or repeated cleanup', () => {
        const { access, events } = fixture(); const first = owner();
        const pending = access.claim(alice, 'meeting', first).slot;
        access.leave(first, 'disconnect'); assert.equal(events.length, 0);
        assert.equal(access.joined(pending, 'old-conference'), false);
        const slot = access.claim(alice, 'meeting', first).slot;
        assert(access.joined(slot, 'conference-one')); assert.equal(access.joined(slot, 'conference-one'), false);
        access.leave(first, 'leave');
        const replacement = owner(), next = access.claim(alice, 'meeting', replacement).slot;
        access.joined(next, 'conference-two');
        assert.equal(access.leave(first, 'disconnect'), false);
        assert.equal(access.claim(alice, 'meeting', owner()).code, 'ALREADY_IN_MEETING');
        access.leave(replacement, 'disconnect');
        assert.deepEqual(events.map(e => e.type), ['joined', 'departed', 'joined', 'departed']);
        assert.equal(events[0].attendanceId, events[1].attendanceId);
        assert.notEqual(events[1].attendanceId, events[2].attendanceId);
        assert.equal(events[1].reason, 'leave'); assert.equal(events[3].reason, 'disconnect');
        for (const e of events) { assert(Object.isFrozen(e)); assert(!/password|sessionId|token|displayName|username/.test(JSON.stringify(e))); }
    });
    it('does not admit a disconnected owner or let failed observers change authorization', async () => {
        const { access } = fixture({ attendance: async () => { throw Error('sink unavailable'); } });
        const connection = owner(); connection.connected = false;
        assert.equal(access.claim(alice, 'meeting', connection).code, 'AUTH_REQUIRED');
        connection.connected = true; const slot = access.claim(alice, 'meeting', connection).slot;
        assert(access.joined(slot, 'conference')); assert(access.leave(connection, 'disconnect'));
        await new Promise(resolve => setImmediate(resolve));
    });
});
