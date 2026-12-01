'use strict';

const { createHash, randomUUID } = require('node:crypto');

// Only verified authentication results enter this function. Keep source namespaces
// separate, preserve canonical username spelling and never use a display name.
function attendeeIdentity(identity) {
    if (!['local', 'ldap', 'http'].includes(identity?.source) || typeof identity.username !== 'string' || !identity.username) {
        throw Error('Verified attendee identity required');
    }
    return Object.freeze({ source: identity.source,
        accountId: createHash('sha256').update(JSON.stringify([identity.source, identity.username])).digest('hex') });
}

function accessSettings(values, absoluteMaxAge) {
    const fail = (reason, setting) => { throw require('./StartupDiagnostics').contextualize(Error('Invalid meeting access configuration'),
        { resource: 'kaigi.conf', reason, setting, operation: 'validate' }); };
    const mode = values.MEETING_AUTHORIZATION_MODE ?? 'local';
    if (!['local', 'meeting-manager'].includes(mode)) fail('meeting_mode', 'MEETING_AUTHORIZATION_MODE');
    // Reserve the explicit mode without inventing an API before Manager agrees
    // its authentication, redemption and admission contracts. Never fall back.
    if (mode === 'meeting-manager') fail('manager_pending', 'MEETING_AUTHORIZATION_MODE');
    const boolean = (name, fallback) => {
        if (values[name] === undefined) return fallback;
        if (!['true', 'false'].includes(values[name])) fail('boolean', name);
        return values[name] === 'true';
    };
    const singleSession = boolean('SINGLE_SESSION_PER_ACCOUNT', false);
    const singleConnection = boolean('SINGLE_CONNECTION_PER_MEETING', true);
    if (singleSession && (absoluteMaxAge <= 0 || !Number.isSafeInteger(absoluteMaxAge * 1000))) fail('session_bound', 'AUTH_SESSION_MAX_AGE');
    return Object.freeze({ mode, singleSession, singleConnection });
}

class LocalMeetingProvider {
    constructor({ authorize, list }) { this.authorize = authorize; this.list = list; }
}

class MeetingAccess {
    constructor({ provider, validateMeeting, validateSession = () => true, singleConnection = true, instance, attendance = () => {} }) {
        this.provider = provider;
        this.validateMeeting = validateMeeting;
        this.validateSession = validateSession;
        this.singleConnection = singleConnection;
        this.instance = instance;
        this.attendance = attendance;
        this.byMeeting = new Map();
        this.byOwner = new Map();
    }
    async check(session, meeting, purpose = 'grant') {
        if (!this.validateSession(session)) return { allowed: false, code: 'AUTH_REQUIRED' };
        if (!this.validateMeeting(meeting)) return { allowed: false, code: 'INVALID_MEETING' };
        try {
            if (!['grant', 'admission'].includes(purpose)) return { allowed: false, code: 'MEETING_NOT_AUTHORIZED' };
            const allowed = await this.provider.authorize(session, meeting, { purpose });
            if (!this.validateSession(session)) return { allowed: false, code: 'AUTH_REQUIRED' };
            if (typeof allowed !== 'boolean') return { allowed: false, code: 'MEETING_BACKEND_UNAVAILABLE' };
            return { allowed, code: allowed ? 'ALLOWED' : 'MEETING_NOT_AUTHORIZED' };
        } catch { return { allowed: false, code: 'MEETING_BACKEND_UNAVAILABLE' }; }
    }
    async list(session) {
        if (!this.validateSession(session)) throw Object.assign(Error('Session expired'), { code: 'AUTH_REQUIRED' });
        try {
            const keys = await this.provider.list(session);
            if (!this.validateSession(session)) throw Object.assign(Error('Session expired'), { code: 'AUTH_REQUIRED' });
            if (!Array.isArray(keys) || !keys.every(key => key === '*' || this.validateMeeting(key))) throw Error('Invalid provider response');
            return [...new Set(keys)];
        } catch (error) { throw Object.assign(Error('Meeting list unavailable'), { code: error.code === 'AUTH_REQUIRED' ? error.code : 'MEETING_BACKEND_UNAVAILABLE' }); }
    }
    occupied(session, meeting, owner) {
        const key = JSON.stringify([attendeeIdentity(session).accountId, meeting]);
        const slot = this.byMeeting.get(key);
        return this.singleConnection && slot && slot.owner !== owner;
    }
    claim(session, meeting, owner) {
        if (owner.connected === false || !this.validateSession(session)) return { code: 'AUTH_REQUIRED' };
        if (!this.validateMeeting(meeting)) return { code: 'INVALID_MEETING' };
        if (this.byOwner.has(owner) || this.occupied(session, meeting, owner)) return { code: 'ALREADY_IN_MEETING' };
        const identity = attendeeIdentity(session);
        const slot = { key: JSON.stringify([identity.accountId, meeting]), owner, identity, meeting,
            attendanceId: randomUUID(), joined: false };
        this.byOwner.set(owner, slot);
        if (this.singleConnection) this.byMeeting.set(slot.key, slot);
        return { slot };
    }
    joined(slot, conferenceId) {
        if (this.byOwner.get(slot.owner) !== slot || slot.joined || slot.owner.connected === false) return false;
        slot.joined = true;
        slot.conferenceId = conferenceId;
        this.emit(slot, 'joined');
        return true;
    }
    leave(owner, reason) {
        const slot = this.byOwner.get(owner);
        if (!slot) return false;
        this.byOwner.delete(owner);
        // Late cleanup from an old connection cannot release a replacement.
        if (this.byMeeting.get(slot.key) === slot) this.byMeeting.delete(slot.key);
        if (slot.joined) this.emit(slot, 'departed', ['leave', 'disconnect', 'shutdown'].includes(reason) ? reason : 'disconnect');
        return true;
    }
    emit(slot, type, reason) {
        const event = Object.freeze({ eventId: randomUUID(), attendanceId: slot.attendanceId, type,
            instance: this.instance, accountId: slot.identity.accountId, meeting: slot.meeting,
            conferenceId: slot.conferenceId, timestamp: new Date().toISOString(), ...(reason ? { reason } : {}) });
        // A local observer must never change admission or retain an unhandled rejection.
        // This is a local lifecycle hook, not a promised Manager wire schema/outbox.
        try { Promise.resolve(this.attendance(event)).catch(() => {}); } catch {}
    }
}

module.exports = { attendeeIdentity, accessSettings, LocalMeetingProvider, MeetingAccess };
