'use strict';

// Only the named instance's protected kaigi.conf controls authorization.
const defaults = Object.freeze({
    ENABLE_CHAT: true, ENABLE_CHAT_TYPING: false, ENABLE_SCREEN_SHARING: true,
    ENABLE_FILE_SHARING: true, ENABLE_POLLS: true, ENABLE_WHITEBOARD: true,
    ENABLE_EDITOR: true, ENABLE_REACTIONS: true, ENABLE_RAISE_HAND: true,
    ENABLE_SHARED_MEDIA: true, ENABLE_VIDEO_ANNOTATIONS: true, ENABLE_RECORDING: true,
});
const obsolete = Object.freeze({
    SHOW_CHAT_BUTTON: 'ENABLE_CHAT', SHOW_SCREEN_BUTTON: 'ENABLE_SCREEN_SHARING',
    SHOW_POLL_BUTTON: 'ENABLE_POLLS', SHOW_WHITEBOARD: 'ENABLE_WHITEBOARD',
    SHOW_EDITOR_BUTTON: 'ENABLE_EDITOR', SHOW_RAISE_HAND: 'ENABLE_RAISE_HAND',
    SHOW_EMOJI: 'ENABLE_REACTIONS', SHOW_SEND_VIDEO: 'ENABLE_SHARED_MEDIA',
    SHOW_DRAWING_BUTTON: 'ENABLE_VIDEO_ANNOTATIONS',
});
function loadFeaturePolicy(values, environment = {}) {
    for (const [old, replacement] of Object.entries(obsolete)) {
        if (Object.hasOwn(values, old) || Object.hasOwn(environment, old)) {
            throw new Error(`${old} is obsolete; use ${replacement} in kaigi.conf`);
        }
    }
    const policy = {};
    for (const [name, fallback] of Object.entries(defaults)) {
        const value = values[name];
        if (value !== undefined && !['true', 'false'].includes(value)) throw new Error(`${name} must be true or false`);
        policy[name] = value === undefined ? fallback : value === 'true';
    }
    policy.ENABLE_CHAT_TYPING &&= policy.ENABLE_CHAT;
    return Object.freeze(policy);
}

const events = Object.freeze({
    message: 'ENABLE_CHAT', chatTyping: 'ENABLE_CHAT_TYPING', chatReaction: 'ENABLE_REACTIONS',
    fileInfo: 'ENABLE_FILE_SHARING', file: 'ENABLE_FILE_SHARING',
    createPoll: 'ENABLE_POLLS', vote: 'ENABLE_POLLS', updatePoll: 'ENABLE_POLLS',
    editPoll: 'ENABLE_POLLS', deletePoll: 'ENABLE_POLLS',
    whiteboardPanelState: 'ENABLE_WHITEBOARD', requestWhiteboardSnapshot: 'ENABLE_WHITEBOARD',
    whiteboardSnapshotResponse: 'ENABLE_WHITEBOARD', wbCanvasToJson: 'ENABLE_WHITEBOARD',
    whiteboardObject: 'ENABLE_WHITEBOARD', whiteboardPointer: 'ENABLE_WHITEBOARD', whiteboardAction: 'ENABLE_WHITEBOARD',
    editorChange: 'ENABLE_EDITOR', editorActions: 'ENABLE_EDITOR', editorReady: 'ENABLE_EDITOR', editorUpdate: 'ENABLE_EDITOR',
    shareVideoAction: 'ENABLE_SHARED_MEDIA', videoDrawing: 'ENABLE_VIDEO_ANNOTATIONS',
    recordingAction: 'ENABLE_RECORDING', getRecUploadToken: 'ENABLE_RECORDING',
});
const screenType = type => ['screenType', 'screen', 'audioTab'].includes(type);
function mediaAllowed(policy, type, kind) {
    const types = { audioType: 'audio', audioTab: 'audio', videoType: 'video', screenType: 'video' };
    return typeof type === 'string' && Object.hasOwn(types, type) && types[type] === kind && (!screenType(type) || policy.ENABLE_SCREEN_SHARING);
}
function packetAllowed(policy, event, payload) {
    if (Object.hasOwn(events, event) && !policy[events[event]]) return false;
    if (event === 'chatReaction' && !policy.ENABLE_CHAT) return false;
    if (event === 'cmd' && payload?.type === 'roomEmoji' && !policy.ENABLE_REACTIONS) return false;
    if (event === 'updatePeerInfo') {
        if (payload?.type === 'hand' && !policy.ENABLE_RAISE_HAND) return false;
        if (screenType(payload?.type) && !policy.ENABLE_SCREEN_SHARING) return false;
        if (payload?.type === 'recording' && !policy.ENABLE_RECORDING) return false;
    }
    if (event === 'produce' && screenType(payload?.appData?.mediaType) && !policy.ENABLE_SCREEN_SHARING) return false;
    return true;
}
function normalizePeer(policy, peer, recordingAllowed) {
    if (!policy.ENABLE_SCREEN_SHARING) peer.peer_screen = false;
    if (!policy.ENABLE_RAISE_HAND) peer.peer_hand = false;
    if (!recordingAllowed) peer.peer_recording = false;
}
function localMediaURL(input, origin) {
    if (typeof input !== 'string' || input.length > 4096) return null;
    try {
        const base = new URL(origin), url = new URL(input, base);
        // Operator-owned static resources only; this route does not redirect or fall through.
        if (!['http:', 'https:'].includes(url.protocol) || url.origin !== base.origin || url.username || url.password ||
            !url.pathname.startsWith('/site-assets/') || !/\.(?:mp4|mp3|webm|ogg)$/i.test(url.pathname) ||
            /%2f|%5c|%2e/i.test(url.pathname)) return null;
        return url.href;
    } catch { return null; }
}
module.exports = { defaults, obsolete, loadFeaturePolicy, packetAllowed, mediaAllowed, normalizePeer, localMediaURL };
