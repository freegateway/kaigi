'use strict';

const LIMITS = Object.freeze({
    MAX_POLLS_PER_ROOM: 20,
    MIN_OPTIONS: 2,
    MAX_OPTIONS: 10,
    MAX_QUESTION_LENGTH: 300,
    MAX_OPTION_LENGTH: 120,
});
const BROADCAST_INTERVAL_MS = 100;
const buckets = new WeakMap();
const broadcasts = new WeakMap();
const rejectionReports = new WeakMap();
const text = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.length <= max;
function isValidInput(data) {
    return (
        data !== null &&
        typeof data === 'object' &&
        !Array.isArray(data) &&
        text(data.question, LIMITS.MAX_QUESTION_LENGTH) &&
        Array.isArray(data.options) &&
        data.options.length >= LIMITS.MIN_OPTIONS &&
        data.options.length <= LIMITS.MAX_OPTIONS &&
        data.options.every((option) => text(option, LIMITS.MAX_OPTION_LENGTH))
    );
}
function parseInput(data, sanitize) {
    if (!isValidInput(data)) return null;
    try {
        const poll = sanitize({ question: data.question, options: data.options });
        return isValidInput(poll) ? poll : null;
    } catch {
        return null;
    }
}
// Separate action buckets permit ordinary create/vote/edit/delete sequences.
// A small burst is accepted, then each action refills at five requests/second.
function takeAction(socket, action, now = Date.now()) {
    let actions = buckets.get(socket);
    if (!actions) {
        actions = new Map();
        buckets.set(socket, actions);
    }
    const capacity = action === 'snapshot' ? 2 : 4;
    const previous = actions.get(action) || { tokens: capacity, time: now };
    const tokens = Math.min(capacity, previous.tokens + Math.max(0, now - previous.time) / 200);
    actions.set(action, { tokens: tokens >= 1 ? tokens - 1 : tokens, time: now });
    return tokens >= 1;
}
function reply(callback, error) {
    if (typeof callback === 'function') callback(error ? { error } : { ok: true });
}
function reject(socket, callback, error, securityEvent) {
    if (error === 'POLL_INVALID') {
        const reports = rejectionReports.get(socket) || 0;
        if (reports < 10) {
            rejectionReports.set(socket, reports + 1);
            securityEvent('socket_event_rejected', socket, 'invalid_poll');
        }
    }
    reply(callback, error);
}
// Bound fan-out across all participants, not just one sender. Send the latest state.
function broadcast(room) {
    if (broadcasts.has(room)) return;
    const timer = setTimeout(() => {
        broadcasts.delete(room);
        room.sendToAll('updatePolls', room.convertPolls(room.getPolls()));
    }, BROADCAST_INTERVAL_MS);
    timer.unref?.();
    broadcasts.set(room, timer);
}
function cancelBroadcast(room) {
    clearTimeout(broadcasts.get(room));
    broadcasts.delete(room);
}
module.exports = {
    LIMITS,
    BROADCAST_INTERVAL_MS,
    isValidInput,
    parseInput,
    takeAction,
    reply,
    reject,
    broadcast,
    cancelBroadcast,
};
