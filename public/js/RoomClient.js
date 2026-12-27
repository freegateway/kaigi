'use strict';

/**
 * MiroTalk SFU - Client component
 *
 * @link    GitHub: https://github.com/miroslavpejic85/mirotalksfu
 * @link    Official Live demo: https://sfu.mirotalk.com
 * @license Open source: AGPLv3 | Commercial/closed source (official channel): https://docs.mirotalk.com/sites/sfu/
 * @author  Miroslav Pejic - miroslav.pejic.85@gmail.com
 * @version 2.6.48
 *
 */

const cfg = {
    useAvatarSvg: true,
};

const POLL_LIMITS = Object.freeze({ MAX_POLLS_PER_ROOM: 20, MAX_OPTIONS: 10,
    MAX_QUESTION_LENGTH: 300, MAX_OPTION_LENGTH: 120 });
const PANEL_SLIDE_OUT_MS = 200; // keep in sync with Room.css
const html = {
    newline: '\n', //'<br />',
    hideMeOn: 'fas fa-user-slash',
    hideMeOff: 'fas fa-user',
    audioOn: 'fas fa-microphone',
    audioOff: 'fas fa-microphone-slash',
    videoOn: 'fas fa-video',
    videoOff: 'fas fa-video-slash',
    userName: 'username notranslate fadein',
    userHand: 'fas fa-hand-paper user-hand pulsate',
    pip: 'fas fa-images',
    fullScreen: 'fas fa-expand',
    fullScreenOn: 'fas fa-compress-alt',
    fullScreenOff: 'fas fa-expand-alt',
    snapshot: 'fas fa-camera-retro',
    sendFile: 'fas fa-upload',
    sendMsg: 'fas fa-paper-plane',
    sendVideo: 'fab fa-youtube',
    ban: 'fas fa-ban',
    kickOut: 'fas fa-times',
    presenterRole: 'fa-solid fa-user-shield',
    presenterRoleRemove: 'fa-solid fa-user-shield',
    ghost: 'fas fa-ghost',
    undo: 'fas fa-undo',
    bg: 'fas fa-circle-half-stroke',
    pin: 'fas fa-map-pin',
    videoPrivacy: 'far fa-circle',
    expand: 'fas fa-ellipsis-vertical',
    hideALL: 'fas fa-eye',
    hideFromGrid: 'fas fa-eye-slash',
    mirror: 'fas fa-arrow-right-arrow-left',
    draw: 'fas fa-pencil-alt',
    text: 'fas fa-font',
    close: 'fas fa-times',
    stop: 'fas fa-circle-stop',
    share: 'fas fa-share-alt',
    robot: 'fas fa-robot',
    volume: 'fas fa-volume-mute',
};

const icons = {
    room: '<i class="fas fa-home"></i>',
    chat: '<i class="fas fa-comments"></i>',
    user: '<i class="fas fa-user"></i>',
    transcript: '<i class="fas fa-closed-captioning"></i>',
    speech: '<i class="fas fa-volume-high"></i>',
    share: '<i class="fas fa-share-alt"></i>',
    ptt: '<i class="fa-solid fa-hand-pointer"></i>',
    lobby: '<i class="fas fa-shield-halved"></i>',
    lock: '<i class="fa-solid fa-lock"></i>',
    unlock: '<i class="fa-solid fa-lock-open"></i>',
    pitchBar: '<i class="fas fa-microphone-lines"></i>',
    speakingHighlight: '<i class="fas fa-user-check"></i>',
    mirror: '<i class="fas fa-arrow-right-arrow-left"></i>',
    sounds: '<i class="fas fa-music"></i>',
    fileSend: '<i class="fa-solid fa-file-export"></i>',
    fileReceive: '<i class="fa-solid fa-file-import"></i>',
    recording: '<i class="fas fa-record-vinyl"></i>',
    moderator: '<i class="fas fa-user-shield"></i>',
    broadcaster: '<i class="fa-solid fa-wifi"></i>',
    codecs: '<i class="fa-solid fa-film"></i>',
    theme: '<i class="fas fa-fill-drip"></i>',
    recSync: '<i class="fa-solid fa-cloud-arrow-up"></i>',
    refresh: '<i class="fas fa-rotate"></i>',
    editor: '<i class="fas fa-pen-to-square"></i>',
    up: '<i class="fas fa-chevron-up"></i>',
    down: '<i class="fas fa-chevron-down"></i>',
    infoBrowser: '<i class="fa-solid fa-globe"></i>',
    infoCpu: '<i class="fa-solid fa-microchip"></i>',
    infoDevice: '<i class="fa-solid fa-laptop"></i>',
    infoEngine: '<i class="fa-solid fa-gear"></i>',
    infoOs: '<i class="fa-solid fa-layer-group"></i>',
    infoDefault: '<i class="fa-solid fa-circle-info"></i>',
    signIn: '<i class="fas fa-sign-in-alt"></i>',
    clock: '<i class="fas fa-clock"></i>',
    infinity: '<i class="fas fa-infinity"></i>',
    arrowRight: '<i class="fas fa-arrow-right"></i>',
    paste: '<i class="fas fa-paste"></i>',
    smile: '<i class="fas fa-face-smile"></i>',
    trash: '<i class="fas fa-trash"></i>',
    youtube: '<i class="fab fa-youtube"></i>',
    times: '<i class="fas fa-times"></i>',
    statusCircle: (status) => `<i class="fa fa-circle ${status}"></i>`,
    robot: '<i class="fas fa-robot"></i>',
};

const image = {
    about: '../images/mirotalk-logo.gif',
    avatar: '../images/logo.svg',
    audio: '../images/audio.gif',
    noiseSuppression: '../images/noise-suppression.svg',
    rec: '../images/rec.png',
    recording: '../images/recording.png',
    delete: '../images/delete.png',
    locked: '../images/locked.png',
    mute: '../images/mute.png',
    hide: '../images/hide.png',
    stop: '../images/stop.png',
    unmute: '../images/unmute.png',
    unhide: '../images/unhide.png',
    start: '../images/start.png',
    users: '../images/participants.png',
    user: '../images/participant.png',
    username: '../images/user.png',
    videoShare: '../images/video-share.png',
    message: '../images/message.png',
    share: '../images/share.png',
    exit: '../images/exit.png',
    feedback: '../images/feedback.png',
    lobby: '../images/lobby.png',
    email: '../images/email.png',
    chatgpt: '../images/chatgpt.png',
    deepSeek: '../images/deepSeek.png',
    all: '../images/all.png',
    forbidden: '../images/forbidden.png',
    broadcasting: '../images/broadcasting.png',
    network: '../images/network.gif',
    rtmp: '../images/rtmp.png',
    save: '../images/save.png',
    transcription: '../images/transcription.png',
    back: '../images/back.png',
    blur: '../images/blur.png',
    blurLow: '../images/blur-low.png',
    blurHigh: '../images/blur-high.png',
    transparentBg: '../images/transparentBg.png',
    link: '../images/link.png',
    upload: '../images/upload.png',
    virtualBackground: {
        one: '../images/virtual-background/default/background-1.jpg',
        two: '../images/virtual-background/default/background-2.webp',
        three: '../images/virtual-background/default/background-3.jpg',
        four: '../images/virtual-background/default/background-4.jpg',
        five: '../images/virtual-background/default/background-5.jpg',
        six: '../images/virtual-background/default/background-6.jpg',
        seven: '../images/virtual-background/default/background-7.jpg',
        eight: '../images/virtual-background/default/background-8.jpg',
        nine: '../images/virtual-background/default/background-9.jpg',
        ten: '../images/virtual-background/default/background-10.jpg',
        eleven: '../images/virtual-background/default/background-11.gif',
    },
};

const mediaType = {
    audio: 'audioType',
    audioTab: 'audioTab',
    video: 'videoType',
    camera: 'cameraType',
    screen: 'screenType',
    speaker: 'speakerType',
};

const _EVENTS = {
    openRoom: 'openRoom',
    exitRoom: 'exitRoom',
    startRec: 'startRec',
    pauseRec: 'pauseRec',
    resumeRec: 'resumeRec',
    stopRec: 'stopRec',
    raiseHand: 'raiseHand',
    lowerHand: 'lowerHand',
    startVideo: 'startVideo',
    pauseVideo: 'pauseVideo',
    resumeVideo: 'resumeVideo',
    stopVideo: 'stopVideo',
    startAudio: 'startAudio',
    pauseAudio: 'pauseAudio',
    resumeAudio: 'resumeAudio',
    stopAudio: 'stopAudio',
    startScreen: 'startScreen',
    pauseScreen: 'pauseScreen',
    resumeScreen: 'resumeScreen',
    stopScreen: 'stopScreen',
    roomLock: 'roomLock',
    lobbyOn: 'lobbyOn',
    lobbyOff: 'lobbyOff',
    joinLockOn: 'joinLockOn',
    joinLockOff: 'joinLockOff',
    roomUnlock: 'roomUnlock',
    hostOnlyRecordingOn: 'hostOnlyRecordingOn',
    hostOnlyRecordingOff: 'hostOnlyRecordingOff',
    startRTMP: 'startRTMP',
    stopRTMP: 'stopRTMP',
    endRTMP: 'endRTMP',
    startRTMPfromURL: 'startRTMPfromURL',
    stopRTMPfromURL: 'stopRTMPfromURL',
    endRTMPfromURL: 'endRTMPfromURL',
};

// Enums
const enums = {
    recording: {
        started: 'Started conference recording',
        start: 'Start conference recording',
        stop: 'Stop conference recording',
    },
    //...
};

// Recording
let recordedBlobs = [];

class RoomClient {
    constructor(
        localAudioEl,
        remoteAudioEl,
        videoMediaContainer,
        videoPinMediaContainer,
        mediasoupClient,
        socket,
        room_id,
        peer_name,
        peer_uuid,
        peer_info,
        isAudioAllowed,
        isVideoAllowed,
        isScreenAllowed,
        joinRoomWithScreen,
        isSpeechSynthesisSupported,
        transcription,
        successCallback
    ) {
        this.room_id = room_id;
        this.peer_id = socket.id;
        this.peer_name = peer_name;
        this.peer_uuid = peer_uuid;
        this.peer_info = peer_info;
        this.peer_avatar = peer_info.peer_avatar;

        // Device type
        this.isDesktopDevice = peer_info.is_desktop_device;
        this.isMobileDevice = peer_info.is_mobile_device;
        this.isMobileSafari = this.isMobileDevice && peer_info.browser_name.toLowerCase().includes('safari');
        // All iOS browsers use the OS audio session, including iPad desktop mode.
        this.isIOSDevice = peer_info.os_name === 'iOS' || !!peer_info.is_ipad_pro_device;
        this.isMicReleasedOnMute = false;

        this.pendingSinkId = null; // store desired sink id until next user gesture

        // Remote <audio> elements whose playback was blocked by the browser autoplay policy (e.g. Safari)
        this.blockedAudioElements = new Set();
        this.audioUnlockPrompt = null;
        this.audioUnlockListening = false;
        this.onAudioUnlockGesture = () => this.unlockBlockedAudio();
        this.onAudioVisibilityChange = () => {
            if (!document.hidden) this.resumeInterruptedAudio();
        };
        document.addEventListener('visibilitychange', this.onAudioVisibilityChange);

        this.localAudioEl = localAudioEl;
        this.remoteAudioEl = remoteAudioEl;
        this.videoMediaContainer = videoMediaContainer;
        this.videoPinMediaContainer = videoPinMediaContainer;
        this.mediasoupClient = mediasoupClient;

        // Handle Socket
        this.socket = socket;
        this.reconnectAlert = null;
        this.reconnectBanner = null;
        this.reconnectBannerHideTimer = null;
        this.maxReconnectAttempts = Number(this.socket?.io?.opts?.reconnectionAttempts) || 10;
        this.reconnectInterval = Number(this.socket?.io?.opts?.reconnectionDelay) || 3000;
        this.maxReconnectInterval = Number(this.socket?.io?.opts?.reconnectionDelayMax) || 15000;
        this.serverAwayShown = false;
        this.serverRestarting = false;
        this.signalingDisconnected = false;
        this.reloadPending = false;
        this.reconnectAuthenticationFailed = false;
        this.reconnectReloadTimer = null;
        this.reconnectMediaState = null;
        this.silentReconnect = false; // If true, no popup will be shown on reconnect

        this.cacheReconnectBannerElements();

        // Handle ICE
        this.iceRestarting = false;
        this.iceProducerRestarting = false;
        this.iceConsumerRestarting = false;

        // RTMP selected file name
        this.selectedRtmpFilename = '';

        // Moderator
        this._moderator = {
            video_start_privacy: false,
            audio_start_muted: false,
            video_start_hidden: false,
            noise_suppression_start_off: false,
            audio_cant_unmute: false,
            video_cant_unhide: false,
            screen_cant_share: false,
            screen_annotations_cant_draw: false,
            chat_cant_privately: false,
            chat_cant_publicly: false,
            chat_cant_chatgpt: false,
            chat_cant_deep_seek: false,
            media_cant_sharing: false,
            polls_cant_create: false,
        };

        // Chat messages
        this.chatMessageLengthCheck = false;
        this.chatMessageLength = 4000; // chars
        this.chatMessageTimeLast = 0;
        this.chatMessageTimeBetween = 1000; // ms
        this.chatMessageNotifyDelay = 10000; // ms
        this.chatMessageSpamCount = 0;
        this.chatMessageSpamCountToBan = 10;
        this.chatPeerId = 'all';
        this.chatDraftPeerId = 'all';
        this.chatDrafts = new Map();
        this.chatDraftGeneration = 0;
        this.chatDraftsDisposed = false;
        this.chatPeerName = 'all';
        this.chatTypingIndicator = BUTTONS.chat?.chatTyping === true;
        this.chatTypingEmitInterval = 2000;
        this.chatTypingIdleTimeout = 3000;
        this.chatTypingExpire = 5000;
        this.chatTypingActive = false;
        this.chatTypingTo = null;
        this.chatTypingLastEmit = 0;
        this.chatTypingStopTimer = null;
        this.chatTypingPeers = new Map();
        this.chatPeerAvatar = '';
        this.unreadMessageCounts = {};

        this.dominantSpeaker = false;
        this.isAudioAllowed = isAudioAllowed;
        this.isVideoAllowed = isVideoAllowed;
        this.isScreenAllowed = isScreenAllowed;
        this.joinRoomWithScreen = joinRoomWithScreen;
        this.producerTransport = null;
        this.consumerTransport = null;
        this.device = null;

        // DataChannel chat
        this.chatDataProducer = null;
        this.chatDataConsumers = new Map();
        this.iceRestartingTransports = new WeakSet();
        this.useDataChannel = true; // prefer DataChannel for chat

        this.isScreenShareSupported =
            navigator.getDisplayMedia || navigator.mediaDevices.getDisplayMedia ? true : false;

        this.isMySettingsOpen = false;
        this.networkStats = new NetworkStats({
            getId: (id) => this.getId(id),
            isActive: () => {
                const tabNetwork = this.getId('tabNetwork');
                return this.isMySettingsOpen && tabNetwork && tabNetwork.style.display === 'block';
            },
            getTransports: () => ({
                producerTransport: this.producerTransport,
                consumerTransport: this.consumerTransport,
            }),
        });

        this._isConnected = false;
        this.isVideoBarDropDownOpen = false;
        this.isDocumentOnFullScreen = false;
        this.isVideoOnFullScreen = false;
        this.isVideoFullScreenSupported = this.isFullScreenSupported();
        this.isVideoPictureInPictureSupported = document.pictureInPictureEnabled;
        this.isZoomCenterMode = false;
        this.isChatOpen = false;
        this.isChatEmojiOpen = false;
        this.isChatEmojiLocked = false;
        this.isPollOpen = false;
        this.isPollPinned = false;
        this.isPollMaximized = false;
        this.isEditorOpen = false;
        this.isEditorLocked = false;
        this.isEditorPinned = false;
        this.isEditorPrivate = false;
        this.collabEditorDelta = null;
        this._privatePersistTimer = null;
        this.isBreakoutPinned = false;
        this.isBreakoutMaximized = false;
        this.isSpeechSynthesisSupported = isSpeechSynthesisSupported;
        this.isParticipantsOpen = false;
        this.isChatOpenedByParticipantsBtn = false;
        this.speechInMessages = false;
        this.speechUtterances = new Set();
        this.speechMicrophoneTracks = new Map();
        this.speechWatchdog = null;
        this.showChatOnMessage = true;
        this.isChatBgTransparent = false;
        this.isVideoPinned = false;
        this.isApplyingParticipantViewMode = false;
        this.participantViewRestoreTimer = null;
        this.isFollowMeActive = false;
        this.isChatPinned = false;
        this.chatSlideOutTimer = null;
        this.isChatMaximized = false;
        this.isToggleUnreadMsg = false;
        this.isToggleRaiseHand = false;
        this.roomEmojiBurstState = {
            startedAt: 0,
            anchorX: 0,
            anchorY: 0,
            count: 0,
        };
        this.pinnedVideoPlayerId = null;
        this.camVideo = false;
        this.videoQualitySelectedIndex = 0;

        this.pollSelectedOptions = {};
        this.pollsCount = 0;
        this.chatGPTContext = [];
        this.deepSeekContext = [];
        this.chatGPTEnabled = false;
        this.chatMessages = [];
        this.leftMsgAvatar = null;
        this.rightMsgAvatar = null;

        this.localVideoElement = null;
        this.localVideoStream = null;
        this.localAudioStream = null;
        this.localScreenStream = null;

        // Room Password
        this.RoomIsLocked = false;
        this.RoomPassword = false;
        this.RoomPasswordValid = false;

        // Room Lobby
        this.RoomIsLobby = false;
        this.RoomLobbyAccepted = false;
        this.lobbyPears = {};

        this.transcription = transcription;

        // RTMP Streamer
        this.rtmpFileStreamer = false;
        this.rtmpUrltSreamer = false;

        // File transfer settings
        this.fileToSend = null;
        this.fileReader = null;
        this.receiveBuffer = [];
        this.receivedSize = 0;
        this.incomingFileInfo = null;
        this.incomingFileData = null;
        this.sendInProgress = false;
        this.receiveInProgress = false;
        this.fileSharingInput = '*';
        this.chunkSize = 1024 * 16; // 16kb/s

        // Recording
        this._isRecording = false;
        this.recordingAllowed = true;
        this._recStartTs = null;
        this.mediaRecorder = null;
        this._recordingSave = null;
        this._forcedExitPending = false;
        this.audioRecorder = null;
        this.screenAudioRecorder = null; // mixes participant audio with system/tab audio
        this.recScreenStream = null;
        this.recScreenAudioTracks = []; // raw system/tab audio tracks to stop on recording end
        this.recording = {
            recSyncServerRecording: false,
            recSyncServerToS3: false,
            recSyncServerEndpoint: '',
        };
        this.recSyncTime = 4000; // 4 sec
        this.recSyncChunkSize = 1000000; // 1MB
        this.recUploadToken = ''; // Per-session token authorizing /recSync* uploads (issued on join)
        this.rtmpStreamToken = ''; // Per-session token authorizing the /rtmp streamer page (issued on join)
        this.sessionId = ''; // Server-side unique conference-instance ID (issued on join)

        // Encodings
        // Opt-in RTP header extensions (mediasoup-client 3.23.0+), currently honored only by Chrome.
        // Example: { 'http://www.webrtc.org/experiments/rtp-hdrext/abs-capture-time': true }
        this.forcedRtpExtensions = null;
        this.preferLocalCodecsOrder = false; // Prefer local codecs order
        this.forceVP8 = false; // Force VP8 codec for webcam and screen sharing
        this.forceVP9 = false; // Force VP9 codec for webcam and screen sharing
        this.forceH264 = false; // Force H264 codec for webcam and screen sharing
        this.forceAV1 = false; // Force AV1 codec for webcam and screen sharing
        this.enableWebcamLayers = true; // Enable simulcast or SVC for webcam
        this.enableSharingLayers = true; // Enable simulcast or SVC for screen sharing
        this.numSimulcastStreamsWebcam = 3; // Number of streams for simulcast in webcam
        this.numSimulcastStreamsSharing = 1; // Number of streams for simulcast in screen sharing
        this.webcamScalabilityMode = 'L3T3'; // Scalability Mode for webcam | 'L1T3' for VP8/H264 (in each simulcast encoding), 'L3T3_KEY' for VP9
        this.sharingScalabilityMode = 'L1T3'; // Scalability Mode for screen sharing | 'L1T3' for VP8/H264 (in each simulcast encoding), 'L3T3' for VP9

        // Reduce mobile camera encoding load while retaining explicit quality/FPS choices.
        this.mobileDefaultVideoQuality = 'vga';
        this.mobileDefaultVideoFps = 20;
        this.numSimulcastStreamsWebcamMobile = 2;
        this.mobileWebcamMaxBitrate = 700000;
        this.mobileWebcamMaxBitrateHD = 1500000;
        this.mobileWebcamLowMaxBitrate = 150000;

        this.myVideoEl = null;
        this.myAudioEl = null;
        this.showPeerInfo = false; // on peerName mouse hover show additional info

        // Noise Suppression
        this.RNNoiseProcessor = null;
        this.noiseSuppressionRequest = 0;
        this.microphoneRequest = 0;
        this.cameraRequest = 0;
        this.isRNNoiseSupported = true; // Will be set to false if AudioWorklet/WASM not available

        this.videoProducerId = null;
        this.screenProducerId = null;
        this.audioProducerId = null;
        this.audioConsumers = new Map();

        this.masterOutputVolume = 1; // 0..1 master speaker volume, multiplied with each per-peer volume

        this.peers = new Map();
        this.consumers = new Map();
        this.consumersProducer = new Map(); // producer_id -> consumer_id (reconcile/dedup)
        this.consumingProducers = new Set(); // producer_ids with an in-flight consume() (dedup)
        this.resumedConsumers = new Set(); // consumer_ids confirmed resumed (skip redundant reconcile)
        this.producers = new Map();
        this.producerLabel = new Map();
        this.eventListeners = new Map();
        this.consumerReconcileInterval = null;
        this.consumerReconcileInProgress = false;

        this.debug = false;
        this.debug ? window.localStorage.setItem('debug', 'mediasoup*') : window.localStorage.removeItem('debug');

        // TEST PURPOSES
        this.test = {
            device: {
                enabled: false,
                handlerName: 'Chrome111', // |Chrome74|Firefox120|Safari12|ReactNative106|
            },
        };

        console.log('06 ----> Load MediaSoup Client v', mediasoupClient.version);
        console.log('06.1 ----> PEER_ID', this.peer_id);

        Object.keys(_EVENTS).forEach((evt) => {
            this.eventListeners.set(evt, []);
        });

        this.socket.request = function request(type, data = {}, timeout = 20000) {
            return new Promise((resolve, reject) => {
                let settled = false;
                let timer = null;
                const finish = (fn, arg) => {
                    if (settled) return;
                    settled = true;
                    if (timer) clearTimeout(timer);
                    fn(arg);
                };
                if (timeout && timeout > 0) {
                    timer = setTimeout(() => {
                        finish(reject, new Error(`Request '${type}' timed out after ${timeout}ms`));
                    }, timeout);
                }
                socket.emit(type, data, (response) => {
                    if (response && response.error) {
                        if (response.code || typeof response.error === 'object') {
                            const error = new Error(
                                typeof response.error === 'string'
                                    ? response.error
                                    : response.error.message || 'Request failed'
                            );
                            error.code = response.code || response.error.code;
                            error.retryable = response.retryable ?? response.error.retryable;
                            finish(reject, error);
                        } else {
                            finish(reject, response.error);
                        }
                    } else {
                        finish(resolve, response);
                    }
                });
            });
        };

        this.socket.requestWithRetry = async function requestWithRetry(
            type,
            data = {},
            { attempts = 3, timeout = 5000, delay = 500 } = {}
        ) {
            let lastError;
            for (let attempt = 1; attempt <= attempts; attempt++) {
                try {
                    return await socket.request(type, data, timeout);
                } catch (error) {
                    lastError = error;
                    if (error.retryable === false) break;
                    if (attempt < attempts) {
                        console.warn(`Retrying '${type}' request`, { attempt, error });
                        await new Promise((resolve) => setTimeout(resolve, delay * attempt));
                    }
                }
            }
            throw lastError;
        };

        // ####################################################
        // CREATE ROOM AND JOIN
        // ####################################################

        this.createRoom(this.room_id).then(async () => {
            const data = {
                room_id: this.room_id,
                peer_info: this.peer_info,
            };
            await this.join(data);
            this.initSockets();
            this.socket.emit('editorReady');
            this._isConnected = true;
            successCallback();
        }).catch((error) => {
            console.warn('Unable to enter meeting', error);
            window.location.replace('/?select=1');
        });
    }

    // ####################################################
    // GET STARTED
    // ####################################################

    async getCreateRoomToken(room_id) {
        const response = await fetch('/auth/meeting/create-token', {
            method: 'POST', credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${this.peer_info.peer_token}` },
            body: JSON.stringify({ meeting: room_id }),
        });
        if (!response.ok) throw new Error('Meeting creation not authorized');
        return (await response.json()).token;
    }

    async createRoom(room_id) {
        const token = await this.getCreateRoomToken(room_id);
        await this.socket
            .request('createRoom', {
                room_id,
                peer_token: this.peer_info.peer_token,
                token,
            })
            .catch((err) => {
                if (err !== 'already exists' && err?.message !== 'already exists') throw err;
            });
    }

    async join(data) {
        this.whiteboardSnapshotPending = true;
        this.whiteboardObjectBuffer = [];
        this.socket
            .request('join', data)
            .then(async (room) => {
                console.log('##### JOIN ROOM #####', room);

                if (room?.maxParticipantsReached) {
                    console.warn('00-WARNING ----> Room is full, maximum participants reached!');
                    endRoomSession();
                    return popupHtmlMessage(
                        null,
                        image.forbidden,
                        'Join meeting',
                        `Room is full, maximum participants${room?.maxParticipants ? ` (${room.maxParticipants})` : ''} reached!`,
                        'center',
                        '/',
                        false
                    );
                }

                if (room === 'invalid') {
                    console.warn('00-WARNING ----> Invalid Room name! Path traversal pattern detected!');
                    return this.roomInvalid();
                }

                if (room === 'alreadyInMeeting' || room === 'meetingServiceUnavailable') {
                    return popupHtmlMessage(null, image.forbidden, 'Join meeting',
                        room === 'alreadyInMeeting'
                            ? 'You are already connected to this meeting. Leave it in the other tab or window before joining here.'
                            : 'Meeting authorization is temporarily unavailable. Please try again later.',
                        'center', '/', false);
                }

                if (room === 'notAllowed') {
                    console.warn(
                        '00-WARNING ----> Room is Unauthorized for current user, please provide a valid room name for this user'
                    );
                    return this.userRoomNotAllowed();
                }

                if (room === 'unauthorized') {
                    console.warn(
                        '00-WARNING ----> Room is Unauthorized for current user, please provide a valid username and password'
                    );
                    return this.userUnauthorized();
                }

                if (room === 'isJoinLocked') {
                    console.warn('00-WARNING ----> Room is Locked for new participants');
                    return this.roomJoinLocked();
                }

                if (room === 'isLocked') {
                    this.RoomIsLocked = true;
                    this.event(_EVENTS.roomLock);
                    console.warn('00-WARNING ----> Room is Locked, Try to unlock by the password');
                    return this.unlockTheRoom();
                }

                if (room === 'isLobby') {
                    this.RoomIsLobby = true;
                    this.event(_EVENTS.lobbyOn);
                    console.warn('00-WARNING ----> Room Lobby Enabled, Wait to confirm my join');
                    return this.waitJoinConfirm();
                }

                if (room === 'isBanned') {
                    console.warn('00-WARNING ----> You are Banned from the Room!');
                    return this.isBanned();
                }

                if (room === 'isNameInUse') {
                    console.warn('00-WARNING ----> Username already in use');
                    return this.userNameAlreadyInRoom();
                }

                // ##########################################
                this.peers = new Map(JSON.parse(room.peers));
                // ##########################################

                // Store the per-session token used to authorize server recording uploads
                this.recordingAllowed = room.recordingAllowed !== false;
                this.recUploadToken = ''; // Issued for one file when recording starts.
                if (!this.recordingAllowed) {
                    document.documentElement.classList.add('meeting-recording-disabled');
                    document.getElementById('meetingRecordingPolicy').hidden = false;
                    hide(startRecButton);
                    hide(tabRecordingBtn);
                    hide(recordingActionButton);
                }

                // Store the per-session token used to authorize the RTMP streamer page
                if (room.rtmpStreamToken) this.rtmpStreamToken = room.rtmpStreamToken;

                // Store the server-side unique conference-instance ID for this room instance
                if (room.sessionId) this.sessionId = room.sessionId;

                this.socket.emit('requestWhiteboardSnapshot');
                await this.joinAllowed(room);
            })
            .catch((error) => {
                console.error('Join error:', error);
                //
                popupHtmlMessage(null, image.network, 'Join meeting', error, 'center', false, true);
            });
    }

    async joinAllowed(room) {
        console.log('07 ----> Join Room allowed');

        await this.handleRoomInfo(room);

        await this.loadDeviceAndInitTransports();

        // ###############################################
        this.socket.emit('getProducers'); // newProducers
        // ###############################################

        // Periodically reconcile consumers so a missed newProducers broadcast or a failed
        // resume can't leave a peer permanently silent for one participant.
        this.startConsumerReconcile();

        // Initialize chat DataChannel
        await this.initChatDataProducer();

        // Request existing data producers from other peers
        this.socket.emit('getDataProducers');

        if (isBroadcastingEnabled) {
            isPresenter ? await this.startLocalMedia() : this.handleRoomBroadcasting();
        } else {
            await this.startLocalMedia();
        }

        // Ensure my own tile shows the presenter shield once media/tile exists,
        // regardless of the order in which the local video tile was built.
        this.updatePeerPresenterBadge(this.peer_id, isPresenter);
    }

    async loadDeviceAndInitTransports() {
        // Get Router Capabilities
        const routerRtpCapabilities = await this.socket.request('getRouterRtpCapabilities');
        routerRtpCapabilities.headerExtensions = routerRtpCapabilities.headerExtensions.filter(
            (ext) => ext.uri !== 'urn:3gpp:video-orientation'
        );

        // Load device
        this.device = await this.loadDevice(routerRtpCapabilities);
        console.log('07.3 ----> Get Router Rtp Capabilities codecs: ', this.device.rtpCapabilities.codecs);

        // Init Send/Receive Transports
        await this.initTransports(this.device);
    }

    async handleRoomInfo(room) {
        // ##########################################
        this.peers = new Map(JSON.parse(room.peers));
        // ##########################################

        console.log('07.0 ----> Room Survey', room.survey);
        survey = room.survey;

        console.log('07.0 ----> Room Leave Redirect', room.redirect);
        redirect = room.redirect;

        participantsCount = this.peers.size;
        setWhiteboardParticipantNames(room.config?.whiteboardParticipantNames === true);

        // ME
        for (let peer of Array.from(this.peers.keys()).filter((id) => id == this.peer_id)) {
            let my_peer_info = this.peers.get(peer).peer_info;
            console.log('07.1 ----> My Peer info', my_peer_info);
            isPresenter = my_peer_info.peer_presenter;
            this.peer_info.peer_presenter = isPresenter;
            this.getId('isUserPresenter').dataset.presenter = String(!!isPresenter);
            window.localStorage.isReconnected = false;

            // GLOBAL LOBBY ENABLED
            if (room?.globalLobby) {
                if (isPresenter) {
                    localStorageSettings.lobby = true;
                    lS.setSettings(localStorageSettings);
                    console.warn('7.1-WARNING ----> GLOBAL Room Lobby detected, save the config');
                }
                rc.roomAction('globalLobbyOn', true, false);
                console.warn('7.1-WARNING ----> GLOBAL Room Lobby detected');
            }

            // both at join and when a peer is promoted/demoted mid-session.

            handleRules(isPresenter);

            // ###################################################################################################
            isBroadcastingEnabled = isPresenter && !room.broadcasting ? isBroadcastingEnabled : room.broadcasting;
            console.log('07.1 ----> ROOM BROADCASTING', isBroadcastingEnabled);
            // ###################################################################################################

            if (BUTTONS.settings.tabRecording) {
                room.config.hostOnlyRecording
                    ? (console.log('07.1 ----> WARNING Room Host only recording enabled'),
                      this.event(_EVENTS.hostOnlyRecordingOn))
                    : this.event(_EVENTS.hostOnlyRecordingOff);
            }

            this.event(room.config.isJoinLocked ? _EVENTS.joinLockOn : _EVENTS.joinLockOff);

            // ###################################################################################################
            if (room.recording) this.recording = room.recording;
            if (room.recording && room.recording.recSyncServerRecording) {
                console.log('07.1 WARNING ----> SERVER SYNC RECORDING ENABLED!', this.recording);
                this.recording.recSyncServerRecording = localStorageSettings.rec_server;
                if (BUTTONS.settings.tabRecording && !room.config.hostOnlyRecording) {
                    show(roomRecordingServer);
                }
                switchServerRecording.checked = this.recording.recSyncServerRecording;
            }
            console.log('07.1 ----> SERVER SYNC RECORDING', this.recording);
            // ###################################################################################################

            // Handle Room moderator rules
            if (room.moderator && (!isRulesActive || !isPresenter)) {
                console.log('07.2 ----> ROOM MODERATOR', room.moderator);

                // Update `this._moderator` with properties from `room.moderator`, keeping existing ones.
                this._moderator = { ...this._moderator, ...room.moderator };

                if (this._moderator.video_start_privacy || localStorageSettings.moderator_video_start_privacy) {
                    this.peer_info.peer_video_privacy = true;
                    this.emitCmd({
                        type: 'privacy',
                        peer_id: this.peer_id,
                        active: true,
                        broadcast: true,
                    });
                    this.userLog('warning', 'The Moderator starts your video in privacy mode', 'top-end');
                }
                if (this._moderator.audio_start_muted && this._moderator.video_start_hidden) {
                    this.userLog('warning', 'The Moderator disabled your audio and video', 'top-end');
                } else {
                    if (this._moderator.audio_start_muted && !this._moderator.video_start_hidden) {
                        this.userLog('warning', 'The Moderator disabled your audio', 'top-end');
                    }
                    if (!this._moderator.audio_start_muted && this._moderator.video_start_hidden) {
                        this.userLog('warning', 'The Moderator disabled your video', 'top-end');
                    }
                }
                if (this._moderator.noise_suppression_start_off) {
                    this.applyPeerNoiseSuppression(false, 'The Moderator starts your noise suppression off');
                }
                //
                this._moderator.audio_cant_unmute ? hide(tabAudioDevicesBtn) : show(tabAudioDevicesBtn);
                this._moderator.video_cant_unhide ? hide(tabVideoDevicesBtn) : show(tabVideoDevicesBtn);
                if (this._moderator.video_cant_unhide) hide(tabVirtualBackgroundBtn);
                updateDevicesNavLabel();
            }
            // Handle Follow Me state for late joiners
            if (room.followMe && room.followMe.enabled && !isPresenter) {
                this._pendingFollowMe = room.followMe;
            }
            this.chatGPTEnabled = room.chatGPTEnabled || false;
            // Whisper server-side transcription
            this.whisperEnabled = false;
            if (typeof transcription !== 'undefined' && transcription) {
                transcription.whisper.isEnabled = this.whisperEnabled;
                transcription.whisper.segmentMs = (room.whisperSegmentSeconds || 5) * 1000;
                this.whisperEnabled ? show('transcriptWhisperLi') : hide('transcriptWhisperLi');
            }
            // Check che RTMP config
            if (room.rtmp) {
                console.log('RTMP config', room.rtmp);
                const { enabled, fromFile, fromUrl, fromStream, allowCustomUrl } = room.rtmp;
                this.initRtmpQualitySelect(room.rtmp);
                elemDisplay('tabRTMPStreamingBtn', enabled, 'flex');
                elemDisplay('rtmpFromFile', fromFile);
                elemDisplay('rtmpFromUrl', fromUrl);
                elemDisplay('rtmpFromStream', fromStream);
                elemDisplay('rtmpCustomDestination', allowCustomUrl);
                elemDisplay('rtmpDestinationToggle', allowCustomUrl, 'inline-flex');
                initRtmpModeTabs({ fromFile, fromUrl, fromStream });
                if (allowCustomUrl) this.initRtmpCustomDestination();
                if (!fromFile && !fromUrl && !fromStream) {
                    elemDisplay('tabRTMPStreamingBtn', false);
                }
            }
            // There is polls
            if (room.thereIsPolls) {
                this.socket.emit('updatePoll');
            }
            // Host protected enabled in the server side
            if (room.hostProtected) {
                RoomURL = window.location.origin + '/';
            }

            // Share Media Data on Join
            if (
                room.shareMediaData &&
                Object.keys(room.shareMediaData).length !== 0 &&
                room.shareMediaData.action === 'open'
            ) {
                this.shareVideoAction(room.shareMediaData);
            }

            // Dominant Speaker
            this.dominantSpeaker = room.dominantSpeaker || false;
            if (this.dominantSpeaker) {
                show('audioFocusControlsDiv');
                show('dominantSpeakerFocusDiv');
            }

            // Open Chat on Join
            if (chat) {
                const chatButton = getId('chatButton');
                if (chatButton) {
                    chatButton.click();
                }
            }
        }

        // PARTICIPANTS
        for (let peer of Array.from(this.peers.keys()).filter((id) => id !== this.peer_id)) {
            let peer_info = this.peers.get(peer).peer_info;
            // console.log('07.1 ----> Remote Peer info', peer_info);
            const { peer_id, peer_name, peer_avatar, peer_presenter, peer_video, peer_recording, peer_lobby } =
                peer_info;

            if (peer_lobby) {
                this.lobbyAddPear({ peer_id, peer_avatar, peer_name });
                continue;
            }

            const canSetVideoOff = !isBroadcastingEnabled || (isBroadcastingEnabled && peer_presenter);

            if (!peer_video && canSetVideoOff) {
                console.log('Detected peer video off ' + peer_name);
                this.setVideoOff(peer_info, true);
            }

            if (peer_recording) {
                this.handleRecordingAction({
                    peer_id: peer_id,
                    peer_name: peer_name,
                    peer_avatar: peer_avatar,
                    action: enums.recording.started,
                });
            }
        }

        this.refreshParticipantsCount();

        console.log('07.2 Participants Count ---->', participantsCount);

        if (BUTTONS.popup.shareRoomPopup && notify && participantsCount == 1) {
            shareRoom();
        } else {
            if (this.isScreenAllowed) {
                this.shareScreen();
            }
            sound('joined');
        }
    }

    async loadDevice(routerRtpCapabilities) {
        if (!routerRtpCapabilities) {
            console.error('Router RTP Capabilities are required to load the device.');
            this.userLog('error', 'Router RTP Capabilities are missing.', 'center', 6000);
            return null;
        }

        let device;
        try {
            const deviceOptions = {};
            if (this.test.device.enabled) deviceOptions.handlerName = this.test.device.handlerName;
            if (this.forcedRtpExtensions) deviceOptions.forcedRtpExtensions = this.forcedRtpExtensions;

            device = await this.mediasoupClient.Device.factory(deviceOptions);

            console.log('Device created successfully:', device.handlerName);
        } catch (error) {
            if (error.name === 'UnsupportedError') {
                console.error('Browser not supported:', error);
                this.userLog('error', 'Browser not supported. Please try a different browser.', 'center', 6000);
            } else {
                console.error('Error creating device:', error);
                this.userLog('error', `Failed to create device: ${error.message}`, 'center', 6000);
            }
            return null;
        }

        try {
            await device.load({
                routerRtpCapabilities,
                preferLocalCodecsOrder: !!this.preferLocalCodecsOrder,
            });
            console.log(
                `Device loaded successfully with router RTP capabilities (preferLocalCodecsOrder: ${!!this.preferLocalCodecsOrder})`,
                device.rtpCapabilities
            );
        } catch (error) {
            console.error('Error loading device with router RTP capabilities:', error);
            this.userLog('error', `Failed to load device: ${error.message}`, 'center', 6000);
            return null;
        }

        return device;
    }

    // ####################################################
    // TRANSPORTS
    // ####################################################

    async initTransports(device) {
        await this.initProducerTransport(device);
        await this.initConsumerTransport(device);
    }

    // ####################################################
    // PRODUCER TRANSPORT
    // ####################################################

    async initProducerTransport(device) {
        const producerTransportData = await this.socket.request('createWebRtcTransport', {
            forceTcp: false,
            rtpCapabilities: device.rtpCapabilities,
        });

        if (producerTransportData.error) {
            console.error('Producer Transport creation failed', producerTransportData.error);
            return null;
        }

        this.producerTransport = device.createSendTransport(producerTransportData);
        this.setupProducerTransportHandlers();
        return this.producerTransport;
    }

    setupProducerTransportHandlers() {
        // Bind every handler to this specific transport: after a recovery `this.producerTransport`
        // points to a new instance and late events from the old one must not act on it.
        const transport = this.producerTransport;
        const isCurrent = () => transport === this.producerTransport;

        transport.on('connect', async ({ dtlsParameters }, callback, errback) => {
            try {
                await this.socket.request('connectTransport', {
                    transport_id: transport.id,
                    dtlsParameters,
                });
                callback();
            } catch (err) {
                console.error('Producer Transport connection error', err);
                errback(err);
            }
        });

        transport.on('produce', async ({ kind, appData, rtpParameters }, callback, errback) => {
            try {
                const { producer_id } = await this.socket.request('produce', {
                    producerTransportId: transport.id,
                    kind,
                    appData,
                    rtpParameters,
                });
                callback({ id: producer_id });
            } catch (err) {
                errback(err);
            }
        });

        transport.on('producedata', async ({ sctpStreamParameters, label, protocol, appData }, callback, errback) => {
            try {
                const { id } = await this.socket.request('produceData', {
                    transportId: transport.id,
                    sctpStreamParameters,
                    label,
                    protocol,
                    appData,
                });
                callback({ id });
            } catch (err) {
                errback(err);
            }
        });

        transport.on('connectionstatechange', async (state) => {
            console.log(`Producer Transport state changed to: ${state}`, { id: transport.id });

            if (!isCurrent()) {
                console.log('Ignoring state change of a replaced Producer Transport', { id: transport.id, state });
                return;
            }

            switch (state) {
                case 'connecting':
                    console.log('Producer Transport connecting...');
                    break;
                case 'connected':
                    console.log('✅ Producer Transport connected', { id: transport.id });
                    break;
                case 'disconnected':
                    console.warn('⚠️ Producer Transport disconnected', { id: transport.id });
                    console.warn('⚠️ Producer Attempting ICE restart...');
                    try {
                        await this.restartTransportWithRetry(transport, 'Producer');
                    } catch (error) {
                        console.error('❌ Producer ICE restart failed', error.message);
                    }
                    break;
                case 'failed':
                    console.warn('❌ Producer Transport failed', { id: transport.id });
                    this.handleTransportLost('producer');
                    break;
                default:
                    console.log('Producer transport connection state changed', { state, id: transport.id });
                    break;
            }
        });

        transport.on('icegatheringstatechange', (state) => {
            const normalStates = new Set(['new', 'gathering', 'complete']);
            normalStates.has(state)
                ? console.log('Producer ICE gathering state', { state, id: transport.id })
                : console.warn('Unexpected Producer ICE gathering state', { state, id: transport.id });
        });

        transport.on('icecandidateerror', (error) => {
            console.error('❌ Producer ICE candidate error', { error: error, id: transport.id });
        });
    }

    // ####################################################
    // CONSUMER TRANSPORT
    // ####################################################

    async initConsumerTransport(device) {
        const consumerTransportData = await this.socket.request('createWebRtcTransport', {
            forceTcp: false,
        });

        if (consumerTransportData.error) {
            console.error('Consumer Transport creation failed', consumerTransportData.error);
            return null;
        }

        this.consumerTransport = device.createRecvTransport(consumerTransportData);
        this.setupConsumerTransportHandlers();
        return this.consumerTransport;
    }

    setupConsumerTransportHandlers() {
        // See setupProducerTransportHandlers: handlers are bound to this specific transport.
        const transport = this.consumerTransport;
        const isCurrent = () => transport === this.consumerTransport;

        transport.on('connect', async ({ dtlsParameters }, callback, errback) => {
            try {
                await this.socket.request('connectTransport', {
                    transport_id: transport.id,
                    dtlsParameters,
                });
                callback();
            } catch (err) {
                console.error('Consumer Transport connection error', err);
                errback(err);
            }
        });

        transport.on('connectionstatechange', async (state) => {
            console.log(`Consumer Transport state changed to: ${state}`, { id: transport.id });

            if (!isCurrent()) {
                console.log('Ignoring state change of a replaced Consumer Transport', { id: transport.id, state });
                return;
            }

            switch (state) {
                case 'connecting':
                    console.log('Consumer Transport connecting...');
                    break;
                case 'connected':
                    console.log('✅ Consumer Transport connected', { id: transport.id });
                    break;
                case 'disconnected':
                    console.warn('⚠️ Consumer Transport disconnected', { id: transport.id });
                    console.warn('⚠️ Consumer Attempting ICE restart...');
                    try {
                        await this.restartTransportWithRetry(transport, 'Consumer');
                    } catch (error) {
                        console.error('❌ Consumer ICE restart failed', error.message);
                    }
                    break;
                case 'failed':
                    console.warn('❌ Consumer Transport failed', { id: transport.id });
                    this.handleTransportLost('consumer');
                    break;
                default:
                    console.log('Consumer transport connection state changed', { state, id: transport.id });
                    break;
            }
        });

        transport.on('icegatheringstatechange', (state) => {
            const normalStates = new Set(['new', 'gathering', 'complete']);
            normalStates.has(state)
                ? console.log('Consumer ICE gathering state', { state, id: transport.id })
                : console.warn('Unexpected Consumer ICE gathering state', { state, id: transport.id });
        });

        transport.on('icecandidateerror', (error) => {
            console.error('❌ Consumer ICE candidate error', { error: error, id: transport.id });
        });
    }

    // ####################################################
    // HANDLE ICE
    // ####################################################

    async restartTransportIce(transport, type) {
        if (!transport || typeof transport !== 'object' || transport.closed) return false;

        try {
            console.warn(`🔄 ${type} Restarting ICE...`, {
                id: transport.id,
                state: transport.connectionState,
            });

            const iceParameters = await this.socket.request('restartIce', {
                transport_id: transport.id,
            });

            if (!iceParameters) {
                console.warn(`⚠️ No ${type} ICE Parameters received`);
                return false;
            }

            console.info(`🚀 ${type} Restarting transport ICE`, iceParameters);

            await transport.restartIce({ iceParameters });

            console.info(`✅ Successfully restarted ${type} ICE`);
            return true;
        } catch (error) {
            console.error(`🔥 ${type} Restart ICE error`, {
                id: transport?.id,
                error: error,
            });
            return false;
        }
    }

    async restartTransportWithRetry(transport, transportType, maxRetries = 5, initialDelay = 1000) {
        const kind = transportType === 'Producer' ? 'producer' : 'consumer';
        const isCurrent = () =>
            transport &&
            !transport.closed &&
            !this.serverRestarting &&
            !this.reloadPending &&
            transport === (kind === 'producer' ? this.producerTransport : this.consumerTransport);

        if (!isCurrent()) return false;

        // 'disconnected' may fire repeatedly: never run two restart loops for the same transport
        if (this.iceRestartingTransports.has(transport)) return false;
        this.iceRestartingTransports.add(transport);

        try {
            let delay = initialDelay;

            for (let attempt = 1; attempt <= maxRetries; attempt++) {
                // Stop if the transport was closed or replaced by a recovery in the meantime
                if (!isCurrent()) return false;

                const reconnected = await this.restartTransportIce(transport, transportType);

                if (reconnected) {
                    console.info(`✅ ${transportType} reconnected successfully on attempt ${attempt}.`);
                    return true;
                }

                if (attempt < maxRetries) {
                    console.warn(
                        `🌀 ${transportType} reconnection attempt ${attempt} failed. Retrying in ${delay}ms...`
                    );
                    await new Promise((resolve) => setTimeout(resolve, delay));
                    delay *= 2; // Exponential backoff: 1s -> 2s -> 4s -> 8s -> 16s
                } else {
                    console.error(`❌ ${transportType} failed to reconnect after ${maxRetries} attempts.`);
                }
            }

            if (!isCurrent()) return false;

            // The recovery closes the dead transport itself, after snapshotting what it carried.
            console.error('❌ Failed to reconnect after multiple attempts, escalating to transport recovery.');
            this.handleTransportLost(kind);

            return false;
        } finally {
            this.iceRestartingTransports.delete(transport);
        }
    }

    async restartProducerIce(retries = 5, delay = 1000) {
        return this.restartTransportWithRetry(this.producerTransport, 'Producer', retries, delay);
    }

    async restartConsumerIce(retries = 5, delay = 1000) {
        return this.restartTransportWithRetry(this.consumerTransport, 'Consumer', retries, delay);
    }

    async restartIce() {
        if (this.iceRestarting) return;

        console.warn('Restart ICE...', {
            producerTransportConnectionState: this.producerTransport.connectionState,
            consumerTransportConnectionState: this.consumerTransport.connectionState,
        });

        try {
            this.iceRestarting = true;
            await this.restartProducerIce();
            await this.restartConsumerIce();
            console.log('✅ Restart ICE done');
        } catch (error) {
            console.error('❌ Restart ICE error', error);
        } finally {
            this.iceRestarting = false;
        }
    }

    // ####################################################
    // TRANSPORT RECOVERY (after DTLS close / ICE consent timeout)
    //
    // When mediasoup closes a transport server-side (dtlsState 'closed' or ICE consent
    // timeout after a connectivity gap), the socket connection may still be alive while
    // the media path is permanently dead: the participant looks connected but no audio
    // or video flows, until a manual page reload. Instead of leaving the client in this
    // zombie state, rebuild the transport and re-establish producers/consumers.
    // ####################################################

    handleTransportClosed = (data) => this.onTransportClosed(data);

    async onTransportClosed({ transport_id } = {}) {
        const kind =
            this.producerTransport?.id === transport_id
                ? 'producer'
                : this.consumerTransport?.id === transport_id
                  ? 'consumer'
                  : null;

        // Already replaced by a previous recovery (or unknown): nothing to do
        if (!kind) return;

        console.warn('SocketOn transport closed by the server', { transport_id, kind });

        if (!this._isConnected || this.serverRestarting || this.reloadPending) {
            const transport = kind === 'producer' ? this.producerTransport : this.consumerTransport;
            if (!transport.closed) transport.close();
            return;
        }

        // Do NOT close the client transport here: mediasoup-client would close its producers and fire
        // 'transportclose', tearing down the local media the recovery is about to re-send. The recovery
        // snapshots the media first and then closes the dead transport itself.
        await this.handleTransportLost(kind);
    }

    async handleTransportLost(kind, maxAttempts = 3, initialDelay = 1000) {
        if (kind !== 'producer' && kind !== 'consumer') return;

        // Never recover when we are leaving the room or the server closed it (e.g. meeting
        // ended via API, server shutdown): the socket is gone and recovery attempts would
        // only end in a pointless "Unable to restore media connection" popup.
        if (!this._isConnected || this.serverRestarting || this.reloadPending) {
            console.warn(`↩️ ${kind} transport lost while not connected, skipping recovery`);
            return;
        }

        const recoveringFlag = kind === 'producer' ? 'recoveringProducer' : 'recoveringConsumer';
        if (this[recoveringFlag]) return;
        this[recoveringFlag] = true;

        // Local tracks kept alive for re-producing must be released if the recovery is abandoned
        const releaseProducerSnapshot = () => {
            if (kind !== 'producer' || !this.producerRecoverySnapshot) return;
            for (const { track } of this.producerRecoverySnapshot) {
                try {
                    track.stop();
                } catch (error) {
                    console.warn('Error stopping recovery track', error);
                }
            }
            this.producerRecoverySnapshot = null;
        };

        console.warn(`🔄 ${kind} transport lost, attempting recovery...`);
        await new Promise((resolve) => setTimeout(resolve, initialDelay));
        if (!this._isConnected || this.serverRestarting || this.reloadPending) {
            releaseProducerSnapshot();
            this[recoveringFlag] = false;
            return;
        }
        this.userLog('warning', `${icons.refresh} Media connection lost, reconnecting...`, 'top-end', 8000);

        let delay = initialDelay;
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            // abort if the room was exited / closed / the socket dropped while recovering
            if (!this._isConnected || this.serverRestarting || this.reloadPending) {
                console.warn(`↩️ ${kind} recovery aborted: no longer connected`);
                releaseProducerSnapshot();
                this[recoveringFlag] = false;
                return;
            }
            try {
                if (kind === 'producer') {
                    await this.recoverProducerTransport();
                } else {
                    await this.recoverConsumerTransport();
                }
                if (!this._isConnected || this.serverRestarting || this.reloadPending) {
                    releaseProducerSnapshot();
                    this[recoveringFlag] = false;
                    return;
                }
                console.info(`✅ ${kind} transport recovered on attempt ${attempt}`);
                this.userLog('info', 'Media reconnected', 'top-end', 4000);
                this[recoveringFlag] = false;
                return;
            } catch (error) {
                if (!this._isConnected || this.serverRestarting || this.reloadPending) {
                    releaseProducerSnapshot();
                    this[recoveringFlag] = false;
                    return;
                }
                console.error(`❌ ${kind} transport recovery attempt ${attempt} failed`, error);
                if (attempt < maxAttempts) {
                    await new Promise((resolve) => setTimeout(resolve, delay));
                    delay *= 2; // exponential backoff: 1s -> 2s -> 4s
                }
            }
        }

        releaseProducerSnapshot();
        this[recoveringFlag] = false;
        if (!this._isConnected || this.serverRestarting || this.reloadPending) return;
        popupHtmlMessage(
            null,
            image.network,
            'Media connection',
            'Unable to restore media connection. Please reload the page to rejoin.',
            'center',
            false,
            true
        );
    }

    closeDeadTransport(transport) {
        if (!transport || transport.closed) return;
        transport.close();
        // When the transport died on the client side only ('failed' / ICE restart exhausted), the server-side
        // transport and its producers/consumers would otherwise linger until the ICE consent timeout, showing
        // frozen duplicate tiles to the other participants. A "not found" reply is expected and ignored.
        this.socket
            ?.request('closeTransport', { transport_id: transport.id })
            .catch((error) => console.debug('closeTransport', { transport_id: transport.id, error: error.message }));
    }

    detachProducersForRecovery() {
        // Producers are created with stopTracks: false, so closing them keeps the local tracks
        // (already processed by virtual background / noise suppression) alive for re-producing.
        const snapshot = [];
        for (const [type, producer_id] of [...this.producerLabel]) {
            const producer = this.producers.get(producer_id);
            const track = producer?.track;
            const elem = this.getId(producer_id);

            if (track && track.readyState !== 'ended') {
                const elemStream = elem?.srcObject;
                const stream =
                    typeof elemStream?.getTracks === 'function' && elemStream.getTracks().includes(track)
                        ? elemStream
                        : new MediaStream([track]);
                snapshot.push({ type, paused: !!producer.paused, stream, track });
            }

            // close() only emits '@close' (no app-level 'transportclose'), so closeProducer() is not triggered:
            // the server-side producers are gone/going and their tracks must not be stopped.
            if (producer && !producer.closed) producer.close();
            this.producers.delete(producer_id);
            this.producerLabel.delete(type);

            if (elem) {
                // detach the element without stopping the shared stream/track
                elem.srcObject = null;
                elem.parentNode?.removeChild(elem);
                if (type === mediaType.video || type === mediaType.screen) {
                    if (this.isVideoPinned && this.pinnedVideoPlayerId == producer_id) {
                        this.removeVideoPinMediaContainer();
                    }
                    const d = this.getId(producer_id + '__video');
                    const vb = this.getId(producer_id + '__vb');
                    d?.parentNode?.removeChild(d);
                    vb?.parentNode?.removeChild(vb);
                    handleAspectRatio();
                }
            }
        }
        // Re-produce the tab audio after the screen it belongs to
		this.syncSettingsVideoPreview();
        return snapshot.sort((a, b) => (a.type === mediaType.audioTab) - (b.type === mediaType.audioTab));
    }

    async recoverProducerTransport() {
        // Detach once and keep the snapshot across retry attempts, so a failed attempt
        // (e.g. transport creation timeout) can't lose the media that must be re-sent.
        if (!this.producerRecoverySnapshot) {
            this.producerRecoverySnapshot = this.detachProducersForRecovery();
        }

        // Preserve tracks from any partially successful attempt before closing its transport.
        else if (this.producerLabel.size) {
            const replacements = new Map(this.detachProducersForRecovery().map(item => [item.type, item]));
            this.producerRecoverySnapshot = this.producerRecoverySnapshot.map(item => replacements.get(item.type) || item);
        }

        const deadTransport = this.producerTransport;
        this.closeDeadTransport(deadTransport);

        const transport = await this.initProducerTransport(this.device);
        if (!transport || transport === deadTransport || transport.id === deadTransport?.id) {
            throw new Error('Producer transport creation failed');
        }
        if (this._isConnected === false || this.serverRestarting || this.reloadPending) {
            transport.close();
            throw new Error('Media recovery cancelled');
        }

        const snapshot = this.producerRecoverySnapshot;

        // Re-establish the media we had before the transport died, including muted state
        for (const item of snapshot) {
            if (this._isConnected === false || this.serverRestarting || this.reloadPending) {
                transport.close();
                throw new Error('Media recovery cancelled');
            }
            if (item.track.readyState === 'ended') throw new Error(`Recovery track ended: ${item.type}`);
            try {
                if (item.type === mediaType.audioTab) {
                    await this.produceScreenAudio(item.stream);
                } else {
                    await this.produce(item.type, null, false, false, item);
                }
                if (!this.producerLabel.has(item.type)) throw new Error(`Producer recovery failed: ${item.type}`);
                if (item.paused) {
                    await this.pauseProducer(item.type);
                    if (item.type === mediaType.audio) {
                        this.updatePeerInfo(this.peer_name, this.peer_id, 'audio', false);
                    }
                }
            } catch (error) {
                console.error(`Producer recovery failed for type ${item.type}`, error);
                throw error;
            }
        }

        // The chat DataProducer lived on the dead transport too
        if (!this.serverRestarting && !this.reloadPending && (!this.chatDataProducer || this.chatDataProducer.closed)) {
            await this.initChatDataProducer();
        }

        this.producerRecoverySnapshot = null;
        console.log('[recoverProducerTransport] - PRODUCER LABEL', this.producerLabel);
    }

    async recoverConsumerTransport() {
        if (this.consumerReconcileInProgress) {
            // let handleTransportLost retry with backoff instead of racing the in-flight run
            throw new Error('Consumer reconcile already in progress');
        }

        // All consumers belonged to the dead transport: drop stale local state (tiles and
        // dedup maps) so reconcile can re-consume cleanly
        for (const [consumer_id, consumer] of [...this.consumers]) {
            this.removeConsumer(consumer_id, consumer?.kind ?? 'other');
        }

        const deadTransport = this.consumerTransport;
        this.closeDeadTransport(deadTransport);
        // The chat DataConsumers lived on the dead transport too
        for (const dataConsumer of this.chatDataConsumers?.values() ?? []) {
            if (!dataConsumer.closed) dataConsumer.close();
        }
        this.chatDataConsumers?.clear();

        const transport = await this.initConsumerTransport(this.device);
        if (!transport || transport === deadTransport) {
            throw new Error('Consumer transport creation failed');
        }
        if (this._isConnected === false || this.serverRestarting || this.reloadPending) {
            transport.close();
            throw new Error('Media recovery cancelled');
        }

        // Re-consume everyone using the existing reconcile logic (getProducers +
        // handleNewProducers(reconcile=true)), which also keeps working with the periodic
        // consumer reconcile already in place
        await this.reconcileConsumers();

        if (this._isConnected === false || this.serverRestarting || this.reloadPending) return;

        // Re-consume the chat DataProducers of the other peers on the new transport
        this.socket.emit('getDataProducers');
    }

    // ####################################################
    // SOCKET ON
    // ####################################################

    initSockets() {
        this.socket.on('editorSnapshotRequest', ({ requestId }) => {
            if (!requestId) return;
            const content = this.isEditorPrivate ? (this.collabEditorDelta || { ops: [] }) : quill.getContents();
            this.socket.emit('editorUpdate', { requestId, content });
        });
        this.socket.io.on('reconnect_attempt', this.handleSocketReconnectAttempt);
        this.socket.io.on('reconnect', this.handleSocketReconnect);
        this.socket.io.on('reconnect_failed', this.handleSocketReconnectFailed);
        this.socket.on('connect', this.handleSocketConnect);
        this.socket.on('connect_error', this.handleSocketConnectionError);
        this.socket.on('disconnect', this.handleSocketDisconnect);
        this.socket.on('serverShutdown', this.handleServerShutdown);
        this.socket.on('transportClosed', this.handleTransportClosed);
        this.socket.on('consumerClosed', this.handleConsumerClosed);
        this.socket.on('setVideoOff', this.handleSetVideoOff);
        this.socket.on('removeMe', this.handleRemoveMe);
        this.socket.on('refreshParticipantsCount', this.handleRefreshParticipantsCount);
        this.socket.on('newProducers', this.handleNewProducers);
        this.socket.on('newDataProducer', this.handleNewDataProducer);
        this.socket.on('dataConsumerClosed', this.handleDataConsumerClosed);
        this.socket.on('message', this.handleMessage);
        this.socket.on('roomAction', this.handleRoomAction);
        this.socket.on('roomPassword', this.handleRoomPassword);
        this.socket.on('roomLobby', this.handleRoomLobby);
        this.socket.on('cmd', this.handleCmdData);
        this.socket.on('peerAction', this.handlePeerAction);
        this.socket.on('updatePeerInfo', this.handleUpdatePeerInfo);
        this.socket.on('setPresenterRole', this.handleSetPresenterRole);
        this.socket.on('fileInfo', this.handleFileInfoData);
        this.socket.on('file', this.handleFileData);
        this.socket.on('shareVideoAction', this.handleShareVideoAction);
        this.socket.on('fileAbort', this.handleFileAbortData);
        this.socket.on('receiveFileAbort', this.handleReceiveFileAbortData);
        this.socket.on('wbCanvasToJson', this.handleWbCanvasToJson);
        this.socket.on('whiteboardSnapshot', ({ canvas, openPanel }) => {
            JsonToWbCanvas(canvas, () => this.flushWhiteboardObjectBuffer(), openPanel === true);
        });
        this.socket.on('whiteboardSnapshotUnavailable', () => this.flushWhiteboardObjectBuffer());
        this.socket.on('whiteboardSnapshotRequest', ({ requesterId, nonce }) => {
            if (typeof nonce !== 'string' || typeof requesterId !== 'string' || typeof getWhiteboardSnapshot !== 'function') return;
            const canvas = getWhiteboardSnapshot();
            this.socket.emit('whiteboardSnapshotResponse', { requesterId, nonce, canvas, panelOpen: wbIsOpen });
        });
        this.socket.on('whiteboardObject', this.handleWhiteboardObject);
        this.socket.on('whiteboardPointer', this.handleWhiteboardPointer);
        this.socket.on('whiteboardAction', this.handleWhiteboardAction);
        this.socket.on('videoDrawing', this.handleVideoDrawingData);
        this.socket.on('audioVolume', this.handleAudioVolumeData);
        this.socket.on('dominantSpeaker', this.handleDominantSpeakerData);
        this.socket.on('updateRoomModerator', this.handleUpdateRoomModeratorData);
        this.socket.on('updateRoomModeratorALL', this.handleUpdateRoomModeratorALLData);
        this.socket.on('recordingAction', this.handleRecordingActionData);
        this.socket.on('endRTMP', this.handleEndRTMP);
        this.socket.on('errorRTMP', this.handleErrorRTMP);
        this.socket.on('endRTMPfromURL', this.handleEndRTMPfromURL);
        this.socket.on('errorRTMPfromURL', this.handleErrorRTMPfromURL);
        this.socket.on('updatePolls', this.handleUpdatePolls);
        this.socket.on('editorChange', this.handleEditorChange);
        this.socket.on('editorActions', this.handleEditorActions);
        this.socket.on('editorUpdate', this.handleEditorUpdate);
        this.socket.on('breakoutRoom', this.handleBreakoutRoom);
        this.socket.on('breakoutRoomCountsChanged', this.handleBreakoutRoomCountsChanged);
        this.socket.on('breakoutRoomMessage', this.handleBreakoutRoomMessage);
        this.socket.on('breakoutRoomEnd', this.handleBreakoutRoomEnd);
        this.socket.on('breakoutRoomCountdown', this.handleBreakoutRoomCountdown);
        this.socket.on('breakoutRoomHelp', this.handleBreakoutRoomHelp);
        this.socket.on('followMe', this.handleFollowMeData);
        this.socket.on('chatReaction', this.handleChatReaction);
        this.socket.on('chatTyping', this.handleChatTyping);
    }

    // ####################################################
    // HANDLE SOCKET DATA
    // ####################################################

    handleSocketConnect = () => {
        console.log('SocketOn Connected to signaling server!');
        // Namespace connect follows authentication; Manager reconnect does not.
        if (this.signalingDisconnected) this.handleReconnect();
    };

    handleServerShutdown = () => this.handleServerRestart();

    handleSocketDisconnect = (reason) => {
        console.log(`SocketOn Disconnect Reason: ${reason}`);
        this.handleDisconnect(reason);
    };

    handleSocketConnectionError = (err) => {
        if (err.message === 'Authentication required') this.stopReconnectForAuthentication();
        console.log(`SocketOn Disconnect Error: ${err.message}`);
    };

    handleSocketReconnectAttempt = (attempt) => {
        console.log(`SocketOn Reconnect Attempt: ${attempt}`);
        this.handleReconnectAttempt(attempt);
    };

    handleSocketReconnect = () => {
        console.log('SocketOn Reconnected to signaling server!');
    };

    handleSocketReconnectFailed = () => {
        console.error('SocketOn Reconnect failed');
        this.handleReconnectFailed();
    };

    handleConsumerClosed = ({ consumer_id, consumer_kind }) => {
        console.log('SocketOn Closing consumer', { consumer_id, consumer_kind });
        this.removeConsumer(consumer_id, consumer_kind);
    };

    handleSetVideoOff = (data) => {
        if (!isBroadcastingEnabled || (isBroadcastingEnabled && data.peer_presenter)) {
            console.log('SocketOn setVideoOff', {
                peer_name: data.peer_name,
                peer_presenter: data.peer_presenter,
            });
            this.setVideoOff(data, true);
        }
    };

    handleRemoveMe = (data) => {
        console.log('SocketOn Remove me:', data);
        this.forgetChatDraft(data.peer_id);
        this.clearSpeakingPeer(data.peer_id);
        this.removeVideoOff(data.peer_id);
        this.lobbyRemoveMe(data.peer_id);
        participantsCount = data.peer_counts;
        if (!isBroadcastingEnabled) adaptAspectRatio(participantsCount);
        if (isParticipantsListOpen) getRoomParticipants();
        if (isBreakoutPanelOpen) refreshBreakoutPanel();
        if (isBroadcastingEnabled && data.isPresenter) {
            this.userLog('info', `${icons.broadcaster} ${data.peer_name} disconnected`, 'top-end', 6000);
        }
    };

    handleRefreshParticipantsCount = (data) => {
        console.log('SocketOn Participants Count:', data);
        participantsCount = data.peer_counts;
        this.autoPinLocalScreenShare();
        if (isBroadcastingEnabled) {
            if (isParticipantsListOpen) getRoomParticipants();
            wbUpdate();
            this.editorUpdate();
        } else {
            adaptAspectRatio(participantsCount);
        }
        if (isBreakoutPanelOpen) refreshBreakoutPanel();
    };

    handleNewProducers = async (data, reconcile = false) => {
        // Join requests the full producer list after setup; receive transport
        // recovery reconciles it again after replacing the closed transport.
        if (!this.device || !this.consumerTransport || this.consumerTransport.closed) return;
        if (Array.isArray(data) && data.length > 0) {
            if (!reconcile) {
                console.log('SocketOn New producers', {
                    data,
                    password: {
                        roomIsLocked: this.RoomIsLocked,
                        roomPasswordValid: this.RoomPasswordValid,
                    },
                    lobby: {
                        roomIsLobby: this.RoomIsLobby,
                        roomLobbyAccepted: this.RoomLobbyAccepted,
                    },
                });
            }

            if (this.RoomIsLocked && !this.RoomPasswordValid) {
                console.log('Access denied: Room is locked and password has not been validated yet', data);
                return;
            }

            if (this.RoomIsLobby && !this.RoomLobbyAccepted) {
                console.log('Access pending: Lobby mode is active, waiting for approval to join', data);
                return;
            }

            for (let {
                producer_id,
                peer_name,
                peer_info,
                type,
                text_annotations = [],
                drawing_annotations = [],
                annotations_allowed = true,
            } of data) {
                // Skip own producers to prevent echo from self-consumption
                if (peer_info.peer_id === this.peer_id) {
                    console.warn('Skipping own producer to prevent echo', { producer_id, type });
                    continue;
                }
                await this.consume(producer_id, peer_name, peer_info, type);
                if (type === mediaType.screen) {
                    this.handleVideoDrawing({
                        type: 'permissions',
                        producerId: producer_id,
                        allowed: annotations_allowed,
                    });
                }
                for (const annotation of text_annotations) {
                    this.handleVideoDrawing(annotation);
                }
                for (const annotation of drawing_annotations) {
                    this.handleVideoDrawing(annotation);
                }
            }

            this.applyPendingFollowMe();
        }
    };

    handleNewDataProducer = async (data) => {
        console.log('SocketOn New data producer:', data);
        if (data.peer_id === this.peer_id) return;
        await this.consumeData(data.dataProducerId, { peer_id: data.peer_id, peer_name: data.peer_name, peer_avatar: data.peer_info?.peer_avatar });
    };

    handleDataConsumerClosed = (data) => {
        console.log('SocketOn Data consumer closed:', data);
        const { dataConsumer_id } = data;
        const dataConsumer = this.chatDataConsumers.get(dataConsumer_id);
        if (dataConsumer) {
            if (!dataConsumer.closed) dataConsumer.close();
            this.chatDataConsumers.delete(dataConsumer_id);
            console.log('DataConsumer removed', { dataConsumer_id });
        }
    };

    handleMessage = (data) => {
        console.log('SocketOn New message:', data);
        // Drop messages that violate the current moderator restrictions (defense-in-depth
        // in case a peer bypasses the client-side send guards).
        const isPublicMessage = data.to_peer_id === 'all';
        const isAIMessage = ['ChatGPT', 'DeepSeek'].includes(data.to_peer_id);
        if (!isAIMessage) {
            if (isPublicMessage && this._moderator.chat_cant_publicly) {
                console.warn('Dropping public message: disabled by moderator', data);
                return;
            }
            if (!isPublicMessage && this._moderator.chat_cant_privately) {
                console.warn('Dropping private message: disabled by moderator', data);
                return;
            }
        }
        this.showMessage(data);
    };

    handleRoomAction = (data) => {
        console.log('SocketOn Room action:', data);
        const action = typeof data === 'string' ? data : data.action;
        if (action === 'broadcasting' && typeof data.room_broadcasting === 'boolean') {
            isBroadcastingEnabled = data.room_broadcasting;
            updateParticipantViewButtonVisibility();
        }
        this.roomAction(action, false);
    };

    handleRoomPassword = (data) => {
        console.log('SocketOn Room password:', data.password);
        this.roomPassword(data);
    };

    handleRoomLobby = (data) => {
        console.log('SocketOn Room lobby:', data);
        this.roomLobby(data);
    };

    handleCmdData = (data) => {
        console.log('SocketOn Peer cmd:', data);
        this.handleCmd(data);
    };

    handlePeerAction = (data) => {
        console.log('SocketOn Peer action:', data);
        this.peerAction(data.from_peer_name, data.peer_id, data.action, false, data.broadcast, true, data.message);
    };

    handleUpdatePeerInfo = (data) => {
        console.log('SocketOn Peer info update:', data);
        this.updatePeerInfo(data.peer_name, data.peer_id, data.type, data.status, false, data.peer_presenter);
    };

    handleSetPresenterRole = (data) => {
        console.log('SocketOn setPresenterRole:', data);
        this.handlePresenterRole(data);
    };

    handleFileInfoData = (data) => {
        if (this.receiveInProgress) return;
        console.log('SocketOn File info:', data);
        this.handleFileInfo(data);
    };

    handleFileData = (data) => {
        if (!this.receiveInProgress || data?.sender_id !== this.incomingFileInfo?.sender_id) return;
        this.handleFile(data);
    };

    handleShareVideoAction = (data) => {
        this.shareVideoAction(data);
    };

    handleFileAbortData = (data) => {
        if (!this.receiveInProgress || data?.sender_id !== this.incomingFileInfo?.sender_id) return;
        this.handleFileAbort(data);
    };

    handleReceiveFileAbortData = (data) => {
        // Receiver cancellation is local; the server removes just that recipient.
    };

    handleWbCanvasToJson = (data) => {
        console.log('SocketOn Received whiteboard canvas JSON');
        JsonToWbCanvas(data, () => this.flushWhiteboardObjectBuffer());
    };

    handleWhiteboardObject = (data) => {
        if (this.whiteboardSnapshotPending) {
            if (this.whiteboardObjectBuffer.length < 2000) this.whiteboardObjectBuffer.push(data);
            return;
        }
        handleWhiteboardObject(data);
    };

    flushWhiteboardObjectBuffer = () => {
        this.whiteboardSnapshotPending = false;
        for (const data of this.whiteboardObjectBuffer || []) handleWhiteboardObject(data);
        this.whiteboardObjectBuffer = [];
    };

    handleWhiteboardPointer = (data) => {
        handleWhiteboardPointer(data);
    };

    handleWhiteboardAction = (data) => {
        console.log('Whiteboard action', data);
        whiteboardAction(data, false);
    };

    handleVideoDrawingData = (data) => {
        this.handleVideoDrawing(data);
    };

    handleAudioVolumeData = (data) => {
        this.handleAudioVolume(data);
    };

    handleDominantSpeakerData = (data) => {
        this.handleDominantSpeaker(data);
    };

    handleUpdateRoomModeratorData = (data) => {
        console.log('SocketOn Update room moderator', data);
        this.handleUpdateRoomModerator(data);
    };

    handleUpdateRoomModeratorALLData = (data) => {
        console.log('SocketOn Update room moderator ALL', data);
        this.handleUpdateRoomModeratorALL(data);
    };

    handleRecordingActionData = (data) => {
        console.log('SocketOn Recording action:', data);
        this.handleRecordingAction(data);
    };

    handleEndRTMP = (data) => {
        this.endRTMP(data);
    };

    handleErrorRTMP = (data) => {
        this.errorRTMP(data);
    };

    handleEndRTMPfromURL = (data) => {
        this.endRTMPfromURL(data);
    };

    handleErrorRTMPfromURL = (data) => {
        this.errorRTMPfromURL(data);
    };

    handleUpdatePolls = (data) => {
        this.pollsUpdate(data);
    };

    handleEditorChange = (data) => {
        this.handleEditorData(data);
    };

    handleEditorActions = (data) => {
        this.handleEditorActionsData(data);
    };

    handleEditorUpdate = (data) => {
        this.handleEditorUpdateData(data);
    };

    handleBreakoutRoom = (data) => {
        if (data.action === 'assign') {
            this.joinBreakoutRoom(data.breakoutRoom, data.mainRoom, data.duration, data.roomName);
        }
    };

    handleBreakoutRoomCountsChanged = () => {
        if (isBreakoutPanelOpen) refreshBreakoutPanel();
    };

    handleBreakoutRoomMessage = (data) => {
        console.log('SocketOn breakoutRoomMessage', data);
        this.userLog('info', `<b>${data.peer_name}</b>: ${data.message}`, 'top-end', 8000);
        sound('notification');
    };

    handleBreakoutRoomEnd = (data) => {
        console.log('SocketOn breakoutRoomEnd', data);
        this.userLog('info', 'Breakout session ended by presenter. Returning to main room...', 'top-end', 4000);
        sound('notification');
        setTimeout(() => returnToMainRoom(), 2000);
    };

    handleBreakoutRoomCountdown = (data) => {
        console.log('SocketOn breakoutRoomCountdown', data);
        sound('notification');
        startBreakoutEndCountdown(data.countdown);
    };

    handleBreakoutRoomHelp = (data) => {
        console.log('SocketOn breakoutRoomHelp', data);
        if (!isPresenter) return;
        sound('notification');
        const roomIdx = breakoutRooms.findIndex((r) => r.id === data.breakoutRoom);
        const room = roomIdx !== -1 ? breakoutRooms[roomIdx] : null;
        const roomLabel = room ? room.name || `Room ${roomIdx + 1}` : data.breakoutRoom;
        Swal.fire({
            background: swalBackground,
            position: 'center',
            title: 'Help Requested',
            html: renderRoomTemplate('popupBreakoutHelpTemplate', {
                text: {
                    peerName: data.peer_name,
                    roomLabel,
                },
            }),
            showCancelButton: true,
            confirmButtonText: `${icons.signIn} Join meeting`,
            cancelButtonText: 'Dismiss',
            customClass: {
                popup: 'breakout-swal breakout-swal--help',
                htmlContainer: 'breakout-swal-html',
                confirmButton: 'breakout-swal-confirm breakout-swal-confirm--help',
                cancelButton: 'breakout-swal-deny',
            },
            showClass: { popup: 'animate__animated animate__fadeInDown' },
            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
        }).then((result) => {
            if (result.isConfirmed) {
                presenterJoinBreakoutRoom(data.breakoutRoom);
            }
        });
    };

    async joinBreakoutRoom(breakoutRoom, mainRoom, duration = 'unlimited', roomName = '') {
        const displayName = roomName || breakoutRoom;
        const durationChip =
            duration && duration !== 'unlimited'
                ? `<div class="breakout-popup-chip">${icons.clock}<span>${duration}</span></div>`
                : `<div class="breakout-popup-chip breakout-popup-chip--open">${icons.infinity}<span>No time limit</span></div>`;
        const confirmResult = await Swal.fire({
            allowOutsideClick: false,
            allowEscapeKey: false,
            background: swalBackground,
            position: 'center',
            title: 'Breakout Room Ready',
            html: renderRoomTemplate('popupBreakoutJoinTemplate', {
                text: {
                    displayName,
                },
                html: {
                    durationChip,
                },
            }),
            showCancelButton: true,
            confirmButtonText: `${icons.arrowRight} Join`,
            cancelButtonText: 'Stay',
            customClass: {
                popup: 'breakout-swal breakout-swal--join',
                htmlContainer: 'breakout-swal-html',
                confirmButton: 'breakout-swal-confirm breakout-swal-confirm--join',
                cancelButton: 'breakout-swal-deny',
            },
            showClass: { popup: 'animate__animated animate__fadeInDown' },
            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
        });

        if (!confirmResult.isConfirmed) return;

        window.location.replace('/?select=1');
    }

    // ####################################################
    // SOCKET RECONNECT/DISCONNECT
    // ####################################################

    cacheReconnectBannerElements() {
        this.reconnectBanner = {
            root: this.getId('disconnectBanner'),
            overlay: this.getId('disconnectOverlay'),
            iconWrap: this.getId('disconnectBanner')?.querySelector('.disconnect-banner__icon-wrap'),
            icon: this.getId('disconnectBannerIcon'),
            title: this.getId('disconnectBannerTitle'),
            message: this.getId('disconnectBannerMessage'),
            meta: this.getId('disconnectBannerMeta'),
            action: this.getId('disconnectBannerAction'),
            spinner: this.getId('disconnectBannerSpinner'),
        };
    }

    getReconnectBanner() {
        if (!this.reconnectBanner?.root) {
            this.cacheReconnectBannerElements();
        }
        return this.reconnectBanner;
    }

    renderReconnectBanner({
        title,
        message,
        meta = '',
        icon = 'fa-solid fa-plug',
        state = 'reconnecting',
        showSpinner = true,
        actionLabel = '',
        onAction = null,
        blockUi = state !== 'restored',
    }) {
        if (this.silentReconnect) return;

        const banner = this.getReconnectBanner();
        if (!banner?.root) return;

        if (this.reconnectBannerHideTimer) {
            clearTimeout(this.reconnectBannerHideTimer);
            this.reconnectBannerHideTimer = null;
        }

        banner.root.style.display = 'flex';
        banner.root.setAttribute('aria-hidden', 'false');
        banner.root.classList.remove('is-reconnecting', 'is-restored', 'is-failed', 'is-planned', 'is-interactive');
        banner.root.classList.add('is-visible', `is-${state}`);

        if (banner.overlay) {
            banner.overlay.style.display = blockUi ? 'block' : 'none';
            banner.overlay.setAttribute('aria-hidden', blockUi ? 'false' : 'true');
            banner.overlay.classList.toggle('is-visible', blockUi);
        }

        if (banner.iconWrap) {
            banner.iconWrap.style.display = 'inline-flex';
        }

        if (banner.icon) banner.icon.className = icon;
        if (banner.title) banner.title.textContent = title;
        if (banner.message) banner.message.textContent = message;

        if (banner.meta) {
            banner.meta.textContent = meta;
            banner.meta.style.display = meta ? 'inline-flex' : 'none';
        }

        if (banner.action) {
            banner.action.textContent = actionLabel || 'Join meeting';
            banner.action.style.display = actionLabel ? 'inline-flex' : 'none';
            banner.action.onclick = typeof onAction === 'function' ? () => onAction() : null;
        }

        if (banner.spinner) {
            banner.spinner.style.display = showSpinner ? 'inline-flex' : 'none';
        }

        if (actionLabel && typeof onAction === 'function') {
            banner.root.classList.add('is-interactive');
        }
    }

    hideReconnectBanner(delay = 0) {
        const banner = this.getReconnectBanner();
        if (!banner?.root) return;

        if (this.reconnectBannerHideTimer) {
            clearTimeout(this.reconnectBannerHideTimer);
        }

        const hide = () => {
            banner.root.classList.remove('is-visible', 'is-reconnecting', 'is-restored', 'is-failed', 'is-interactive');
            banner.root.setAttribute('aria-hidden', 'true');
            banner.root.style.display = 'none';
            if (banner.overlay) {
                banner.overlay.classList.remove('is-visible');
                banner.overlay.setAttribute('aria-hidden', 'true');
                banner.overlay.style.display = 'none';
            }
            if (banner.action) {
                banner.action.style.display = 'none';
                banner.action.onclick = null;
            }
            this.reconnectBannerHideTimer = null;
        };

        if (delay > 0) {
            this.reconnectBannerHideTimer = setTimeout(hide, delay);
            return;
        }

        hide();
    }

    showReconnectAlert(reason) {
        const t = (key) => window.i18n?.t(key, 'dialogs') || key;
        const message = reason === 'ping timeout' ? 'The network timed out. Trying to reconnect.' : 'Connection interrupted. Trying to reconnect.';
        this.renderReconnectBanner({
            title: 'Connection lost',
            message: t(message),
            meta: t('Reconnecting automatically'),
            icon: 'fa-solid fa-plug',
            state: 'reconnecting',
            showSpinner: true,
        });
    }

    showMaxAttemptsAlert() {
        this.renderReconnectBanner({
            title: 'Unable to reconnect',
            message: 'Connection could not be restored.',
            meta: '',
            icon: 'fa-solid fa-triangle-exclamation',
            state: 'failed',
            showSpinner: false,
            actionLabel: window.i18n?.t('Reconnect now', 'dialogs') || 'Reconnect now',
            onAction: () => this.refreshBrowser(),
        });
    }

    showServerAwayMessage() {
        if (this.serverAwayShown) return;
        this.serverAwayShown = true;
        console.warn('Server away or in maintenance, please wait...');
        this.ServerAway();
        this.exit(true);
    }

    attemptReconnect(attempt) {
        if (this._isConnected) return;

        const currentAttempt = Math.min(attempt, this.maxReconnectAttempts);

        const delay = Math.min(this.reconnectInterval * currentAttempt, this.maxReconnectInterval);

        this.updateReconnectAlert(delay, currentAttempt);
    }

    handleDisconnect(reason) {
        this.saveReconnectMediaState();
        this.signalingDisconnected = true;
        clearTimeout(this.reconnectReloadTimer);
        this.reconnectReloadTimer = null;
        this.reloadPending = false;
        endRoomSession();

        window.localStorage.isReconnected = true;
        console.log('Disconnected.');

        // Immediately save recording if there is one, a paused one included.
        if (this.isRecording() || this.hasActiveRecorder()) {
            this.saveRecording('Socket disconnected');
        }

        this.serverAwayShown = false;
        this._isConnected = false;

        if (this.reconnectAuthenticationFailed) return;
        if (this.serverRestarting) {
            this.showServerRestartAlert();
            if (reason === 'io server disconnect') this.socket.connect();
        } else {
            this.showReconnectAlert(reason);
        }
    }

    handleServerRestart() {
        if (this.serverRestarting || this.reconnectAuthenticationFailed) return;
        this.saveReconnectMediaState();
        this.serverRestarting = true;
        this.signalingDisconnected = true;
        this._isConnected = false;
        this.maxReconnectAttempts = 120;
        this.socket.io.reconnectionAttempts(120);
        this.showServerRestartAlert();
    }

    showServerRestartAlert(meta = '') {
        const t = (key) => window.i18n?.t(key, 'dialogs') || key;
        this.renderReconnectBanner({
            title: t('Server restarting'),
            message: t('Waiting for the server. You may need to log in again.'),
            meta,
            state: 'planned',
            showSpinner: true,
        });
    }

    stopReconnectForAuthentication() {
        this.reconnectAuthenticationFailed = true;
        this._isConnected = false;
        clearTimeout(this.reconnectReloadTimer);
        this.reconnectReloadTimer = null;
        this.reconnectMediaState = null;
        this.socket.io.reconnection(false);
        try { window.sessionStorage.removeItem('kaigi_reconnect_media'); } catch {}
        // The page's authentication-error listener performs logout/navigation.
    }

    saveReconnectMediaState() {
        if (this.reconnectMediaState || !this.peer_info) return;
        this.reconnectMediaState = {
            audio: this.peer_info.peer_audio === true,
            video: this.peer_info.peer_video === true,
        };
    }

    handleReconnectAttempt(attempt) {
        if (this._isConnected || attempt > this.maxReconnectAttempts) return;
        this.attemptReconnect(attempt);
    }

    handleReconnect() {
        if (!this.signalingDisconnected || this.reloadPending || this.reconnectAuthenticationFailed || !this.socket.connected) return;
        this._isConnected = true;
        this.reloadPending = true;
        this.closeReconnectAlert(true);
        this.reconnectReloadTimer = setTimeout(() => {
            this.reconnectReloadTimer = null;
            if (this.socket.connected && !this.reconnectAuthenticationFailed) this.refreshBrowser();
            else this.reloadPending = false;
        }, 1400);
    }

    handleReconnectFailed() {
        if (!this._isConnected) {
            this.closeReconnectAlert();
            this.showMaxAttemptsAlert();
        }
    }

    updateReconnectAlert(delay, attempt = 1) {
        const seconds = Math.max(1, Math.round(delay / 1000));
        const t = (key) => window.i18n?.t(key, 'dialogs') || key;
        const progress = t('Attempt {attempt}/{max} — retry in {seconds}s').replace('{attempt}', attempt).replace('{max}', this.maxReconnectAttempts).replace('{seconds}', seconds);
        if (this.serverRestarting) return this.showServerRestartAlert(progress);

        this.renderReconnectBanner({
            title: 'Reconnecting',
            message: t('Reconnecting automatically'),
            meta: progress,
            icon: 'fa-solid fa-rotate-right',
            state: 'reconnecting',
            showSpinner: true,
        });
    }

    closeReconnectAlert(showRestoredState = false) {
        if (this.reconnectAlert) {
            this.reconnectAlert.close();
            this.reconnectAlert = null;
        }

        if (!showRestoredState) {
            this.hideReconnectBanner();
            return;
        }

        this.renderReconnectBanner({
            title: 'Back online',
            message: 'Connection restored.',
            meta: 'Reloading',
            icon: 'fa-solid fa-wifi',
            state: 'restored',
            showSpinner: false,
            blockUi: false,
        });

        this.hideReconnectBanner(1500);
    }

    // ####################################################
    // SERVER AWAY/MAINTENANCE
    // ####################################################

    ServerAway() {
        this.sound('alert');
        Swal.fire({
            allowOutsideClick: false,
            allowEscapeKey: false,
            showDenyButton: false,
            showConfirmButton: false,
            background: swalBackground,
            position: 'center',
            icon: 'warning',
            title: 'Server away',
            html: renderRoomTemplate('popupServerAwayTemplate'),
            denyButtonText: `Leave meeting`,
            showClass: { popup: 'animate__animated animate__fadeInDown' },
            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
        }).then((result) => {
            if (!result.isConfirmed) {
                this.event(_EVENTS.exitRoom);
            }
        });
    }

    static consumeReconnectMediaState() {
        try {
            const raw = window.sessionStorage.getItem('kaigi_reconnect_media');
            window.sessionStorage.removeItem('kaigi_reconnect_media');
            if (!raw || raw.length > 1024) return null;
            const saved = JSON.parse(raw);
            if (!saved || saved.sessionStartedAt !== window.sessionStorage.mirotalk_auth_session_started_at ||
                !saved.sessionStartedAt || saved.navigation !== window.location.pathname + window.location.search ||
                !Number.isFinite(saved.expires) || saved.expires < Date.now() || saved.expires > Date.now() + 120000 ||
                typeof saved.audio !== 'boolean' || typeof saved.video !== 'boolean') return null;
            return { audio: saved.audio, video: saved.video };
        } catch { return null; }
    }

    refreshBrowser() {
        if (this.reconnectAuthenticationFailed) return;
        const reconnectDirectJoinURL = this.getReconnectDirectJoinURL();
        setTimeout(() => {
            runRoomExit(() => {
                if (this.reconnectAuthenticationFailed || (typeof authSessionLogoutStarted !== 'undefined' && authSessionLogoutStarted)) return;
                try {
                    const sessionStartedAt = window.sessionStorage.mirotalk_auth_session_started_at;
                    if (this.reconnectMediaState && sessionStartedAt) {
                        window.sessionStorage.setItem('kaigi_reconnect_media', JSON.stringify({
                            ...this.reconnectMediaState,
                            sessionStartedAt,
                            navigation: reconnectDirectJoinURL,
                            expires: Date.now() + 120000,
                        }));
                    }
                    // Discard the legacy whole-peer snapshot, which could contain tokens.
                    localStorage.removeItem('sfu_peer_info');
                } catch {}
                isExiting = true;
                endRoomSession();
                this.exit(true);
                openURL(reconnectDirectJoinURL);
            });
        }, 100);
    }

    getReconnectDirectJoinURL() {
        const query = new URLSearchParams(window.location.search);
        const selection = query.get('selection');
        if (this.socket?.connected && window.location.pathname === '/meeting' &&
            Array.from(query.keys()).length === 1 && /^[a-f0-9-]{36}$/.test(selection || '')) {
            return '/meeting?selection=' + selection;
        }
        return '/?select=1';
    }

    // ####################################################
    // CHECK USER
    // ####################################################

    userNameAlreadyInRoom() {
        this.sound('alert');
        const t = (text) => window.i18n?.t ? window.i18n.t(text) : text;
        Swal.fire({
            allowOutsideClick: false,
            allowEscapeKey: false,
            background: swalBackground,
            position: 'center',
            title: t('Username already in use'),
            text: t('Your login ID is already connected to this meeting. Leave the other connection, or click Log out to log in with a different account.'),
            showDenyButton: false,
            confirmButtonText: t('Log out'),
            showClass: { popup: 'animate__animated animate__fadeInDown' },
            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
        }).then(async (result) => {
            if (result.isConfirmed) await terminateAuthenticatedSession(false);
        });
    }

    // ####################################################
    // HANDLE ROOM BROADCASTING
    // ####################################################

    handleRoomBroadcasting() {
        console.log('07.4 ----> Room Broadcasting is currently active, and you are not the designated presenter');

        this.peer_info.peer_audio = false;
        this.peer_info.peer_video = false;
        this.peer_info.peer_screen = false;

        const mediaTypes = ['audio', 'video', 'screen'];

        mediaTypes.forEach((type) => {
            const data = {
                room_id: this.room_id,
                peer_name: this.peer_name,
                peer_id: this.peer_id,
                peer_presenter: isPresenter,
                type: type,
                status: false,
                broadcast: true,
            };
            this.socket.emit('updatePeerInfo', data);
        });

        handleRulesBroadcasting();
    }

    toggleRoomBroadcasting() {
        Swal.fire({
            background: swalBackground,
            position: 'center',
            imageUrl: image.broadcasting,
            title: 'Room broadcasting Enabled',
            text: 'Would you like to continue the room broadcast?',
            showDenyButton: true,
            confirmButtonText: 'Continue broadcast',
            denyButtonText: 'Stop broadcast',
            customClass: { denyButton: 'swal-destructive' },
            showClass: { popup: 'animate__animated animate__fadeInDown' },
            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
        }).then((result) => {
            if (result.isDenied) {
                switchBroadcasting.click();
            }
        });
    }

    // ####################################################
    // START LOCAL AUDIO VIDEO MEDIA
    // ####################################################

    async startLocalMedia() {
        console.log('08 ----> START LOCAL MEDIA...');
        const audioProducerExist = this.producerExist(mediaType.audio);
        // A capture error must not prevent the other device from starting.
        const startDevice = async (type, deviceId) => {
            try {
                return !!(await this.produce(type, deviceId));
            } catch (error) {
                console.warn('Failed to start local device', type, error);
                return false;
            }
        };
        if (this.isAudioAllowed) {
            let audioStarted = audioProducerExist;
            if (!audioProducerExist) {
                audioStarted = await startDevice(mediaType.audio, microphoneSelect.value);
                console.log(audioStarted ? '09 ----> START AUDIO MEDIA' : '09 ----> START AUDIO MEDIA FAILED');
            }
            if (!audioStarted) {
                setColor(startAudioButton, 'red');
            } else if (this._moderator.audio_start_muted) {
                await this.sleep(300);
                await this.pauseAudioProducer();
            }
        } else {
            if (isEnumerateAudioDevices && !audioProducerExist && !this.shouldReleaseMicOnMute()) {
                const audioStarted = await startDevice(mediaType.audio, microphoneSelect.value);
                if (audioStarted) {
                    console.log('09 ----> START AUDIO MEDIA');
                    await this.sleep(300);
                    await this.pauseAudioProducer();
                } else {
                    console.log('09 ----> START AUDIO MEDIA FAILED');
                    setColor(startAudioButton, 'red');
                }
            } else {
                setColor(startAudioButton, 'red');
            }
        }

        let videoStarted = false;
        if (this.isVideoAllowed && !this._moderator.video_start_hidden) {
            videoStarted = await startDevice(mediaType.video, videoSelect.value);
            console.log(videoStarted ? '10 ----> START VIDEO MEDIA' : '10 ----> START VIDEO MEDIA FAILED');
        }
        if (!videoStarted) {
            setColor(startVideoButton, 'red');
            this.setVideoOff(this.peer_info, false);
            this.sendVideoOff();
            if (BUTTONS.main.startVideoButton) this.event(_EVENTS.stopVideo);
            this.updatePeerInfo(this.peer_name, this.peer_id, 'video', false);
            console.log('10 ----> VIDEO IS OFF');
        }

        // Unavailable devices keep their start button (marked as unavailable) so the user can see why and retry
        if (!isEnumerateAudioDevices) {
            BUTTONS.main.startAudioButton ? show(startAudioButton) : hide(startAudioButton);
            hide(stopAudioButton);
            hide(startAudioDeviceDropdown);
        }

        if (!isEnumerateVideoDevices) {
            BUTTONS.main.startVideoButton ? show(startVideoButton) : hide(startVideoButton);
            hide(stopVideoButton);
            hide(startVideoDeviceDropdown);
        }
        updateMediaUnavailableUI();

        if (this.joinRoomWithScreen && !this._moderator.screen_cant_share) {
            if (initStream?.getVideoTracks()[0]?.readyState === 'live') {
                await this.produce(mediaType.screen, null, false, true);
                console.log('11 ----> START SCREEN MEDIA');
            }
        }

        console.log('[startLocalMedia] - PRODUCER LABEL', this.producerLabel);
    }

    shouldReleaseMicOnMute() {
        return this.isIOSDevice && !isPushToTalkActive;
    }

    async muteMicrophone() {
        if (this.producerExist(mediaType.audio) && !this.shouldReleaseMicOnMute()) {
            return this.pauseProducer(mediaType.audio);
        }
        // closeProducer also cancels acquisition/processing that is still in flight.
        if (this.producerExist(mediaType.audio)) this.isMicReleasedOnMute = true;
        this.closeProducer(mediaType.audio, 'microphoneMuted');
        this.resumeInterruptedAudio();
    }

    async pauseAudioProducer() {
        setColor(startAudioButton, 'red');
        this.setIsAudio(this.peer_id, false);
        if (BUTTONS.main.startAudioButton) this.event(_EVENTS.stopAudio);
        await this.muteMicrophone();
        console.log('09 ----> PAUSE AUDIO MEDIA');
        this.updatePeerInfo(this.peer_name, this.peer_id, 'audio', false);
    }

    // ####################################################
    // PRODUCER
    // ####################################################

    async produce(type, deviceId = null, swapCamera = false, init = false, recovery = null) {
        let mediaConstraints = {};
        let elem;
        let stream;
        let audio = false;
        let video = false;
        let screen = false;
        let audioRequest;
        let cameraRequest;
        let rawCameraStream;
        let audioProcessor;
        let microphoneStream;

        switch (type) {
            case mediaType.audio:
                if (!BUTTONS.main.startAudioButton) return;
                this.isAudioAllowed = true;
                mediaConstraints = this.getAudioConstraints(deviceId);
                this.peer_info.peer_audio = true;
                audio = true;
                break;
            case mediaType.video:
                if (!BUTTONS.main.startVideoButton) return;
                this.isVideoAllowed = true;
                mediaConstraints = swapCamera ? this.getCameraConstraints() : this.getVideoConstraints(deviceId);
                this.peer_info.peer_video = true;
                video = true;
                break;
            case mediaType.screen:
                if (!BUTTONS.main.startScreenButton) return;
                mediaConstraints = this.getScreenConstraints();
                this.peer_info.peer_screen = true;
                screen = true;
                break;
            default:
                return;
        }

        if (!this.device.canProduce('video') && !audio) {
            return console.error('Cannot produce video');
        }

        if (this.producerLabel.has(type)) {
            return console.warn('Producer already exists for this type ' + type);
        }

        const videoPrivacyBtn = this.getId(this.peer_id + '__vp');
        if (videoPrivacyBtn) videoPrivacyBtn.style.display = screen ? 'none' : 'inline';

        console.log(`Media constraints ${type}:`, mediaConstraints);

        if (audio) audioRequest = ++this.microphoneRequest;
        if (video) cameraRequest = ++this.cameraRequest;
        try {
            if (recovery?.track || recovery?.stream) {
                // Transport recovery: reuse the existing local stream/track (already processed
                // by virtual background / noise suppression), never re-prompt the devices
                stream =
                    recovery.stream && recovery.stream.active ? recovery.stream : new MediaStream([recovery.track]);
            } else if (init) {
                stream = initStream;
            } else {
                stream = screen
                    ? await navigator.mediaDevices.getDisplayMedia(mediaConstraints)
                    : await navigator.mediaDevices.getUserMedia(mediaConstraints);

                if (video) {
                    rawCameraStream = stream;
                    if (cameraRequest !== this.cameraRequest) {
                        stream.getTracks().forEach((track) => track.stop());
                        return;
                    }
                    const rawTrack = stream.getVideoTracks()[0];
                    // Evaluate the physical camera before applying any video effects.
                    if (RoomClient.updateCameraQualityOptions(rawTrack)) {
                        // The original ideal constraints already negotiated a usable track.
                        // Apply the default profile on that same track; never reacquire it.
                        const { width, height, frameRate } = this.getVideoConstraints().video;
                        try {
                            await rawTrack.applyConstraints({ ...rawTrack.getConstraints?.(), width, height, frameRate });
                        } catch (error) {
                            console.warn('Unable to apply the default camera profile', error);
                        }
                    }
                    if (cameraRequest !== this.cameraRequest) {
                        stream.getTracks().forEach((track) => track.stop());
                        return;
                    }
                }

                // Handle Virtual Background and Blur using MediaPipe
                if (video && isMediaStreamTrackAndTransformerSupported) {
                    const videoTrack = stream.getVideoTracks()[0];

                    if (virtualBackgroundBlurLevel) {
                        // Apply blur before sending it to WebRTC stream
                        stream = await virtualBackground.applyBlurToWebRTCStream(
                            videoTrack,
                            virtualBackgroundBlurLevel
                        );
                    } else if (virtualBackgroundSelectedImage) {
                        // Apply virtual background to WebRTC stream
                        stream = await virtualBackground.applyVirtualBackgroundToWebRTCStream(
                            videoTrack,
                            virtualBackgroundSelectedImage
                        );
                    } else if (virtualBackgroundTransparent) {
                        // Apply Transparent virtual background to WebRTC stream
                        stream = await virtualBackground.applyTransparentVirtualBackgroundToWebRTCStream(videoTrack);
                    }
                }
            }

            if (video && cameraRequest !== this.cameraRequest) {
                stream?.getTracks().forEach((track) => track.stop());
                rawCameraStream?.getTracks().forEach((track) => track.stop());
                return;
            }

            if (audio) {
                microphoneStream = stream;
                if (audioRequest !== this.microphoneRequest) {
                    stream.getAudioTracks().forEach((track) => track.stop());
                    return;
                }
            }

            if (audio) microphoneStream.getAudioTracks().forEach((track) => this.guardSpeechMicrophone(track));

            if (audio && !recovery && BUTTONS.settings.customNoiseSuppression) {
                /*
                 * Initialize RNNoise Suppression if enabled and supported
                 * This will only apply to audio tracks
                 * and will not affect video tracks.
                 */
                audioProcessor = await this.initRNNoiseSuppression();
                if (audioRequest !== this.microphoneRequest) {
                    microphoneStream.getAudioTracks().forEach((track) => track.stop());
                    return;
                }
                stream = await this.getRNNoiseSuppressionStream(stream, audioProcessor);
            }

            if (audio && (audioRequest !== this.microphoneRequest || !stream)) {
                microphoneStream.getAudioTracks().forEach((track) => track.stop());
                return;
            }

            console.log('Supported Constraints', navigator.mediaDevices.getSupportedConstraints());

            const track = audio ? stream.getAudioTracks()[0] : stream.getVideoTracks()[0];

            if (screen) {
                /*
                 * track.contentHint helps optimize media tracks for specific use cases:
                 * - 'motion': For high frame rate (video playback, game streaming)
                 * - 'detail': For high fidelity (screen sharing with text/graphics)
                 */
                if ('contentHint' in track) {
                    show(ScreenOptimizationDiv);

                    const contentHint = screenOptimization.value;
                    if (contentHint !== 'None') {
                        track.contentHint = contentHint;
                        console.info(`Optimized video track for screen sharing: ${contentHint}`);
                    }
                } else {
                    hide(ScreenOptimizationDiv);
                    console.warn('contentHint is not supported in this browser');
                }
            }

            console.log(`${type} settings ->`, track.getSettings());

            const params = {
                track,
                // Track lifetime is managed by the app (closeProducer stops it explicitly), so a
                // transport recovery can close the dead producer and re-send the very same track.
                stopTracks: false,
                appData: {
                    mediaType: type,
                },
            };

            if (audio) {
                console.log('AUDIO ENABLE OPUS (channelCount: 2)');
                params.codecOptions = {
                    opusStereo: true,
                    opusDtx: true,
                    opusFec: true,
                    opusNack: true,
                };
            }

            if (video) {
                const { encodings, codec } = this.getWebCamEncoding();
                console.log('GET WEBCAM ENCODING', {
                    encodings: encodings,
                    codecs: codec,
                });
                params.encodings = encodings;
                params.codec = codec;
                params.codecOptions = {
                    videoGoogleStartBitrate: 1000,
                };
            }

            if (screen) {
                const { encodings, codec } = this.getScreenEncoding();
                console.log('GET SCREEN ENCODING', {
                    encodings: encodings,
                    codecs: codec,
                });
                params.encodings = encodings;
                params.codec = codec;
                params.codecOptions = {
                    videoGoogleStartBitrate: 1000,
                };
            }

            console.log('PRODUCER TYPE AND PARAMS', {
                type: type,
                params: params,
            });

            // Guard before handing the track to WebRTC, including transport recovery.
            if (audio) this.guardSpeechMicrophone(track);
            const producer = await this.producerTransport.produce(params);

            if (!producer) {
                throw new Error('Producer not found!');
            }
            if (audio && audioRequest !== this.microphoneRequest) {
                producer.close();
                track.stop();
                microphoneStream.getAudioTracks().forEach((track) => track.stop());
                return;
            }

            if (video && cameraRequest !== this.cameraRequest) {
                producer.close();
                // Close the unpublished-to-UI producer at the SFU as well. Do not
                // overwrite the status of a newer camera acquisition.
                this.socket.emit('producerClosed', { producer_id: producer.id });
                stream?.getTracks().forEach((track) => track.stop());
                rawCameraStream?.getTracks().forEach((track) => track.stop());
                return;
            }

            console.log('PRODUCER MEDIA TYPE ----> ' + type);
            console.log('PRODUCER', producer);

            this.producers.set(producer.id, producer);
            this.producerLabel.set(type, producer.id);

            // if screen sharing produce the tab audio + microphone
            if (screen && stream.getAudioTracks()[0]) {
                await this.produceScreenAudio(stream);
            }

            if (!audio) {
                this.localVideoStream = stream;

                elem = await this.handleProducer(producer.id, type, stream);

                if (video) {
                    this.localVideoElement = elem;
                    this.videoProducerId = producer.id;
                    this.videoQualitySelectedIndex = videoQuality.selectedIndex;
                    camera = detectCameraFacingMode(stream);
                    handleCameraMirror(elem);
					this.syncSettingsVideoPreview();
                }

                if (screen) {
                    this.screenProducerId = producer.id;
                    if (elem.classList.contains('mirror')) {
                        elem.classList.remove('mirror');
                    }
                }
            } else {
                this.localAudioStream = stream;

                elem = await this.handleProducer(producer.id, type, stream);

                this.audioProducerId = producer.id;

                getMicrophoneVolumeIndicator(stream);
            }

            if (video) {
                this.handleHideMe();
            }

            producer.on('trackended', () => {
                this.closeProducer(type, 'trackended');
            });

            producer.on('transportclose', () => {
                this.closeProducer(type, 'transportclose');
            });

            switch (type) {
                case mediaType.audio:
                    this.setIsAudio(this.peer_id, true);
                    this.event(_EVENTS.startAudio);
                    break;
                case mediaType.video:
                    this.setIsVideo(true);
                    this.event(_EVENTS.startVideo);
                    break;
                case mediaType.screen:
                    this.setIsScreen(true);
                    this.event(_EVENTS.startScreen);
                    break;
                default:
                    break;
            }

            if (!audio || !this.isMicReleasedOnMute) this.sound('joined');
            if (audio) this.isMicReleasedOnMute = false;
            return producer;
        } catch (err) {
            if (audio) {
                if (audioProcessor && this.RNNoiseProcessor === audioProcessor) this.disableRNNoiseSuppression();
                microphoneStream?.getAudioTracks().forEach((track) => track.stop());
                if (audioRequest !== this.microphoneRequest) return;
                // Device busy/unavailable: re-enable the buttons so the user can pick another mic and retry
                this.peer_info.peer_audio = false;
                setAudioButtonsDisabled(false);
            }
            if (video && cameraRequest !== this.cameraRequest) {
                stream?.getTracks().forEach((track) => track.stop());
                rawCameraStream?.getTracks().forEach((track) => track.stop());
                return;
            }
            if (video) {
                // Only reset if the producer was never created (a later setup step may have thrown)
                if (!this.producerExist(type)) this.peer_info.peer_video = false;
                setVideoButtonsDisabled(false);
            }
            if (screen) this.peer_info.peer_screen = false;
            // Producers use stopTracks: false, so release the capture if no producer owns it
            if ((video || screen) && !init && !this.producerExist(type)) {
                stream?.getTracks().forEach((track) => track.stop());
                rawCameraStream?.getTracks().forEach((track) => track.stop());
            }
            console.error('Produce error:', err);
            handleMediaError(type, err);
        }
    }

    // ####################################################
    // HANDLE VIRTUAL BACKGROUND AND BLUR
    // ####################################################

    syncVideoBackgroundSelection() {
        const selectedControl = virtualBackgroundBlurLevel
            ? virtualBackgroundBlurLevel === 20
                ? 'highBlurImg'
                : 'lowBlurImg'
            : virtualBackgroundSelectedImage
              ? null
              : virtualBackgroundTransparent
                ? 'transparentBg'
                : 'cleanVbImg';

        document.querySelectorAll('#imageGridVideoControls img, #imageGridVideo img').forEach((img) => {
            const selected = selectedControl
                ? img.id === selectedControl
                : img.getAttribute('src') === virtualBackgroundSelectedImage;
            img.classList.toggle('vb-selected', selected);
        });
    }

    showVideoImageSelector() {
        const videoVirtualBackground = document.getElementById('videoVirtualBackground');
        const imageGrid = document.getElementById('imageGrid');
        const imageGridVideo = document.getElementById('imageGridVideo');
        const imageGridVideoControls = document.getElementById('imageGridVideoControls');

        // Grid elements missing: keep the whole section (label + grid) hidden to avoid a lonely label
        if (!imageGrid || !imageGridVideo) {
            if (videoVirtualBackground) hide(videoVirtualBackground);
            return;
        }

        elemDisplay('imageGridVideo', true, 'grid');
        if (imageGridVideoControls) elemDisplay('imageGridVideoControls', true, 'grid');
        // Reveal the section (label + grid) only now that the grid is visible/populated
        if (videoVirtualBackground) show(videoVirtualBackground);
        this.syncVideoBackgroundSelection();
        if (imageGridVideo.innerHTML != '') return;

        imageGrid.innerHTML = ''; // Clear previous init images
        imageGridVideo.innerHTML = ''; // Clear previous images
        if (imageGridVideoControls) imageGridVideoControls.innerHTML = ''; // Clear previous controls

        function createImage(id, src, tooltip, index, clickHandler, target = imageGridVideo) {
            const imageContainer = document.createElement('div');
            imageContainer.className = 'image-wrapper';
            const img = document.createElement('img');
            img.id = id;
            img.src = src;
            img.dataset.index = index;
            img.addEventListener('click', clickHandler);
            imageContainer.appendChild(img);
            target.appendChild(imageContainer);
            if (tooltip) {
                setTippy(img.id, tooltip, 'top');
            }
        }

        // Highlight the currently selected virtual background / control with a border
        function setSelectedVb(el) {
            document
                .querySelectorAll('#imageGridVideoControls img.vb-selected, #imageGridVideo img.vb-selected')
                .forEach((img) => img.classList.remove('vb-selected'));
            if (el) el.classList.add('vb-selected');
        }

        // Common function to handle virtual background changes
        async function handleVirtualBackground(blurLevel = null, imgSrc = null, transparentBg = null) {
            if (!blurLevel && !imgSrc && !transparentBg) {
                virtualBackgroundBlurLevel = null;
                virtualBackgroundSelectedImage = null;
                virtualBackgroundTransparent = null;
            }
            await rc.applyVirtualBackground(blurLevel, imgSrc, transparentBg);
            const menuBlurSwitch = document.getElementById('deviceMenuVirtualBackgroundBlur');
            if (menuBlurSwitch) {
                menuBlurSwitch.checked = Boolean(virtualBackgroundBlurLevel);
            }
        }

        // Create clean virtual bg Image
        createImage(
            'cleanVbImg',
            image.user,
            'Original video (no virtual background)',
            'cleanVb',
            (e) => {
                setSelectedVb(e.currentTarget);
                handleVirtualBackground(null, null);
            },
            imageGridVideoControls
        );
        // Create High Blur Image
        createImage(
            'highBlurImg',
            image.blurHigh,
            'High Blur',
            'high',
            (e) => {
                setSelectedVb(e.currentTarget);
                handleVirtualBackground(20);
            },
            imageGridVideoControls
        );

        // Create Low Blur Image
        createImage(
            'lowBlurImg',
            image.blurLow,
            'Low Blur',
            'low',
            (e) => {
                setSelectedVb(e.currentTarget);
                handleVirtualBackground(10);
            },
            imageGridVideoControls
        );

        // Create transparent virtual bg Image
        createImage(
            'transparentBg',
            image.transparentBg,
            'Transparent Virtual background',
            'transparentVb',
            (e) => {
                setSelectedVb(e.currentTarget);
                handleVirtualBackground(null, null, true);
            },
            imageGridVideoControls
        );

        // Handle file upload (common logic for file selection)
        function setupFileUploadButton(buttonId, sourceImg, tooltip, handler) {
            const imgButton = document.createElement('img');
            imgButton.id = buttonId;
            imgButton.src = sourceImg;
            imgButton.addEventListener('click', handler);
            imageGridVideoControls.appendChild(imgButton);
            setTippy(imgButton.id, tooltip, 'top');
        }

        async function handleFileUpload(files) {
            const imageFiles = Array.from(files || []).filter((file) => file?.type?.startsWith('image/'));

            for (const file of imageFiles) {
                const reader = new FileReader();
                await new Promise((resolve) => {
                    reader.onload = async (e) => {
                        const imgData = e.target.result;
                        try { await indexedDBHelper.saveImage(imgData); addImageToUI(imgData); }
                        catch (error) { console.warn('Unable to save background image', error); }
                        finally { resolve(); }
                    };
                    reader.onerror = resolve;
                    reader.readAsDataURL(file);
                });
            }
        }

        function createUploadImageButton() {
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.accept = 'image/*';
            fileInput.multiple = true;
            fileInput.style.display = 'none';
            fileInput.addEventListener('change', async (event) => {
                await handleFileUpload(event.target.files);
            });

            setupFileUploadButton('uploadImg', image.upload, 'Upload your custom image', () => fileInput.click());

            return fileInput;
        }

        // Function to add an image to UI
        function addImageToUI(imgData) {
            const imageContainer = document.createElement('div');
            imageContainer.className = 'image-wrapper';

            const customImg = document.createElement('img');
            customImg.src = imgData;
            customImg.addEventListener('click', (e) => {
                setSelectedVb(e.currentTarget);
                handleVirtualBackground(null, imgData);
            });

            const deleteBtn = document.createElement('span');
            deleteBtn.className = 'delete-icon fas fa-times';
            deleteBtn.addEventListener('click', async (event) => {
                event.stopPropagation();
                await indexedDBHelper.removeImage(imgData);
                imageContainer.remove();
            });

            imageContainer.appendChild(customImg);
            imageContainer.appendChild(deleteBtn);
            imageGridVideo.appendChild(imageContainer);
            rc.syncVideoBackgroundSelection();
        }

        // Function to fetch and store an image from URL
        async function fetchAndStoreImage(url) {
            try {
                if (!isValidImageURL(url)) throw new Error('Only images hosted on this site are supported');
                const response = await fetch(url, { redirect: 'error' });
                const blob = await response.blob();
                const reader = new FileReader();
                reader.onload = async (e) => {
                    const imgData = e.target.result;
                    await indexedDBHelper.saveImage(imgData);
                    addImageToUI(imgData);
                };
                reader.readAsDataURL(blob);
            } catch (error) {
                console.error('Error fetching image:', error);
                // Detect CORS issue and provide a clearer error message
                error.message.includes('Failed to fetch')
                    ? showError(errorMessage, 'Error: Unable to fetch image. CORS policy may be blocking the request.')
                    : showError(errorMessage, `Error fetching image: ${error.message}`);
            }
        }

        // Paste image from URL
        function askForImageURL() {
            elemDisplay(imageUrlModal.id, true);
            navigator.clipboard
                .readText()
                .then((clipboardText) => {
                    if (isValidImageURL(filterXSS(clipboardText))) {
                        imageUrlInput.value = clipboardText;
                    }
                })
                .catch(() => {});
        }

        saveImageUrlBtn.addEventListener('click', async () => {
            elemDisplay(imageUrlModal.id, false);
            if (isValidImageURL(imageUrlInput.value)) {
                await fetchAndStoreImage(imageUrlInput.value);
                imageUrlInput.value = '';
            }
        });

        cancelImageUrlBtn.addEventListener('click', () => {
            elemDisplay(imageUrlModal.id, false);
            imageUrlInput.value = '';
        });

        // Upload from file button
        createUploadImageButton();

        // Upload from URL button
        setupFileUploadButton('linkImage', image.link, 'Upload Image from URL', askForImageURL);

        // Load default virtual backgrounds
        virtualBackgrounds.forEach((imageUrl, index) => {
            createImage(`virtualBg${index}`, imageUrl, null, index + 1, (e) => {
                setSelectedVb(e.currentTarget);
                handleVirtualBackground(null, imageUrl);
            });
        });
        this.syncVideoBackgroundSelection();

        // Load stored images and add to image grid UI
        indexedDBHelper.getAllImages().then((images) => images.forEach(addImageToUI));

        // Upload image with drag and drop
        imageGridVideo.addEventListener('dragover', (event) => {
            event.preventDefault();
            imageGridVideo.classList.add('drag-over');
        });

        imageGridVideo.addEventListener('dragleave', () => {
            imageGridVideo.classList.remove('drag-over');
        });

        imageGridVideo.addEventListener('drop', (event) => {
            event.preventDefault();
            imageGridVideo.classList.remove('drag-over');
            if (event.dataTransfer.files.length > 0) {
                handleFileUpload(event.dataTransfer.files);
            }
        });
    }

    // ####################################################
    // VIRTUAL BACKGROUND HELPER
    // ####################################################

    async applyVirtualBackground(blurLevel, backgroundImage, backgroundTransparent) {
        const selection = this.backgroundSelection = (this.backgroundSelection || 0) + 1;
        const producer = this.producers?.get(this.producerLabel?.get(mediaType.video));
        let swapped = false;
        if ((blurLevel || backgroundImage || backgroundTransparent) && producer && producer.track === virtualBackground.activeOutputTrack) {
            try {
                swapped = await virtualBackground.setBackground(virtualBackground.activeSourceTrack,
                    { blurLevel, imageUrl: backgroundImage, transparent: backgroundTransparent });
            } catch (error) {
                if (selection === this.backgroundSelection) {
                    console.warn('Unable to load virtual background', error);
                    this.userLog('warning', 'Unable to apply the background. Your previous camera effect is unchanged.', 'top-end');
                }
                return;
            }
            if (selection !== this.backgroundSelection || !this.producerLabel.has(mediaType.video)) return;
        }
        if (blurLevel) {
            virtualBackgroundBlurLevel = blurLevel;
            virtualBackgroundSelectedImage = null;
            virtualBackgroundTransparent = null;
        } else if (backgroundImage) {
            virtualBackgroundBlurLevel = null;
            virtualBackgroundSelectedImage = backgroundImage;
            virtualBackgroundTransparent = null;
        } else if (backgroundTransparent) {
            virtualBackgroundBlurLevel = null;
            virtualBackgroundSelectedImage = null;
            virtualBackgroundTransparent = true;
        } else {
            virtualBackgroundBlurLevel = null;
            virtualBackgroundSelectedImage = null;
            virtualBackgroundTransparent = null;
            await virtualBackground.stopCurrentProcessor();
        }

        this.syncVideoBackgroundSelection();
        if (!swapped) videoSelect.onchange();
        saveVirtualBackgroundSettings(blurLevel, backgroundImage, backgroundTransparent);
    }

    // ####################################################
    // NOISE SUPPRESSION
    // ####################################################

    async initRNNoiseSuppression() {
        this.disableRNNoiseSuppression();
        const request = this.noiseSuppressionRequest;
        if (typeof RNNoiseProcessor === 'undefined') {
            console.warn('RNNoiseProcessor is not available.');
            this.handleRNNoiseNotSupported();
            return null;
        }

        if (!RNNoiseProcessor.isSupported()) {
            console.warn('RNNoise: AudioWorklet or WebAssembly not supported on this device, skipping.');
            this.handleRNNoiseNotSupported();
            return null;
        }

        const supports48k = await RNNoiseProcessor.isSampleRateSupported();
        if (request !== this.noiseSuppressionRequest) return null;
        if (!supports48k) {
            console.warn('RNNoise: device does not support 48 kHz sample rate, skipping.');
            this.handleRNNoiseNotSupported();
            return null;
        }

        this.RNNoiseProcessor = new RNNoiseProcessor();
        return this.RNNoiseProcessor;
    }

    handleRNNoiseNotSupported() {
        this.isRNNoiseSupported = false;

        // Uncheck the toggle so localStorage stays consistent
        if (switchNoiseSuppression) switchNoiseSuppression.checked = false;
        localStorageSettings.mic_noise_suppression = false;
        lS.setSettings(localStorageSettings);

        // Hide the custom noise suppression toggle in audio settings
        elemDisplay('noiseSuppressionButton', false);
    }

    async getRNNoiseSuppressionStream(stream, processor = this.RNNoiseProcessor) {
        if (processor !== this.RNNoiseProcessor) return null;
        const request = ++this.noiseSuppressionRequest;
        if (!processor) return this.fallbackRNNoiseSuppression(stream, processor, request);

        try {
            const processedStream = await processor.startProcessing(stream);
            if (request !== this.noiseSuppressionRequest || processor !== this.RNNoiseProcessor) {
                if (processor !== this.RNNoiseProcessor) processor.stopProcessing();
                return null;
            }
            if (!processedStream?.getAudioTracks().length) {
                return this.fallbackRNNoiseSuppression(stream, processor, request);
            }

            processor.setNoiseSuppression(localStorageSettings.mic_noise_suppression);
            switchNoiseSuppression.checked = processor.noiseSuppressionEnabled;
            this.syncNativeNoiseSuppression(processor).catch(() => this.userLog('warning', 'Microphone input was lost; select a microphone to resume audio', 'top-end', 6000));
            processor.onError = (error) => {
                console.warn('RNNoise processing failed:', error);
                // The raw mic may have been re-captured to switch browser noise suppression
                this.fallbackRNNoiseSuppression(processor.mediaStream || stream, processor, request).catch((err) => {
                    console.warn('RNNoise fallback failed:', err);
                });
            };

            if (typeof labelNoiseSuppression !== 'undefined') {
                labelNoiseSuppression.style.color = processor.noiseSuppressionEnabled ? 'lime' : 'white';
            }

            return processedStream;
        } catch (err) {
            console.warn('RNNoiseProcessor failed, using original stream:', err);
            return this.fallbackRNNoiseSuppression(stream, processor, request);
        }
    }

    async fallbackRNNoiseSuppression(stream, processor, request) {
        const isCurrent = () => request === this.noiseSuppressionRequest && processor === this.RNNoiseProcessor;
        if (!isCurrent()) return null;
        const processedStream = processor?.processedStream;
        processor?.stopProcessing();
        this.handleRNNoiseNotSupported();
        if (typeof labelNoiseSuppression !== 'undefined') labelNoiseSuppression.style.color = 'white';
        let nativeSuppressionEnabled = false;
        const track = stream.getAudioTracks()[0];
        try {
            await track.applyConstraints({ ...track.getConstraints?.(), noiseSuppression: true });
            nativeSuppressionEnabled = track.getSettings?.().noiseSuppression === true;
        } catch (err) {
            console.warn('Browser noise suppression could not be enabled:', err);
        }
        if (!isCurrent()) return null;

        const producerId = this.producerLabel.get(mediaType.audio);
        const producer = this.producers.get(producerId);
        if (processedStream && this.localAudioStream === processedStream && producer) {
            this.guardSpeechMicrophone(track, !producer.paused);
            const processedTrack = producer.track;
            await producer.replaceTrack({ track });
            // Producers use stopTracks: false, so release the replaced processed track explicitly
            if (processedTrack && processedTrack !== track) processedTrack.stop();
            if (!isCurrent()) return null;
            this.localAudioStream = stream;
            const audioElement = this.getId(producerId);
            if (audioElement) audioElement.srcObject = stream;
            this.syncRecordingAudio();
            getMicrophoneVolumeIndicator(stream);
        }
        userLog(
            'warning',
            nativeSuppressionEnabled
                ? 'Noise suppression is not supported on this device. Using default WebRTC noise suppression instead.'
                : 'Noise suppression could not be enabled. Using the microphone without noise suppression.',
            'top-end',
            6000
        );
        return stream;
    }

    isRNNoiseSuppressionSelected() {
        return !!(
            BUTTONS.settings.customNoiseSuppression &&
            this.isRNNoiseSupported &&
            localStorageSettings.mic_noise_suppression
        );
    }

    setNoiseSuppression(enabled) {
        const processor = this.RNNoiseProcessor;
        if (!processor) return;
        processor.setNoiseSuppression(enabled);
        return this.syncNativeNoiseSuppression(processor);
    }

    // RNNoise and browser noise suppression are mutually exclusive on the raw capture track:
    // native suppression is turned off while RNNoise suppresses, and back on when RNNoise is switched off.
    // Updates are chained so rapid toggles always settle on the latest RNNoise state.
    syncNativeNoiseSuppression(processor = this.RNNoiseProcessor) {
        const isCurrent = () => !!processor && processor === this.RNNoiseProcessor && processor.isProcessing !== false;
        const run = async () => {
            if (!isCurrent()) return;
            const track = processor.mediaStream?.getAudioTracks?.()[0];
            if (!track || track.readyState === 'ended' || typeof track.applyConstraints !== 'function') return;
            const wanted = !processor.noiseSuppressionEnabled;
            if (track.getSettings?.().noiseSuppression === wanted) return;
            const supported = track.getCapabilities?.().noiseSuppression;
            if (Array.isArray(supported) && !supported.includes(wanted)) {
                console.warn('Browser noise suppression cannot be changed on this device', { wanted, supported });
                return;
            }
            try {
                await track.applyConstraints({ ...track.getConstraints?.(), noiseSuppression: wanted });
            } catch (err) {
                console.warn('Browser noise suppression could not be updated live:', err);
            }
            if (!isCurrent()) return;
            const applied = track.getSettings?.().noiseSuppression;
            if (applied === undefined || applied === wanted) return;
            // Chromium ignores audio processing changes via applyConstraints (crbug.com/390804131): re-capture the mic
            await this.recaptureNoiseSuppressionInput(processor, track, wanted, isCurrent);
        };
        const sync = async () => {
            await run();
            if (!isCurrent()) return;
            console.log('Noise suppression state', {
                rnnoise: processor.noiseSuppressionEnabled,
                native:
                    processor.mediaStream?.getAudioTracks?.()[0]?.getSettings?.().noiseSuppression ?? 'not reported',
            });
        };
        this.nativeNoiseSuppressionSync = (this.nativeNoiseSuppressionSync || Promise.resolve()).then(sync, sync);
        return this.nativeNoiseSuppressionSync;
    }

    async recaptureNoiseSuppressionInput(processor, track, wanted, isCurrent) {
        const deviceId = track.getSettings?.().deviceId;
        const getMic = (id) => {
            const { audio } = this.getAudioConstraints(id);
            return navigator.mediaDevices.getUserMedia({ audio: { ...audio, noiseSuppression: wanted } });
        };
        // Chromium hands back the already open source (and its processing) while the old track is live: release it first
        track.stop();
        let stream;
        try {
            stream = await getMic(deviceId);
        } catch (err) {
            console.warn('Microphone re-capture failed, retrying without device id:', err);
            try {
                stream = await getMic();
            } catch (retryErr) {
                console.warn('Browser noise suppression could not be updated:', retryErr);
                this.disableRNNoiseSuppression();
                this.closeProducer(RoomClient.mediaType.audio, 'noiseSuppressionInputLost');
                this.syncRecordingAudio();
                throw new Error('Microphone input was lost; select a microphone to resume audio');
            }
        }
        if (!isCurrent() || processor.mediaStream?.getAudioTracks?.()[0] !== track || !processor.replaceInput(stream)) {
            stream.getTracks().forEach((t) => t.stop());
            return;
        }
        const applied = stream.getAudioTracks()[0]?.getSettings?.().noiseSuppression;
        if (applied !== undefined && applied !== wanted) {
            console.warn('Browser noise suppression did not change', { wanted, applied });
        }
    }

    disableRNNoiseSuppression(stopInput = true) {
        this.noiseSuppressionRequest++;
        const processor = this.RNNoiseProcessor;
        this.RNNoiseProcessor = null;
        if (processor) {
            try {
                processor.stopProcessing(stopInput);
            } catch (err) {
                // ignore
            }
            console.warn('RNNoiseProcessor already initialized, stopping previous instance.');
        }
    }

    // ####################################################
    // AUDIO/VIDEO/SCREEN CONSTRAINTS
    // ####################################################

    getAudioConstraints(deviceId) {
        // Use built-in WebRTC noise suppression unless RNNoise is available and selected by the user
        const useBuiltInNoiseSuppression = !this.isRNNoiseSuppressionSelected();

        const audioConstraints = {
            echoCancellation: true,
            autoGainControl: true,
            noiseSuppression: useBuiltInNoiseSuppression,
        };
        /*
        deviceId handling is platform-dependent:
            - iOS Safari: routing is OS-controlled; ignore deviceId.
            - Mobile (Android): best-effort with `ideal`.
            - Desktop: `exact` is reliable.
        */
        if (deviceId) {
            if (this.isMobileSafari) {
                // ignore
            } else if (this.isMobileDevice) {
                audioConstraints.deviceId = { ideal: deviceId };
            } else {
                audioConstraints.deviceId = { exact: deviceId };
            }
        }

        return {
            audio: audioConstraints,
        };
    }

    getCameraConstraints() {
        camera = camera == 'user' ? 'environment' : 'user';
        if (camera != 'user') this.camVideo = { facingMode: { exact: camera } };
        else this.camVideo = true;
        return {
            audio: false,
            video: this.camVideo,
        };
    }

    static getResolutionMap() {
        return {
            qvga: [320, 240],
            vga: [640, 480],
            hd: [1280, 720],
            fhd: [1920, 1080],
            '2k': [2560, 1440],
            '4k': [3840, 2160],
            '6k': [6144, 3456],
            '8k': [7680, 4320],
        };
    }

    // Capability maxima only rule out impossible sizes; they do not guarantee every mode.
    static updateCameraQualityOptions(track) {
        let capabilities;
        try {
            if (track?.readyState === 'live') capabilities = track.getCapabilities?.();
        } catch {
            // Some browsers expose the method without implementing width/height capabilities.
        }
        const maxWidth = capabilities?.width?.max;
        const maxHeight = capabilities?.height?.max;
        const known = Number.isFinite(maxWidth) && maxWidth > 0 && Number.isFinite(maxHeight) && maxHeight > 0;
        const long = Math.max(maxWidth, maxHeight);
        const short = Math.min(maxWidth, maxHeight);
        const resolutions = RoomClient.getResolutionMap();
        for (const option of videoQuality.options) {
            const size = resolutions[option.value];
            const unsupported = known && !!size && (Math.max(...size) > long || Math.min(...size) > short);
            option.hidden = unsupported;
            option.disabled = unsupported;
        }
        if (!videoQuality.options[videoQuality.selectedIndex]?.disabled) return false;
        videoQuality.value = 'default';
        return true;
    }

    getVideoConstraints(deviceId) {
        const selectedValue = this.getSelectedIndexValue(videoFps);
        const customFrameRate = parseInt(selectedValue, 10);

        const resolutionMap = RoomClient.getResolutionMap();

        const defaultResolution = this.isMobileDevice ? resolutionMap[this.mobileDefaultVideoQuality] : [1280, 720];
        const defaultFrameRate = this.isMobileDevice ? this.mobileDefaultVideoFps : 30;
        const [width, height] = resolutionMap[videoQuality.value] || defaultResolution;

        const constraints = {
            width: { ideal: width },
            height: { ideal: height },
            frameRate: { ideal: customFrameRate || defaultFrameRate },
        };

        if (deviceId) {
            constraints.deviceId = { exact: deviceId };
        }

        return {
            audio: false,
            video: constraints,
        };
    }

    getScreenConstraints() {
        const selectedValue = this.getSelectedIndexValue(screenFps);
        const customFrameRate = parseInt(selectedValue, 10);

        const screenResolutionMap = RoomClient.getResolutionMap();
        const resolution = screenResolutionMap[screenQuality.value];

        const videoConstraints = {
            frameRate: { ideal: customFrameRate || 30 },
        };

        if (resolution) {
            const [width, height] = resolution;
            videoConstraints.width = { ideal: width };
            videoConstraints.height = { ideal: height };
        }

        return {
            audio: true,
            video: videoConstraints,
        };
    }

    // ####################################################
    // WEBCAM ENCODING
    // ####################################################

    getWebCamEncoding() {
        let encodings;
        let codec;

        console.log('WEBCAM ENCODING', {
            forceVP8: this.forceVP8,
            forceVP9: this.forceVP9,
            forceH264: this.forceH264,
            forceAV1: this.forceAV1,
            numSimulcastStreamsWebcam: this.numSimulcastStreamsWebcam,
            enableWebcamLayers: this.enableWebcamLayers,
            webcamScalabilityMode: this.webcamScalabilityMode,
            rtpCapabilitiesCodecs: this.device.rtpCapabilities.codecs,
        });

        if (this.forceVP8) {
            codec = this.device.rtpCapabilities.codecs.find((c) => c.mimeType.toLowerCase() === 'video/vp8');
            if (!codec) throw new Error('Desired VP8 codec+configuration is not supported');
        } else if (this.forceH264) {
            codec = this.device.rtpCapabilities.codecs.find((c) => c.mimeType.toLowerCase() === 'video/h264');
            if (!codec) throw new Error('Desired H264 codec+configuration is not supported');
        } else if (this.forceVP9) {
            codec = this.device.rtpCapabilities.codecs.find((c) => c.mimeType.toLowerCase() === 'video/vp9');
            if (!codec) throw new Error('Desired VP9 codec+configuration is not supported');
        } else if (this.forceAV1) {
            codec = this.device.rtpCapabilities.codecs.find((c) => c.mimeType.toLowerCase() === 'video/av1');
            if (!codec) throw new Error('Desired AV1 codec+configuration is not supported');
        }

        if (this.enableWebcamLayers) {
            console.log('WEBCAM SIMULCAST/SVC ENABLED');

            const firstVideoCodec = this.device.rtpCapabilities.codecs.find((c) => c.kind === 'video');
            console.log('WEBCAM ENCODING: first codec available', { firstVideoCodec: firstVideoCodec });

            const { topMaxBitrate, midMaxBitrate, lowMaxBitrate, numSimulcastStreams } = this.getWebcamLayersConfig();

            // If VP9 is the only available video codec then use SVC.
            if (
                ((this.forceVP9 || this.forceAV1) && codec) ||
                (firstVideoCodec?.mimeType &&
                    ['video/vp9', 'video/av1'].includes(firstVideoCodec.mimeType.toLowerCase()))
            ) {
                console.log('WEBCAM ENCODING: VP9 or AV1 with SVC');
                encodings = [
                    {
                        maxBitrate: topMaxBitrate,
                        scalabilityMode: this.webcamScalabilityMode || 'L3T3_KEY',
                    },
                ];
            } else {
                console.log('WEBCAM ENCODING: VP8 or H264 with simulcast');
                encodings = [
                    {
                        scaleResolutionDownBy: 1,
                        maxBitrate: topMaxBitrate,
                        scalabilityMode: this.webcamScalabilityMode || 'L1T3',
                    },
                ];
                if (numSimulcastStreams > 1) {
                    encodings.unshift({
                        scaleResolutionDownBy: 2,
                        maxBitrate: midMaxBitrate,
                        scalabilityMode: this.webcamScalabilityMode || 'L1T3',
                    });
                }
                if (numSimulcastStreams > 2) {
                    encodings.unshift({
                        scaleResolutionDownBy: 4,
                        maxBitrate: lowMaxBitrate,
                        scalabilityMode: this.webcamScalabilityMode || 'L1T3',
                    });
                }
            }
        }
        return { encodings, codec };
    }

    getWebcamLayersConfig() {
        if (!this.isMobileDevice) {
            return {
                topMaxBitrate: 5000000,
                midMaxBitrate: 1000000,
                lowMaxBitrate: 500000,
                numSimulcastStreams: this.numSimulcastStreamsWebcam,
            };
        }
        const [width] = RoomClient.getResolutionMap()[videoQuality.value] || [];
        const numSimulcastStreams = this.numSimulcastStreamsWebcamMobile;
        return {
            topMaxBitrate: width >= 1280 ? this.mobileWebcamMaxBitrateHD : this.mobileWebcamMaxBitrate,
            midMaxBitrate: numSimulcastStreams > 2 ? this.mobileWebcamMaxBitrate / 2 : this.mobileWebcamLowMaxBitrate,
            lowMaxBitrate: this.mobileWebcamLowMaxBitrate,
            numSimulcastStreams,
        };
    }

    // ####################################################
    // SCREEN ENCODING
    // ####################################################

    getScreenEncoding() {
        let encodings;
        let codec;

        console.log('SCREEN ENCODING', {
            forceVP8: this.forceVP8,
            forceVP9: this.forceVP9,
            forceH264: this.forceH264,
            forceAV1: this.forceAV1,
            numSimulcastStreamsSharing: this.numSimulcastStreamsSharing,
            enableSharingLayers: this.enableSharingLayers,
            sharingScalabilityMode: this.sharingScalabilityMode,
            rtpCapabilitiesCodecs: this.device.rtpCapabilities.codecs,
        });

        if (this.forceVP8) {
            codec = this.device.rtpCapabilities.codecs.find((c) => c.mimeType.toLowerCase() === 'video/vp8');
            if (!codec) throw new Error('Desired VP8 codec+configuration is not supported');
        } else if (this.forceH264) {
            codec = this.device.rtpCapabilities.codecs.find((c) => c.mimeType.toLowerCase() === 'video/h264');
            if (!codec) throw new Error('Desired H264 codec+configuration is not supported');
        } else if (this.forceVP9) {
            codec = this.device.rtpCapabilities.codecs.find((c) => c.mimeType.toLowerCase() === 'video/vp9');
            if (!codec) throw new Error('Desired VP9 codec+configuration is not supported');
        } else if (this.forceAV1) {
            codec = this.device.rtpCapabilities.codecs.find((c) => c.mimeType.toLowerCase() === 'video/av1');
            if (!codec) throw new Error('Desired AV1 codec+configuration is not supported');
        }

        if (this.enableSharingLayers) {
            console.log('SCREEN SIMULCAST/SVC ENABLED');

            const firstVideoCodec = this.device.rtpCapabilities.codecs.find((c) => c.kind === 'video');
            console.log('SCREEN ENCODING: first codec available', { firstVideoCodec: firstVideoCodec });

            // If VP9 is the only available video codec then use SVC.
            if (
                ((this.forceVP9 || this.forceAV1) && codec) ||
                (firstVideoCodec?.mimeType &&
                    ['video/vp9', 'video/av1'].includes(firstVideoCodec.mimeType.toLowerCase()))
            ) {
                console.log('SCREEN ENCODING: VP9 or AV1 with SVC');
                encodings = [
                    {
                        maxBitrate: 5000000,
                        scalabilityMode: this.sharingScalabilityMode || 'L3T3',
                    },
                ];
            } else {
                console.log('SCREEN ENCODING: VP8 or H264 with simulcast.');
                encodings = [
                    {
                        scaleResolutionDownBy: 1,
                        maxBitrate: 5000000,
                        scalabilityMode: this.sharingScalabilityMode || 'L1T3',
                    },
                ];
                if (this.numSimulcastStreamsSharing > 1) {
                    encodings.unshift({
                        scaleResolutionDownBy: 2,
                        maxBitrate: 1000000,
                        scalabilityMode: this.sharingScalabilityMode || 'L1T3',
                    });
                }
                if (this.numSimulcastStreamsSharing > 2) {
                    encodings.unshift({
                        scaleResolutionDownBy: 4,
                        maxBitrate: 500000,
                        scalabilityMode: this.sharingScalabilityMode || 'L1T3',
                    });
                }
            }
        } else {
            // No simulcast or SVC enabled.
            encodings = [
                {
                    scaleResolutionDownBy: 1,
                    maxBitrate: 5000000,
                },
            ];
        }
        return { encodings, codec };
    }

    // ####################################################
    // HELPERS
    // ####################################################

    createButton(id, className) {
        const button = document.createElement('button');
        button.id = id;
        button.className = className;
        return button;
    }

    createVideoLoader(id) {
        const loader = document.createElement('div');
        loader.id = id;
        loader.className = 'video-loader';
        loader.innerHTML = renderRoomTemplate('videoLoaderTemplate');
        return loader;
    }

    hideVideoLoader(container) {
        const loader = container.querySelector('.video-loader');
        if (loader) loader.style.display = 'none';
    }

    hideVideoLoaderOnPlay(videoElem) {
        const container = videoElem.parentElement;
        if (!container) return;
        const hide = () => {
            this.hideVideoLoader(container);
            videoElem.removeEventListener('playing', hide);
        };
        videoElem.addEventListener('playing', hide);
    }

    createElement(id, type, className) {
        const element = document.createElement(type);
        element.id = id;
        element.className = className;
        return element;
    }

    getConsumerIdByProducerId(producerId) {
        const mappedConsumerId = this.consumersProducer.get(producerId);
        if (mappedConsumerId) return mappedConsumerId;
        for (let [consumerId, consumer] of this.consumers.entries()) {
            if (consumer.producerId === producerId) {
                return consumerId;
            }
        }
        return null;
    }

    getProducerIdByConsumerId(consumerId) {
        const consumer = this.consumers.get(consumerId);
        if (consumer) {
            return consumer.producerId;
        }
        return null;
    }

    // ####################################################
    // PRODUCER
    // ####################################################

    handleHideMe() {
        const myScreenWrap = this.getId(this.screenProducerId + '__video');
        const myVideoWrap = this.getId(this.videoProducerId + '__video');
        const myVideoWrapOff = this.getId(this.peer_id + '__videoOff');
        const myVideoPinBtn = this.getId(this.videoProducerId + '__pin');
        const myScreenPinBtn = this.getId(this.screenProducerId + '__pin');
        console.log('handleHideMe', {
            isHideMeActive: isHideMeActive,
            myScreenWrap: myScreenWrap ? myScreenWrap.id : null,
            myVideoWrap: myVideoWrap ? myVideoWrap.id : null,
            myVideoWrapOff: myVideoWrapOff ? myVideoWrapOff.id : null,
            myVideoPinBtn: myVideoPinBtn ? myVideoPinBtn.id : null,
            myScreenPinBtn: myScreenPinBtn ? myScreenPinBtn.id : null,
        });
        if (myScreenWrap) myScreenWrap.style.display = isHideMeActive ? 'none' : 'block';
        if (isHideMeActive && this.isVideoPinned && myVideoPinBtn) myVideoPinBtn.click();
        if (isHideMeActive && this.isVideoPinned && myScreenPinBtn) myScreenPinBtn.click();
        if (myVideoWrap) myVideoWrap.style.display = isHideMeActive ? 'none' : 'block';
        if (myVideoWrapOff) myVideoWrapOff.style.display = isHideMeActive ? 'none' : 'block';
        hideMeIcon.className = isHideMeActive ? html.hideMeOn : html.hideMeOff;
        hideMeIcon.style.color = isHideMeActive ? 'red' : 'white';
        isHideMeActive ? this.sound('left') : this.sound('joined');
        typeof applyParticipantGridVisibility === 'function' ? applyParticipantGridVisibility() : resizeVideoMedia();
    }

    producerExist(type) {
        return this.producerLabel.has(type);
    }

    // Raw microphone track (before RNNoise), so other consumers never need to open the device a second time
    getMicrophoneInputTrack() {
        if (!this.producerLabel.has(mediaType.audio)) return null;
        const processor = this.RNNoiseProcessor;
        const stream = processor?.isProcessing ? processor.mediaStream : this.localAudioStream;
        const track = stream?.getAudioTracks?.()[0];
        return track?.readyState === 'live' ? track : null;
    }

    closeThenProduce(type, deviceId = null, swapCamera = false) {
        const previousCamera = camera;
        this.closeProducer(type, 'closeThenProduce');
        const cameraRequest = this.cameraRequest;
        const client = this;
        setTimeout(async function () {
            if (type === mediaType.video && (cameraRequest !== client.cameraRequest || !client._isConnected)) return;
            try {
                await client.produce(type, deviceId, swapCamera);
            } catch (err) {
                console.error('closeThenProduce error, restoring previous camera', err);
                if (swapCamera && (type !== mediaType.video || (client._isConnected && client.cameraRequest === cameraRequest + 1))) {
                    camera = previousCamera;
                    try {
                        await client.produce(type, deviceId, false);
                    } catch (restoreErr) {
                        console.error('Failed to restore previous camera', restoreErr);
                    }
                }
            }
        }, 1000);
    }

    async handleLocalScreenShare(id, stream) {
        // Keep the media element for producer cleanup/recovery, never render it.
        // Only the local producer uses this path; remote consumers are unchanged.
        const tile = document.createElement('div');
        tile.id = id + '__video';
        tile.className = 'Camera local-screen-share-notice';
        tile.dataset.peerId = this.peer_id;
        tile.dataset.cameraOff = 'false';

        const video = document.createElement('video');
        video.id = id;
        video.hidden = true;
        video.setAttribute('aria-hidden', 'true');
        video.setAttribute('playsinline', '');
        video.muted = true;
        video.volume = 0;
        video.autoplay = false;
        video.controls = false;

        const message = document.createElement('div');
        message.className = 'local-screen-share-message';
        message.setAttribute('role', 'status');
        message.textContent = 'You are sharing your screen';

        // Retain the existing menu ID so normal stop/track-ended/recovery cleanup
        // removes the notice and its controls along with the producer element.
        const controls = document.createElement('div');
        controls.id = id + '__vb';
        controls.className = 'local-screen-share-controls';
        const stop = document.createElement('button');
        stop.type = 'button';
        stop.textContent = 'Stop sharing';
        stop.addEventListener('click', () => this.closeProducer(mediaType.screen));
        controls.appendChild(stop);

        tile.append(video, message, controls);
        this.videoMediaContainer.appendChild(tile);
        await this.attachMediaStream(video, stream, mediaType.screen, 'Producer');
        if (typeof applyParticipantGridVisibility === 'function') applyParticipantGridVisibility();
        handleAspectRatio();
        return video;
    }

    async handleProducer(id, type, stream) {
        if (type === mediaType.screen && BUTTONS.producerVideo.hideLocalScreenSharePreview !== false) {
            return this.handleLocalScreenShare(id, stream);
        }
        let elem, vb, vp, ts, d, p, i, au, pip, ha, fs, pm, pb, pn, pv, mv, st, dw, ri;
        switch (type) {
            case mediaType.video:
            case mediaType.screen:
                let isScreen = type === mediaType.screen;
                this.removeVideoOff(this.peer_id);

                d = document.createElement('div');
                d.className = 'Camera';
                d.id = id + '__video';
                d.dataset.peerId = this.peer_id;
                d.dataset.cameraOff = 'false';

                elem = document.createElement('video');
                elem.setAttribute('id', id);
                elem.setAttribute('volume', this.peer_id + '___pVolume');
                !isScreen && elem.setAttribute('name', this.peer_id);
                elem.setAttribute('playsinline', true);
                elem.controls = isVideoControlsOn;
                elem.autoplay = true;
                elem.muted = true;
                elem.volume = 0;
                elem.style.objectFit = isScreen || isBroadcastingEnabled ? 'contain' : 'var(--videoObjFit)';

                const localVideoLoader = this.createVideoLoader(id + '__loader');

                vb = document.createElement('div');
                vb.id = id + '__vb';
                vb.className = 'videoMenuBar hidden';

                pip = this.createButton(id + '__pictureInPicture', html.pip);
                ha = this.createButton(id + '__hideALL', html.hideALL + ' focusMode');
                fs = this.createButton(id + '__fullScreen', html.fullScreen);
                ts = this.createButton(id + '__snapshot', html.snapshot);
                mv = this.createButton(id + '__mirror', html.mirror);
                dw = this.createButton(id + '__draw', html.draw);
                pn = this.createButton(id + '__pin', html.pin);
                st = this.createElement(
                    id + '__sessionTime',
                    'span',
                    'current-session-time notranslate navbar-session-time'
                );
                vp = this.createButton(this.peer_id + '__vp', html.videoPrivacy);
                au = this.createButton(
                    this.peer_id + '__audio',
                    this.peer_info.peer_audio ? html.audioOn : html.audioOff
                );
                au.style.cursor = 'default';

                p = document.createElement('p');
                p.id = this.peer_id + '__name';
                p.className = html.userName;
                this.setPeerNameWithPresenter(p, isPresenter, this.peer_name);
                p.appendChild(this.createSelfNameLabel());

                ri = this.createElement(this.peer_id + '__recIndicator', 'span', 'rec-indicator');
                ri.innerHTML = '🔴 ';
                p.appendChild(ri);
                if (this._isRecording) ri.classList.add('active');

                i = document.createElement('i');
                i.id = this.peer_id + '__hand';
                i.className = html.userHand;
                i.style.display = this.peer_info.peer_hand ? 'inline-flex' : 'none';

                pm = document.createElement('div');
                pb = document.createElement('div');
                pm.setAttribute('id', this.peer_id + '_pitchMeter');
                pb.setAttribute('id', this.peer_id + '_pitchBar');
                pm.className = 'speechbar';
                pb.className = 'bar';
                pb.style.height = '1%';
                pm.appendChild(pb);

                pv = document.createElement('input');
                pv.id = this.peer_id + '___pVolume';
                pv.type = 'range';
                pv.min = 0;
                pv.max = 100;
                pv.value = 100;

                BUTTONS.producerVideo.audioVolumeInput && vb.appendChild(pv);
                BUTTONS.producerVideo.muteAudioButton && vb.appendChild(au);
                BUTTONS.producerVideo.videoPrivacyButton && !isScreen && vb.appendChild(vp);
                BUTTONS.producerVideo.snapShotButton && vb.appendChild(ts);
                BUTTONS.producerVideo.videoPictureInPicture &&
                    this.isVideoPictureInPictureSupported &&
                    vb.appendChild(pip);

                // Local dropdown menu
                const myDropdownDiv = document.createElement('div');
                const myDropdownBtn = this.createButton(id + '__dropdownBtn', html.expand);
                const myDropdownContent = document.createElement('div');
                myDropdownDiv.className = 'navbar-dropdown';
                myDropdownContent.className = 'navbar-dropdown-content';

                BUTTONS.producerVideo.pinVideoButton &&
                    !this.isMobileDevice &&
                    myDropdownContent.appendChild(this.createResponsiveDropdownItem(pn, 'Pin Video', 'compact'));
                BUTTONS.producerVideo.focusVideoButton &&
                    myDropdownContent.appendChild(this.createResponsiveDropdownItem(ha, 'Focus Mode'));
                BUTTONS.producerVideo.videoPictureInPicture &&
                    this.isVideoPictureInPictureSupported &&
                    myDropdownContent.appendChild(this.createResponsiveDropdownItem(pip, 'Picture in Picture'));
                BUTTONS.producerVideo.snapShotButton &&
                    myDropdownContent.appendChild(this.createResponsiveDropdownItem(ts, 'Take Snapshot'));
                BUTTONS.producerVideo.videoPrivacyButton &&
                    !isScreen &&
                    myDropdownContent.appendChild(this.createResponsiveDropdownItem(vp, 'Video Privacy'));
                BUTTONS.producerVideo.drawingButton &&
                    isScreen &&
                    myDropdownContent.appendChild(this.createResponsiveDropdownItem(dw, 'Draw'));
                BUTTONS.producerVideo.videoMirrorButton &&
                    myDropdownContent.appendChild(this.createDropdownItem(mv, 'Mirror', myDropdownContent));
                BUTTONS.producerVideo.fullScreenButton &&
                    this.isVideoFullScreenSupported &&
                    myDropdownContent.appendChild(this.createDropdownItem(fs, 'Full Screen', myDropdownContent));

                myDropdownDiv.appendChild(myDropdownBtn);
                document.body.appendChild(myDropdownContent);
                myDropdownBtn._dropdownContent = myDropdownContent;
                this.handleDropdownEvents(myDropdownDiv, myDropdownBtn, myDropdownContent);

                vb.appendChild(myDropdownDiv);
                BUTTONS.producerVideo.audioVolumeInput && vb.appendChild(pv);
                BUTTONS.producerVideo.muteAudioButton && vb.appendChild(au);
                BUTTONS.producerVideo.videoPrivacyButton && !isScreen && vb.appendChild(vp);
                BUTTONS.producerVideo.snapShotButton && vb.appendChild(ts);
                BUTTONS.producerVideo.videoPictureInPicture &&
                    this.isVideoPictureInPictureSupported &&
                    vb.appendChild(pip);
                BUTTONS.producerVideo.drawingButton && isScreen && vb.appendChild(dw);
                BUTTONS.producerVideo.focusVideoButton && vb.appendChild(ha);
                if (BUTTONS.producerVideo.pinVideoButton) this.appendPinButton(vb, pn);

                vb.appendChild(st);

                d.appendChild(elem);
                d.appendChild(localVideoLoader);
                d.appendChild(pm);
                d.appendChild(i);
                d.appendChild(p);

                d.appendChild(vb);
                vb.addEventListener('click', (e) => e.stopPropagation());

                this.videoMediaContainer.appendChild(d);
                if (typeof applyParticipantGridVisibility === 'function') applyParticipantGridVisibility();

                await this.attachMediaStream(elem, stream, type, 'Producer');

                this.myVideoEl = elem;
                this.isVideoPictureInPictureSupported && this.handlePIP(elem.id, pip.id);
                this.isVideoFullScreenSupported && this.handleFS(elem.id, fs.id);
                this.handleVB(d.id, vb.id);
                this.handleDD(elem.id, this.peer_id, true);
                this.handleTS(elem.id, ts.id);
                this.handleMV(elem.id, mv.id);
                this.handleHA(ha.id, d.id);
                BUTTONS.producerVideo.drawingButton && isScreen && this.handleDW(dw.id, d.id);
                this.handlePN(elem.id, pn.id, d.id, isScreen);
                isScreen && this.autoPinLocalScreenShare(id);
                this.handleZV(elem.id, d.id, this.peer_id);
                this.handlePV(id, pv.id);

                this.setAV(
                    this.audioConsumers.get(this.peer_id + '___pVolume'),
                    this.peer_id + '___pVolume',
                    this.peer_info.peer_audio_volume
                );

                if (!isScreen) this.handleVP(elem.id, vp.id);

                this.popupPeerInfo(p.id, this.peer_info);
                this.checkPeerInfoStatus(this.peer_info);

                if (!this.isMobileDevice) {
                    this.setTippy(pn.id, 'Toggle Pin', 'bottom');
                    this.setTippy(ha.id, 'Toggle Focus mode', 'bottom');
                    this.setTippy(pip.id, 'Toggle picture in picture', 'bottom');
                    this.setTippy(ts.id, 'Snapshot', 'bottom');
                    BUTTONS.producerVideo.drawingButton &&
                        isScreen &&
                        this.setTippy(dw.id, 'Enable screen drawing', 'bottom');
                    this.setTippy(vp.id, 'Toggle video privacy', 'bottom');
                    this.setTippy(au.id, 'Audio status', 'bottom');
                }

                handleAspectRatio();
                console.log('[addProducer] Video-element-count', this.videoMediaContainer.childElementCount);
                break;
            case mediaType.audio:
                elem = document.createElement('audio');
                elem.setAttribute('id', id);
                elem.setAttribute('name', 'LOCAL-AUDIO');
                elem.setAttribute('volume', this.peer_id + '___pVolume');
                elem.controls = false;
                elem.autoplay = true;
                elem.muted = true;
                elem.volume = 0;
                this.myAudioEl = elem;
                this.localAudioEl.appendChild(elem);

                await this.attachMediaStream(elem, stream, type, 'Producer');

                const audioConsumerId = this.peer_id + '___pVolume';
                this.audioConsumers.set(audioConsumerId, elem.id);

                this.setAV(elem.id, audioConsumerId, this.peer_info.peer_audio_volume);
                this.handlePV(elem.id, audioConsumerId);

                console.log('[addProducer] audio-element-count', this.localAudioEl.childElementCount);
                break;
            case mediaType.audioTab:
                // Local monitor of the shared tab/system audio: always muted (no echo), kept for recording
                elem = document.createElement('audio');
                elem.setAttribute('id', id);
                elem.setAttribute('name', 'LOCAL-AUDIO');
                elem.controls = false;
                elem.autoplay = true;
                elem.muted = true;
                elem.volume = 0;
                this.localAudioEl.appendChild(elem);

                await this.attachMediaStream(elem, stream, type, 'Producer');

                console.log('[addProducer] audio-element-count', this.localAudioEl.childElementCount);
                break;
            default:
                break;
        }
        return elem;
    }

    async pauseProducer(type) {
        if (!this.producerLabel.has(type)) {
            return console.warn('There is no producer for this type ' + type);
        }

        const producer_id = this.producerLabel.get(type);
        this.producers.get(producer_id).pause();
        if (type === mediaType.audio) {
            this.guardSpeechMicrophone(this.producers.get(producer_id).track, false);
        }

        try {
            const response = await this.socket.request('pauseProducer', { producer_id, type });
            console.log('Producer paused', response);
        } catch (error) {
            console.error('Error pausing producer', error);
        }

        switch (type) {
            case mediaType.audio:
                this.event(_EVENTS.pauseAudio);
                break;
            case mediaType.video:
                this.event(_EVENTS.pauseVideo);
                break;
            case mediaType.screen:
                this.event(_EVENTS.pauseScreen);
                break;
            default:
                return;
        }
    }

    async resumeProducer(type) {
        if (!this.producerLabel.has(type)) {
            return console.warn('There is no producer for this type ' + type);
        }

        const producer_id = this.producerLabel.get(type);
        this.producers.get(producer_id).resume();
        if (type === mediaType.audio) {
            this.guardSpeechMicrophone(this.producers.get(producer_id).track, true);
        }

        try {
            const response = await this.socket.request('resumeProducer', { producer_id, type });
            console.log('Producer resumed', response);
        } catch (error) {
            console.error('Error resuming producer', error);
        }

        switch (type) {
            case mediaType.audio:
                this.event(_EVENTS.resumeAudio);
                break;
            case mediaType.video:
                this.event(_EVENTS.resumeVideo);
                break;
            case mediaType.screen:
                this.event(_EVENTS.resumeScreen);
                break;
            default:
                return;
        }
    }

    closeProducer(type, event = 'Close Producer') {
        if (type === mediaType.video) this.cameraRequest++;
        if (type === mediaType.audio) {
            this.microphoneRequest++;
            this.disableRNNoiseSuppression();
            stopMicrophoneProcessing();
            this.localAudioStream?.getAudioTracks().forEach((track) => track.stop());
            this.localAudioStream = null;
        }
        if (!this.producerLabel.has(type)) {
            return console.warn('There is no producer for this type ' + type);
        }

        const producer_id = this.producerLabel.get(type);
        const producer = this.producers.get(producer_id);

        // Stop all tracks of the producer's stream
        if (producer && producer.track) {
            try {
                producer.track.stop();
            } catch (err) {
                console.warn('Error stopping producer track:', err);
            }
        }

        const data = {
            peer_name: this.peer_name,
            producer_id: producer_id,
            type: type,
            status: false,
        };
        console.log(`${event} ${type}`, data);

        this.socket.emit('producerClosed', data);

        this.producers.get(producer_id).close();
        this.producers.delete(producer_id);
        this.producerLabel.delete(type);

        console.log(`[${event}] - PRODUCER LABEL`, this.producerLabel);

        if (type === mediaType.video || type === mediaType.screen) {
            if (this.isVideoPinned && this.pinnedVideoPlayerId == producer_id) {
                this.removeVideoPinMediaContainer();
                console.log('Remove pin container due the Producer close', {
                    producer_id: producer_id,
                    producer_type: type,
                });
            }

            const video = this.getId(producer_id);
            this.removeVideoProducer(video, event);
            this.scheduleParticipantViewRestore();
        }

        if (type === mediaType.audio) {
            const audio = this.getId(producer_id);
            this.removeAudioProducer(audio, event);
        }

        if (type === mediaType.audioTab) {
            const auTab = this.getId(producer_id);
            this.removeAudioProducer(auTab, event);
        }

        switch (type) {
            case mediaType.audioTab:
                console.log('Closed audio tab');
                break;
            case mediaType.audio:
                this.setIsAudio(this.peer_id, false);
                this.event(_EVENTS.stopAudio);
                break;
            case mediaType.video:
                this.setIsVideo(false);
                this.event(_EVENTS.stopVideo);
                break;
            case mediaType.screen:
                this.setIsScreen(false);
                this.event(_EVENTS.stopScreen);
                if (this.producerLabel.has(mediaType.audioTab)) {
                    this.closeProducer(mediaType.audioTab, event);
                }
                break;
            default:
                break;
        }
        if (event !== 'microphoneMuted') this.sound('left');
    }

    async produceScreenAudio(stream) {
        try {
            if (this.producerLabel.has(mediaType.audioTab)) {
                return console.warn('Producer already exists for this type ' + mediaType.audioTab);
            }

            const track = stream.getAudioTracks()[0];
            const params = {
                track,
                stopTracks: false, // see produce()
                appData: {
                    // Kept apart from the mic so receivers can control its volume separately
                    mediaType: mediaType.audioTab,
                },
            };

            const producerSa = await this.producerTransport.produce(params);

            console.log('PRODUCER SCREEN AUDIO', producerSa);

            this.producers.set(producerSa.id, producerSa);
            this.producerLabel.set(mediaType.audioTab, producerSa.id);

            console.log('[produceScreenAudio] - PRODUCER LABEL', this.producerLabel);

            await this.handleProducer(producerSa.id, mediaType.audioTab, stream);

            producerSa.on('trackended', () => {
                this.closeProducer(mediaType.audioTab, 'trackended');
            });

            producerSa.on('transportclose', () => {
                this.closeProducer(mediaType.audioTab, 'transportclose');
            });
        } catch (err) {
            console.error('Produce Screen Audio error:', err);
        }
    }

    // ####################################################
    // REMOVE PRODUCER VIDEO/AUDIO
    // ####################################################

    removeVideoProducer(video, event) {
        const d = this.getId(video.id + '__video');
        const vb = this.getId(video.id + '__vb');

        // Destroy drawing overlay if present
        if (d && typeof VideoDrawingOverlay !== 'undefined') {
            VideoDrawingOverlay.destroyById(d.id);
        }

        // Clean up dropdown menus appended to body
        if (vb) {
            const dropdownBtns = vb.querySelectorAll('[id$="_expandBtn"], [id$="__dropdownBtn"]');
            dropdownBtns.forEach((btn) => {
                if (btn._dropdownContent) {
                    btn._dropdownContent.remove();
                }
            });
        }

        video.srcObject.getTracks().forEach(function (track) {
            track.stop();
        });
        video.parentNode.removeChild(video);

        d.parentNode.removeChild(d);
        vb.parentNode.removeChild(vb);

        handleAspectRatio();

        console.log(`[${event}] Video-element-count`, this.videoMediaContainer.childElementCount);
    }

    removeAudioProducer(audio, event) {
        audio.srcObject.getTracks().forEach(function (track) {
            track.stop();
        });
        audio.parentNode.removeChild(audio);
        this.syncRecordingAudio();

        console.log(`[${event}] audio-element-count`, this.localAudioEl.childElementCount);
    }

    // ####################################################
    // CONSUMER
    // ####################################################

    async consume(producer_id, peer_name, peer_info, type) {
        let createdConsumer = null;
        const existingConsumerId = this.consumersProducer.get(producer_id);
        if (existingConsumerId && this.consumers.has(existingConsumerId)) {
            if (this.resumedConsumers.has(existingConsumerId)) return;
            const resumed = await this.resumeConsumerWithRetry(existingConsumerId, type);
            if (!resumed) {
                console.error('Reconcile: could not resume existing consumer, removing for recreate', {
                    producer_id,
                    consumer_id: existingConsumerId,
                    type,
                });
                this.removeConsumer(existingConsumerId, this.consumers.get(existingConsumerId).kind);
            }
            return;
        }

        if (this.consumingProducers.has(producer_id)) return;
        this.consumingProducers.add(producer_id);

        try {
            const { consumer, stream, kind } = await this.getConsumeStream(producer_id, peer_info.peer_id, type);
            createdConsumer = consumer;

            console.log('CONSUMER MEDIA TYPE ----> ' + type);
            console.log('CONSUMER', consumer);

            this.consumers.set(consumer.id, consumer);
            this.consumersProducer.set(producer_id, consumer.id);

            await this.handleConsumer(consumer.id, type, stream, peer_name, peer_info);

            // https://mediasoup.discourse.group/t/create-server-side-consumers-with-paused-true/244
            const resumed = await this.resumeConsumerWithRetry(consumer.id, type);
            if (!resumed) {
                console.error('Failed to resume consumer after retries, removing it for later reconcile', {
                    consumer_id: consumer.id,
                    producer_id,
                    type,
                });
                this.removeConsumer(consumer.id, kind);
                return;
            }

            if (kind === 'video' && isParticipantsListOpen) {
                await getRoomParticipants();
            }

            wbUpdate();

            this.editorUpdate();

            consumer.on('trackended', () => {
                console.log('Consumer track end', { id: consumer.id, type });
                this.removeConsumer(consumer.id, consumer.kind);
            });

            consumer.on('transportclose', () => {
                console.log('Consumer transport close', { id: consumer.id, type });
                this.removeConsumer(consumer.id, consumer.kind);
            });
        } catch (error) {
            if (error.code === 'PRODUCER_NOT_FOUND') {
                console.debug('Consume skipped: producer is no longer available', { producer_id, type });
                return;
            }

            console.error('Error in consume', error);

            if (createdConsumer && this.consumers.has(createdConsumer.id)) {
                this.removeConsumer(createdConsumer.id, createdConsumer.kind);
            }

            popupHtmlMessage(null, image.network, 'Consume', error, 'center', false, false);
        } finally {
            this.consumingProducers.delete(producer_id);
        }
    }

    async resumeConsumerWithRetry(consumer_id, type) {
        try {
            const response = await this.socket.requestWithRetry('resumeConsumer', { consumer_id, type });
            this.resumedConsumers.add(consumer_id);
            console.log('Consumer resumed', { consumer_id, type, response });
            return true;
        } catch (error) {
            console.error('Error resuming consumer after retries', { consumer_id, type, error });
            return false;
        }
    }

    // ####################################################
    // CONSUMER RECONCILIATION
    // ####################################################

    startConsumerReconcile(intervalMs = 30000) {
        if (this.consumerReconcileInterval) return;
        const schedule = () => {
            const delay = Math.round(intervalMs * (0.8 + Math.random() * 0.4));
            this.consumerReconcileInterval = setTimeout(async () => {
                await this.reconcileConsumers();
                if (this.consumerReconcileInterval) schedule();
            }, delay);
        };
        schedule();
        console.log('Consumer reconcile started', { intervalMs });
    }

    stopConsumerReconcile() {
        if (this.consumerReconcileInterval) {
            clearTimeout(this.consumerReconcileInterval);
            this.consumerReconcileInterval = null;
            console.log('Consumer reconcile stopped');
        }
    }

    async reconcileConsumers() {
        if (!this._isConnected || !this.socket || !this.socket.connected) return;
        if (this.RoomIsLocked && !this.RoomPasswordValid) return;
        if (this.RoomIsLobby && !this.RoomLobbyAccepted) return;
        if (this.consumerReconcileInProgress) return;
        this.consumerReconcileInProgress = true;
        try {
            const producers = await this.socket.request(
                'getProducers',
                { knownProducerIds: [...this.consumersProducer.keys()] },
                5000
            );
            await this.handleNewProducers(producers, true);
        } catch (error) {
            console.warn('Consumer reconcile failed', error);
        } finally {
            this.consumerReconcileInProgress = false;
        }
    }

    // ####################################################
    // DATA CHANNEL (Chat via mediasoup DataChannel)
    // ####################################################

    async initChatDataProducer() {
        if (!this.producerTransport) {
            console.warn('Producer transport not available, skipping chat DataProducer creation');
            return;
        }

        try {
            this.chatDataProducer = await this.producerTransport.produceData({
                ordered: true,
                maxRetransmits: 3,
                label: 'chat',
                appData: { type: 'chat' },
            });

            this.chatDataProducer.on('open', () => {
                console.log('✅ Chat DataProducer open');
            });

            this.chatDataProducer.on('close', () => {
                console.log('Chat DataProducer closed');
                this.chatDataProducer = null;
            });

            this.chatDataProducer.on('error', (error) => {
                console.error('Chat DataProducer error', error);
            });

            this.chatDataProducer.on('transportclose', () => {
                console.log('Chat DataProducer transport closed');
                this.chatDataProducer = null;
            });

            console.log('Chat DataProducer created', { id: this.chatDataProducer.id });
        } catch (error) {
            console.error('Failed to create chat DataProducer', error);
            this.chatDataProducer = null;
        }
    }

    async consumeData(dataProducerId, producerIdentity) {
        if (!producerIdentity?.peer_id || !producerIdentity?.peer_name) return;
        const transport = this.consumerTransport;
        if (!transport || transport.closed) {
            console.warn('Consumer transport not available, skipping DataConsumer creation');
            return;
        }

        // Avoid duplicated chat messages when the same DataProducer is announced twice
        // (e.g. getDataProducers after a recovery racing a newDataProducer broadcast)
        for (const existing of this.chatDataConsumers.values()) {
            if (existing.dataProducerId === dataProducerId && !existing.closed) return;
        }

        try {
            const params = await this.socket.request('consumeData', {
                consumerTransportId: transport.id,
                dataProducerId,
            });

            if (!params || params.error) {
                console.warn('ConsumeData request was not completed');
                return;
            }
            if (transport !== this.consumerTransport || transport.closed) return;

            const dataConsumer = await transport.consumeData({
                id: params.id,
                dataProducerId: params.dataProducerId,
                sctpStreamParameters: params.sctpStreamParameters,
                label: params.label,
                protocol: params.protocol,
                appData: params.appData,
            });
            if (transport !== this.consumerTransport || transport.closed) {
                dataConsumer.close();
                return;
            }

            dataConsumer.on('message', (data) => {
                try {
                    const parsed = JSON.parse(data);
                    const msg = { ...parsed, peer_id: producerIdentity.peer_id, peer_name: producerIdentity.peer_name, peer_avatar: producerIdentity.peer_avatar };
                    if (msg.type === 'chat') {
                        console.log('DataChannel chat message received', msg);
                        // Drop messages that violate current moderator restrictions
                        const isPublicMessage = msg.to_peer_id === 'all';
                        const isAIMessage = ['ChatGPT', 'DeepSeek'].includes(msg.to_peer_id);
                        if (!isAIMessage) {
                            if (isPublicMessage && this._moderator.chat_cant_publicly) {
                                console.warn('Dropping DataChannel public message: disabled by moderator', msg);
                                return;
                            }
                            if (!isPublicMessage && this._moderator.chat_cant_privately) {
                                console.warn('Dropping DataChannel private message: disabled by moderator', msg);
                                return;
                            }
                        }
                        this.showMessage(msg);
                    }
                } catch (error) {
                    console.error('Failed to parse DataChannel message', error);
                }
            });

            dataConsumer.on('close', () => {
                console.log('DataConsumer closed', { id: dataConsumer.id });
                this.chatDataConsumers.delete(dataConsumer.id);
            });

            dataConsumer.on('error', (error) => {
                console.error('DataConsumer error', { id: dataConsumer.id, error });
            });

            dataConsumer.on('transportclose', () => {
                console.log('DataConsumer transport closed', { id: dataConsumer.id });
                this.chatDataConsumers.delete(dataConsumer.id);
            });

            this.chatDataConsumers.set(dataConsumer.id, dataConsumer);

            console.log('DataConsumer created', {
                id: dataConsumer.id,
                dataProducerId: params.dataProducerId,
                label: params.label,
            });
        } catch (error) {
            console.error('Failed to consume data', error);
        }
    }

    isChatDataChannelOpen() {
        return this.chatDataProducer && !this.chatDataProducer.closed && this.chatDataProducer.readyState === 'open';
    }

    sendChatDataChannelMessage(data) {
        if (!this.isChatDataChannelOpen()) return false;

        try {
            const message = JSON.stringify(data);
            this.chatDataProducer.send(message);
            return true;
        } catch (error) {
            console.error('Failed to send DataChannel message', error);
            return false;
        }
    }

    async getConsumeStream(producerId, peer_id, type) {
        if (!this.device) {
            throw new Error('Device not initialized');
        }

        // Use the same transport for the server request and the local consume, even if a
        // recovery swaps this.consumerTransport while the request is in flight
        const transport = this.consumerTransport;
        if (!transport) {
            throw new Error('Consumer transport not initialized');
        }

        const { rtpCapabilities } = this.device;

        const data = await this.socket.requestWithRetry('consume', {
            consumerTransportId: transport.id,
            rtpCapabilities,
            producerId,
            type,
        });

        const { id, kind, rtpParameters } = data;
        const codecOptions = {};
        const isScreenMedia = type == mediaType.screen || type == mediaType.audioTab;
        const streamId = peer_id + (isScreenMedia ? '-screen-sharing' : '-mic-webcam');
        const consumer = await transport.consume({
            id,
            producerId,
            kind,
            rtpParameters,
            codecOptions,
            streamId,
            appData: { mediaType: type },
        });

        const stream = new MediaStream();
        stream.addTrack(consumer.track);

        return {
            consumer,
            stream,
            kind,
        };
    }

    async handleConsumer(id, type, stream, peer_name, peer_info) {
        let elem, vb, d, p, i, cm, au, pip, fs, ts, sf, sm, sv, ban, ko, pb, pm, pv, pn, ha, hg, mv, dw, role;

        let eDiv, eBtn, eVc; // expand buttons

        console.log('PEER-INFO', peer_info);

        const remotePeerId = peer_info.peer_id;
        const remoteIsScreen = type == mediaType.screen;
        const remotePeerAudio = peer_info.peer_audio;
        const remotePeerAudioVolume = peer_info.peer_audio_volume;
        const remotePrivacyOn = peer_info.peer_video_privacy;
        const remotePeerPresenter = peer_info.peer_presenter;

        switch (type) {
            case mediaType.video:
            case mediaType.screen:
                this.removeVideoOff(remotePeerId);

                d = document.createElement('div');
                d.className = 'Camera';
                d.id = id + '__video';
                d.dataset.peerId = remotePeerId;
                d.dataset.cameraOff = 'false';

                elem = document.createElement('video');
                elem.setAttribute('id', id);
                elem.setAttribute('volumeBar', remotePeerId + '___pVolume');
                !remoteIsScreen && elem.setAttribute('name', remotePeerId);
                elem.setAttribute('playsinline', true);
                elem.controls = isVideoControlsOn;
                elem.autoplay = true;
                elem.muted = true;
                elem.className = '';
                elem.style.objectFit = remoteIsScreen || isBroadcastingEnabled ? 'contain' : 'var(--videoObjFit)';

                const remoteVideoLoader = this.createVideoLoader(id + '__loader');

                vb = document.createElement('div');
                vb.id = id + '__vb';
                vb.className = 'videoMenuBar hidden';

                eDiv = document.createElement('div');
                eDiv.className = 'navbar-dropdown';

                eBtn = this.createButton(
                    remotePeerId + (type === mediaType.screen ? '_screen_' : '_video_') + '_expandBtn',
                    html.expand
                );

                eVc = document.createElement('div');
                eVc.className = 'navbar-dropdown-content';
                eVc.id = remotePeerId + (type === mediaType.screen ? '_screen_' : '_video_') + '_videoExpandContent';

                pip = this.createButton(id + '__pictureInPicture', html.pip);
                mv = this.createButton(id + '__videoMirror', html.mirror);
                fs = this.createButton(id + '__fullScreen', html.fullScreen);
                ts = this.createButton(id + '__snapshot', html.snapshot);
                dw = this.createButton(id + '__draw', html.draw);
                pn = this.createButton(id + '__pin', html.pin);
                ha = this.createButton(id + '__hideALL', html.hideALL + ' focusMode');
                hg = this.createButton(id + '___' + remotePeerId + '___hideFromGrid', html.hideFromGrid);
                sf = this.createButton(id + '___' + remotePeerId + '___sendFile', html.sendFile);
                sm = this.createButton(id + '___' + remotePeerId + '___sendMsg', html.sendMsg);
                sv = this.createButton(id + '___' + remotePeerId + '___sendVideo', html.sendVideo);
                cm = this.createButton(id + '___' + remotePeerId + '___video', html.videoOn);
                au = this.createButton(remotePeerId + '__audio', remotePeerAudio ? html.audioOn : html.audioOff);

                ban = this.createButton(id + '___' + remotePeerId + '___ban', html.ban);
                ko = this.createButton(id + '___' + remotePeerId + '___kickOut', html.kickOut);
                role = this.createButton(
                    id + '___' + remotePeerId + '___role',
                    remotePeerPresenter ? html.presenterRoleRemove : html.presenterRole
                );
                if (remotePeerPresenter) role.classList.add('presenter-role-active');

                i = document.createElement('i');
                i.id = remotePeerId + '__hand';
                i.className = html.userHand;
                i.style.display = peer_info.peer_hand ? 'inline-flex' : 'none';

                p = document.createElement('p');
                p.id = remotePeerId + '__name';
                p.className = html.userName;
                this.setPeerNameWithPresenter(p, remotePeerPresenter, peer_name);

                pm = document.createElement('div');
                pb = document.createElement('div');
                pm.setAttribute('id', remotePeerId + '__pitchMeter');
                pb.setAttribute('id', remotePeerId + '__pitchBar');
                pm.className = 'speechbar';
                pb.className = 'bar';
                pb.style.height = '1%';
                pm.appendChild(pb);

                pv = document.createElement('input');
                pv.id = remotePeerId + '___pVolume';
                pv.type = 'range';
                pv.min = 0;
                pv.max = 100;
                pv.value = 100;

                // Independent volume for the shared tab/system audio, shown only while it is consumed
                const sav =
                    remoteIsScreen && BUTTONS.consumerVideo.audioVolumeInput ? document.createElement('input') : null;
                if (sav) {
                    sav.id = remotePeerId + '___sVolume';
                    sav.type = 'range';
                    sav.min = 0;
                    sav.max = 100;
                    sav.value = 100;
                }

                // Build dropdown items
                BUTTONS.consumerVideo.pinVideoButton &&
                    !this.isMobileDevice &&
                    eVc.appendChild(this.createResponsiveDropdownItem(pn, 'Pin Video', 'compact'));
                BUTTONS.consumerVideo.focusVideoButton &&
                    eVc.appendChild(this.createResponsiveDropdownItem(ha, 'Focus Mode'));
                BUTTONS.consumerVideo.videoPictureInPicture &&
                    this.isVideoPictureInPictureSupported &&
                    eVc.appendChild(this.createResponsiveDropdownItem(pip, 'Picture in Picture'));
                BUTTONS.consumerVideo.snapShotButton &&
                    eVc.appendChild(this.createResponsiveDropdownItem(ts, 'Take Snapshot'));
                BUTTONS.consumerVideo.drawingButton &&
                    remoteIsScreen &&
                    eVc.appendChild(this.createResponsiveDropdownItem(dw, 'Draw'));
                BUTTONS.consumerVideo.audioVolumeInput &&
                    eVc.appendChild(this.createResponsiveDropdownRangeItem(pv, 'Volume', 'fa-volume-high'));
                if (sav) {
                    sav.setAttribute('aria-label', window.i18n?.t('Screen audio volume', 'buttons') || 'Screen audio volume');
                    sav._dropdownItem = eVc.appendChild(
                        this.createResponsiveDropdownRangeItem(sav, 'Screen audio volume', 'fa-desktop')
                    );
                }
                BUTTONS.consumerVideo.presenterRoleButton &&
                    eVc.appendChild(
                        this.createDropdownItem(
                            role,
                            remotePeerPresenter ? 'Remove presenter role' : 'Set as presenter',
                            eVc
                        )
                    );
                BUTTONS.consumerVideo.hideFromGridButton &&
                    eVc.appendChild(this.createDropdownItem(hg, 'Hide from grid', eVc));
                BUTTONS.consumerVideo.videoMirrorButton && eVc.appendChild(this.createDropdownItem(mv, 'Mirror', eVc));
                BUTTONS.consumerVideo.fullScreenButton &&
                    this.isVideoFullScreenSupported &&
                    eVc.appendChild(this.createDropdownItem(fs, 'Full Screen', eVc));
                BUTTONS.consumerVideo.sendMessageButton &&
                    eVc.appendChild(this.createDropdownItem(sm, 'Private Message', eVc));

                BUTTONS.settings.fileSharing && BUTTONS.consumerVideo.sendFileButton && eVc.appendChild(this.createDropdownItem(sf, 'Send File', eVc));
                BUTTONS.consumerVideo.sendVideoButton &&
                    eVc.appendChild(this.createDropdownItem(sv, 'Send Video/Audio', eVc));
                BUTTONS.consumerVideo.banButton && eVc.appendChild(this.createDropdownItem(ban, 'Ban', eVc, 'red'));
                BUTTONS.consumerVideo.ejectButton &&
                    eVc.appendChild(this.createDropdownItem(ko, 'Kick Out', eVc, 'red'));

                eDiv.appendChild(eBtn);
                document.body.appendChild(eVc);
                eBtn._dropdownContent = eVc;
                this.handleDropdownEvents(eDiv, eBtn, eVc);

                vb.appendChild(eDiv);
                BUTTONS.consumerVideo.audioVolumeInput && vb.appendChild(pv);
                if (sav) {
                    const icon = document.createElement('i');
                    icon.className = 'fas fa-desktop';
                    icon.setAttribute('aria-hidden', 'true');
                    sav._barItem = document.createElement('span');
                    sav._barItem.className = 'screen-audio-volume navbar-secondary-action';
                    sav._barItem.append(icon, sav);
                    vb.appendChild(sav._barItem);
                }
                BUTTONS.consumerVideo.muteAudioButton && vb.appendChild(au);
                BUTTONS.consumerVideo.muteVideoButton && vb.appendChild(cm);
                BUTTONS.consumerVideo.snapShotButton && vb.appendChild(ts);
                BUTTONS.consumerVideo.videoPictureInPicture &&
                    this.isVideoPictureInPictureSupported &&
                    vb.appendChild(pip);
                BUTTONS.consumerVideo.drawingButton && remoteIsScreen && vb.appendChild(dw);
                BUTTONS.consumerVideo.focusVideoButton && vb.appendChild(ha);

                if (BUTTONS.consumerVideo.pinVideoButton) this.appendPinButton(vb, pn);

                d.appendChild(elem);
                d.appendChild(remoteVideoLoader);
                d.appendChild(i);
                d.appendChild(p);
                d.appendChild(pm);

                d.appendChild(vb);
                vb.addEventListener('click', (e) => e.stopPropagation());

                this.videoMediaContainer.appendChild(d);

                await this.attachMediaStream(elem, stream, type, 'Consumer');

                this.isVideoPictureInPictureSupported && this.handlePIP(elem.id, pip.id);
                this.isVideoFullScreenSupported && this.handleFS(elem.id, fs.id);
                this.handleVB(d.id, vb.id);
                this.handleDD(elem.id, remotePeerId);
                this.handleTS(elem.id, ts.id);
                this.handleMV(elem.id, mv.id);
                BUTTONS.consumerVideo.drawingButton && remoteIsScreen && this.handleDW(dw.id, d.id);
                this.handleSF(sf.id, peer_name, remotePeerId);
                this.handleHA(ha.id, d.id);
                this.handleHFG(hg.id, remotePeerId);
                this.handleSM(sm.id, peer_name, remotePeerId);
                this.handleSV(sv.id, peer_name, remotePeerId);
                BUTTONS.consumerVideo.muteVideoButton && this.handleCM(cm.id, remotePeerId);
                BUTTONS.consumerVideo.muteAudioButton && this.handleAU(au.id, remotePeerId);
                this.handleCV(pv.id);
                if (sav) this.handleScreenAudioVolume(sav);


                this.handleBAN(ban.id, remotePeerId);
                this.handleKO(ko.id, remotePeerId);
                this.handleRole(role.id, remotePeerId, remotePeerPresenter);
                this.handlePN(elem.id, pn.id, d.id, remoteIsScreen);
                this.handleZV(elem.id, d.id, remotePeerId);
                this.popupPeerInfo(p.id, peer_info);
                this.checkPeerInfoStatus(peer_info);

                if (!remoteIsScreen && remotePrivacyOn) this.setVideoPrivacyStatus(remotePeerId, remotePrivacyOn);

                if (remoteIsScreen && !isHideALLVideosActive) pn.click();

                if (isHideALLVideosActive) {
                    isHideALLVideosActive = false;
                    const children = this.videoMediaContainer.children;
                    const btnsHA = document.querySelectorAll('.focusMode');
                    for (let child of children) {
                        child.style.display = 'block';
                    }
                    btnsHA.forEach((btn) => {
                        btn.style.color = 'white';
                    });
                }

                if (typeof applyParticipantGridVisibility === 'function') applyParticipantGridVisibility();

                if (!this.isMobileDevice) {
                    this.refreshPinLabels();
                    this.setTippy(ha.id, 'Toggle Focus mode', 'bottom');
                    this.setTippy(pip.id, 'Toggle picture in picture', 'bottom');
                    this.setTippy(ts.id, 'Snapshot', 'bottom');
                    BUTTONS.consumerVideo.drawingButton &&
                        remoteIsScreen &&
                        this.setTippy(dw.id, 'Enable screen drawing', 'bottom');
                    this.setTippy(cm.id, 'Hide', 'bottom');
                    this.setTippy(au.id, 'Mute', 'bottom');
                    this.setTippy(pv.id, '🔊 Volume', 'bottom');
                    if (sav) this.setTippy(sav.id, 'Screen audio volume', 'bottom');
                }

                // Use helper function to set audio volume
                this.setAV(
                    this.audioConsumers.get(remotePeerId + '___pVolume'),
                    remotePeerId + '___pVolume',
                    remotePeerAudioVolume,
                    true
                );

                this.setPeerAudio(remotePeerId, remotePeerAudio);

                handleAspectRatio();
                console.log('[addConsumer] Video-element-count', this.videoMediaContainer.childElementCount);

                this.sound('joined');
                break;
            case mediaType.audio:
            case mediaType.audioTab:
                const isScreenAudio = type === mediaType.audioTab;
                // Mic and shared screen audio get distinct keys, so each keeps its own volume control
                const audioConsumerId = remotePeerId + (isScreenAudio ? '___sVolume' : '___pVolume');

                elem = document.createElement('audio');
                elem.setAttribute('id', id);
                elem.setAttribute('volumeBar', audioConsumerId);
                elem.autoplay = true;
                elem.volume = 1.0;

                if (!this.hasAudioTrack(stream)) {
                    elem.muted = true;
                }

                if (isScreenAudio) {
                    const range = this.getId(audioConsumerId);
                    this.setAudioVolume(elem, range ? range.value / 100 : 1);
                }
                this.remoteAudioEl.appendChild(elem);

                await this.attachMediaStream(elem, stream, type, 'Consumer');

                // Store audio consumer and set volume
                this.audioConsumers.set(audioConsumerId, id);

                if (isScreenAudio) {
                    this.syncScreenAudioVolume(audioConsumerId);
                } else {
                    // Use helper function to set audio volume
                    this.setAV(id, audioConsumerId, remotePeerAudioVolume, true);
                    this.handleCV(audioConsumerId);

                    this.setPeerAudio(remotePeerId, remotePeerAudio);
                }

                if (sinkId && speakerSelect.value) {
                    this.changeAudioDestination(elem, false);
                }

                elem._peerName = peer_name;
                // Remote audio is never paused on purpose, so a pause means the browser interrupted it
                // (iOS call/Siri, autoplay policy). Detaching the element also pauses it: skip that case.
                elem.addEventListener('pause', () => {
                    if (!elem.isConnected || document.hidden || this.blockedAudioElements.has(elem)) return;
                    this.playRemoteAudio(elem);
                });
                // autoplay alone fails silently when blocked (e.g. Safari with no active capture)
                this.playRemoteAudio(elem);

                //elem.addEventListener('play', () => { elem.volume = 0.1 });
                console.log('[Add audioConsumers]', this.audioConsumers);
                break;
            default:
                break;
        }
        return elem;
    }

    removeConsumer(consumer_id, consumer_kind) {
        const consumer = this.consumers.get(consumer_id);
        if (!consumer) return;

        console.log('Remove consumer', { consumer_id: consumer_id, consumer_kind: consumer_kind });

        const elem = this.getId(consumer_id);
        if (elem) {
            elem.srcObject?.getTracks().forEach((track) => track.stop());
            elem.remove();
            if (this.blockedAudioElements.delete(elem)) this.updateAudioUnlockPrompt();
        }

        if (consumer_kind === 'video') {
            const d = this.getId(consumer_id + '__video');
            const vb = this.getId(consumer_id + '__vb');

            if (d) {
                // Destroy drawing overlay if present
                if (typeof VideoDrawingOverlay !== 'undefined') {
                    VideoDrawingOverlay.destroyById(d.id);
                }

                // Clean up dropdown menus appended to body
                const dropdownBtns = vb ? vb.querySelectorAll('[id$="_expandBtn"], [id$="__dropdownBtn"]') : [];
                dropdownBtns.forEach((btn) => {
                    if (btn._dropdownContent) {
                        btn._dropdownContent.remove();
                    }
                });

                // Check if video is in focus-mode...
                if (d.hasAttribute('focus-mode')) {
                    const dhaBtn = this.getId(consumer_id + '__hideALL');
                    if (dhaBtn) {
                        dhaBtn.click();
                    }
                }
                d.remove();
                vb?.remove();

                //alert(this.pinnedVideoPlayerId + '==' + consumer_id);
                if (this.isVideoPinned && this.pinnedVideoPlayerId == consumer_id) {
                    this.removeVideoPinMediaContainer();
                    this.scheduleParticipantViewRestore();
                    console.log('Remove pin container due the Consumer close', {
                        consumer_id: consumer_id,
                        consumer_kind: consumer_kind,
                    });
                }
            }

            handleAspectRatio();
            console.log(
                '[removeConsumer - ' + consumer_kind + '] Video-element-count',
                this.videoMediaContainer.childElementCount
            );
        }

        if (consumer_kind === 'audio') {
            const audioConsumerPlayerId = this.getMapKeyByValue(this.audioConsumers, consumer_id);
            if (audioConsumerPlayerId) {
                this.audioConsumers.delete(audioConsumerPlayerId);
                if (audioConsumerPlayerId.endsWith('___sVolume')) {
                    this.syncScreenAudioVolume(audioConsumerPlayerId);
                } else {
                    const inputPv = this.getId(audioConsumerPlayerId);
                    if (inputPv) inputPv.style.display = 'none';
                }
                console.log('Remove audio Consumer', {
                    consumer_id: consumer_id,
                    audioConsumerPlayerId: audioConsumerPlayerId,
                    audioConsumers: this.audioConsumers,
                });
            }
            this.syncRecordingAudio();
        }

        this.consumers.get(consumer_id).close();
        this.consumers.delete(consumer_id);
        this.consumersProducer.forEach((cId, pId) => {
            if (cId === consumer_id) this.consumersProducer.delete(pId);
        });
        this.resumedConsumers.delete(consumer_id);
        // Microphone capture may be released/recreated on each iOS mute.
        if (consumer.appData?.mediaType !== mediaType.audio) this.sound('left');
    }

    // ####################################################
    // HANDLE VIDEO OFF
    // ####################################################

    setVideoOff(peer_info, remotePeer = false) {
        //console.log('setVideoOff', peer_info);
        let d, vb, i, h, au, sf, sm, sv, ban, ko, hg, p, pm, pb, pv, pn, st, ri, role;
        let eDiv, eBtn, eVc;

        const { peer_id, peer_name, peer_avatar, peer_audio, peer_presenter } = peer_info;

        this.removeVideoOff(peer_id);

        d = document.createElement('div');
        d.className = 'Camera';
        d.id = peer_id + '__videoOff';
        d.dataset.peerId = peer_id;
        d.dataset.cameraOff = 'true';

        vb = document.createElement('div');
        vb.id = peer_id + '__vb';
        vb.className = 'videoMenuBar hidden';

        eDiv = document.createElement('div');
        eDiv.className = 'navbar-dropdown';
        eBtn = this.createButton(peer_id + '_video_off_expandBtn', html.expand);
        eVc = document.createElement('div');
        eVc.className = 'navbar-dropdown-content';
        eVc.id = peer_id + '_video_off_videoExpandContent';

        au = this.createButton(peer_id + '__audio', peer_audio ? html.audioOn : html.audioOff);
        pn = this.createButton(peer_id + '__img__pin', html.pin);

        pv = document.createElement('input');
        pv.id = peer_id + '___pVolume';
        pv.type = 'range';
        pv.min = 0;
        pv.max = 100;
        pv.value = 100;

        if (remotePeer) {
            sf = this.createButton('remotePeer___' + peer_id + '___sendFile', html.sendFile);
            sm = this.createButton('remotePeer___' + peer_id + '___sendMsg', html.sendMsg);
            sv = this.createButton('remotePeer___' + peer_id + '___sendVideo', html.sendVideo);

            ban = this.createButton('remotePeer___' + peer_id + '___ban', html.ban);
            ko = this.createButton('remotePeer___' + peer_id + '___kickOut', html.kickOut);
            hg = this.createButton('remotePeer___' + peer_id + '___hideFromGrid', html.hideFromGrid);
            role = this.createButton(
                'remotePeer___' + peer_id + '___role',
                peer_presenter ? html.presenterRoleRemove : html.presenterRole
            );
            if (peer_presenter) role.classList.add('presenter-role-active');
        } else {
            st = this.createElement(
                peer_id + '__sessionTime',
                'span',
                'current-session-time notranslate navbar-session-time'
            );
        }

        i = document.createElement('img');
        i.className = 'videoAvatarImage';
        i.id = peer_id + '__img';

        p = document.createElement('p');
        p.id = peer_id + '__name';
        p.className = html.userName;
        this.setPeerNameWithPresenter(p, peer_presenter, peer_name);
        if (!remotePeer) p.appendChild(this.createSelfNameLabel());

        if (!remotePeer) {
            ri = this.createElement(peer_id + '__recIndicator', 'span', 'rec-indicator');
            ri.innerHTML = '🔴 ';
            p.appendChild(ri);
            if (this._isRecording) ri.classList.add('active');
        }

        h = document.createElement('i');
        h.id = peer_id + '__hand';
        h.className = html.userHand;
        h.style.display = peer_info.peer_hand ? 'inline-flex' : 'none';

        pm = document.createElement('div');
        pb = document.createElement('div');
        pm.setAttribute('id', peer_id + '__pitchMeter');
        pb.setAttribute('id', peer_id + '__pitchBar');
        pm.className = 'speechbar';
        pb.className = 'bar';
        pb.style.height = '1%';
        pm.appendChild(pb);

        BUTTONS.videoOff.pinVideoButton &&
            !this.isMobileDevice &&
            eVc.appendChild(this.createResponsiveDropdownItem(pn, 'Pin', 'compact'));
        BUTTONS.videoOff.audioVolumeInput &&
            eVc.appendChild(this.createResponsiveDropdownRangeItem(pv, 'Volume', 'fa-volume-high'));
        if (remotePeer) {
            BUTTONS.videoOff.presenterRoleButton &&
                eVc.appendChild(
                    this.createDropdownItem(role, peer_presenter ? 'Remove presenter role' : 'Set as presenter', eVc)
                );
            BUTTONS.videoOff.hideFromGridButton && eVc.appendChild(this.createDropdownItem(hg, 'Hide from grid', eVc));
            BUTTONS.videoOff.sendMessageButton && eVc.appendChild(this.createDropdownItem(sm, 'Private Message', eVc));

            BUTTONS.settings.fileSharing && BUTTONS.videoOff.sendFileButton && eVc.appendChild(this.createDropdownItem(sf, 'Send File', eVc));
            BUTTONS.videoOff.sendVideoButton && eVc.appendChild(this.createDropdownItem(sv, 'Send Video/Audio', eVc));
            BUTTONS.videoOff.banButton && eVc.appendChild(this.createDropdownItem(ban, 'Ban', eVc, 'red'));
            BUTTONS.videoOff.ejectButton && eVc.appendChild(this.createDropdownItem(ko, 'Kick Out', eVc, 'red'));
        }

        eDiv.appendChild(eBtn);
        document.body.appendChild(eVc);
        eBtn._dropdownContent = eVc;
        this.handleDropdownEvents(eDiv, eBtn, eVc);

        vb.appendChild(eDiv);
        BUTTONS.videoOff.audioVolumeInput && vb.appendChild(pv);
        BUTTONS.videoOff.muteAudioButton && vb.appendChild(au);
        if (BUTTONS.videoOff.pinVideoButton) this.appendPinButton(vb, pn);
        if (!remotePeer) vb.appendChild(st);

        d.appendChild(this.createCameraOffIdentity(peer_name, i));
        d.appendChild(p);
        d.appendChild(h);
        d.appendChild(pm);

        d.appendChild(vb);
        vb.addEventListener('click', (e) => e.stopPropagation());

        this.videoMediaContainer.appendChild(d);
        if (typeof applyParticipantGridVisibility === 'function') applyParticipantGridVisibility();
        BUTTONS.videoOff.muteAudioButton && this.handleAU(au.id, peer_id);

        if (remotePeer) {
            this.handleCV(pv.id);
            this.handleSM(sm.id, peer_name, peer_id);
            this.handleSF(sf.id, peer_name, peer_id);
            this.handleSV(sv.id, peer_name, peer_id);


            this.handleBAN(ban.id, peer_id);
            this.handleKO(ko.id, peer_id);
            this.handleHFG(hg.id, peer_id);
            this.handleRole(role.id, peer_id, peer_presenter);
        } else {
            this.handlePV(this.audioConsumers.get(pv.id), pv.id);
        }

        this.handleVB(d.id, vb.id);
        this.handleDD(d.id, peer_id, !remotePeer);
        this.handlePN(i.id, pn.id, d.id);
        this.popupPeerInfo(p.id, peer_info);
        this.checkPeerInfoStatus(peer_info);
        this.setVideoAvatarImgName(i.id, peer_name, peer_avatar);

        if (isParticipantsListOpen) getRoomParticipants();

        if (!this.isMobileDevice && remotePeer) {
            this.setTippy(sm.id, 'Send message', 'bottom');
            this.setTippy(sf.id, 'Send file', 'bottom');
            this.setTippy(sv.id, 'Send video', 'bottom');
            this.setTippy(au.id, 'Mute', 'bottom');
            this.setTippy(pv.id, '🔊 Volume', 'bottom');
            this.refreshPinLabels();
            this.setTippy(ban.id, 'Ban', 'bottom');
            this.setTippy(ko.id, 'Eject', 'bottom');
            this.setTippy(hg.id, 'Hide from grid', 'bottom');
            this.setTippy(role.id, peer_presenter ? 'Remove presenter role' : 'Set as presenter', 'bottom');
        }

        remotePeer ? this.setPeerAudio(peer_id, peer_audio) : this.setIsAudio(peer_id, peer_audio);

        handleAspectRatio();

        console.log('[setVideoOff] Video-element-count', this.videoMediaContainer.childElementCount);

        wbUpdate();

        this.editorUpdate();

        this.handleHideMe();
    }

    removeVideoOff(peer_id) {
        const pvOff = this.getId(peer_id + '__videoOff');
        const vb = this.getId(peer_id + '__vb');

        if (pvOff?.hasAttribute('focus-mode')) this.toggleFocusMode(pvOff.id);
        if (this.isVideoPinned && this.pinnedVideoPlayerId === peer_id + '__img') {
            // Programmatic unpin (e.g. the camera turned back on): don't persist 'grid', re-pin for the saved view
            this.isApplyingParticipantViewMode = true;
            try {
                this.getId(peer_id + '__img__pin')?.click();
            } finally {
                this.isApplyingParticipantViewMode = false;
            }
            this.scheduleParticipantViewRestore();
        }

        if (vb) {
            vb.querySelectorAll('[id$="_expandBtn"], [id$="__dropdownBtn"]').forEach((btn) => {
                btn._dropdownContent?.remove();
            });
            vb.parentNode.removeChild(vb);
        }

        if (pvOff) {
            pvOff.parentNode.removeChild(pvOff);
            handleAspectRatio();
            console.log('[removeVideoOff] Video-element-count', this.videoMediaContainer.childElementCount);
            if (peer_id != this.peer_id) this.sound('left');
        }
    }

    // ####################################################
    // SHARE SCREEN ON JOIN
    // ####################################################

    shareScreen() {
        if (!this.isMobileDevice && (navigator.getDisplayMedia || navigator.mediaDevices.getDisplayMedia)) {
            this.sound('open');
            // startScreenButton.click(); // Chrome - Opera - Edge - Brave
            // handle error: getDisplayMedia requires transient activation from a user gesture on Safari - FireFox
            Swal.fire({
                background: swalBackground,
                position: 'center',
                icon: 'question',
                text: 'Do you want to share your screen?',
                showCancelButton: true,
                confirmButtonText: 'Share screen',
                cancelButtonText: 'Cancel',
                showClass: { popup: 'animate__animated animate__fadeInDown' },
                hideClass: { popup: 'animate__animated animate__fadeOutUp' },
            }).then((result) => {
                if (result.isConfirmed) {
                    startScreenButton.click();
                    console.log('11 ----> Screen is on');
                } else {
                    console.log('11 ----> Screen is on');
                }
            });
        } else {
            console.log('11 ----> Screen is off');
        }
    }

    // ####################################################
    // EXIT ROOM
    // ####################################################

    exit(offline = false) {
        this.disposeChatDrafts();
        this.disposeSpeech();
        this.clearSpeakingTiles();
		this.isMySettingsOpen = false;
		this.syncSettingsVideoPreview();
        this.saveRecording('Client exiting the room');
        this.cameraRequest++;
        this.microphoneRequest++;
        this.disableRNNoiseSuppression();

        if (this.rtmpFilestreamer) this.stopRTMP();
        if (this.rtmpUrlstreamer) this.stopRTMPfromURL();

        const clean = () => {
            this._isConnected = false;
            clearTimeout(this.reconnectReloadTimer);
            this.teardownAudioUnlock();
            this.stopConsumerReconcile();
            this.stopNetworkMonitor(true);
            if (this.consumerTransport) this.consumerTransport.close();
            if (this.producerTransport) this.producerTransport.close();
            if (this.socket) {
                this.socket.off('disconnect');
                this.socket.off('serverShutdown');
                this.socket.off('transportClosed');
                this.socket.off('newProducers');
                this.socket.off('consumerClosed');
                this.socket.off('connect');
                this.socket.off('connect_error');
                this.socket.off('setVideoOff');
                this.socket.off('removeMe');
                this.socket.off('refreshParticipantsCount');
                this.socket.off('message');
                this.socket.off('chatTyping');
                this.socket.off('roomAction');
                this.socket.off('roomPassword');
                this.socket.off('roomLobby');
                this.socket.off('cmd');
                this.socket.off('peerAction');
                this.socket.off('updatePeerInfo');
                this.socket.off('setPresenterRole');
                this.socket.off('fileInfo');
                this.socket.off('file');
                this.socket.off('shareVideoAction');
                this.socket.off('fileAbort');
                this.socket.off('receiveFileAbort');
                this.socket.off('wbCanvasToJson');
                this.socket.off('whiteboardAction');
                this.socket.off('videoDrawing');
                this.socket.off('audioVolume');
                this.socket.off('dominantSpeaker');
                this.socket.off('updateRoomModerator');
                this.socket.off('updateRoomModeratorALL');
                this.socket.off('recordingAction');
                this.socket.off('endRTMP');
                this.socket.off('errorRTMP');
                this.socket.off('endRTMPfromURL');
                this.socket.off('errorRTMPfromURL');
                this.socket.off('updatePolls');
                this.socket.off('editorChange');
                this.socket.off('editorActions');
                this.socket.off('editorUpdate');
                this.socket.off('editorSnapshotRequest');
                this.socket.off('breakoutRoom');
                this.socket.io.off('reconnect_attempt');
                this.socket.io.off('reconnect');
                this.socket.io.off('reconnect_failed');
            }
        };

        if (!offline) {
            this.socket
                .request('exitRoom')
                .then((e) => console.log('Exit Room', e))
                .catch((e) => console.warn('Exit Room ', e))
                .finally(() => {
                    clean();
                    this.event(_EVENTS.exitRoom);
                });
        } else {
            clean();
        }
    }

    exitRoom() {
        this.exit();
    }

    ejectAllOnLeave() {
        // Kaigi participants can leave only their own connection.
    }

    // ####################################################
    // HELPERS
    // ####################################################

    async attachMediaStream(elem, stream, type, who) {
        let track;
        const isAudio = type === mediaType.audio || type === mediaType.audioTab;
        switch (type) {
            case mediaType.audio:
            case mediaType.audioTab:
                track = stream.getAudioTracks()[0];
                break;
            case mediaType.video:
            case mediaType.screen:
                track = stream.getVideoTracks()[0];
                break;
            default:
                break;
        }
        const consumerStream = new MediaStream();
        consumerStream.addTrack(track);
        elem.srcObject = consumerStream;
        if (!isAudio) {
            this.hideVideoLoaderOnPlay(elem);
        } else {
            this.syncRecordingAudio();
        }
        console.log(who + ' Success attached media ' + type);
    }

    hasUserActivation() {
        if (navigator.userActivation) return !!navigator.userActivation.isActive;
        if ('hasTransientUserActivation' in document) return !!document.hasTransientUserActivation;
        return false;
    }

    runOnNextUserActivation(callback) {
        let fired = false;

        const fire = (e) => {
            if (fired) return; // Prevent duplicate calls
            fired = true;

            try {
                // Call synchronously to keep the user-activation
                callback(e);
            } catch (err) {
                console.error('runOnNextUserActivation callback error:', err);
            }
        };

        const cleanup = () => {
            window.removeEventListener('pointerdown', fire, true);
            window.removeEventListener('click', fire, true);
            window.removeEventListener('mousedown', fire, true);
            window.removeEventListener('touchstart', fire, true);
            window.removeEventListener('keydown', fire, true);
        };

        // Note: 'once: true' auto-removes listeners, but we return cleanup for manual removal if needed
        const opts = { capture: true, once: true, passive: true };
        window.addEventListener('pointerdown', fire, opts);
        window.addEventListener('click', fire, opts);
        window.addEventListener('mousedown', fire, opts);
        window.addEventListener('touchstart', fire, opts);
        window.addEventListener('keydown', fire, opts);

        // Return cleanup function for manual removal if needed (e.g., component unmount)
        return cleanup;
    }

    // ####################################################
    // REMOTE AUDIO AUTOPLAY UNLOCK
    // ####################################################

    playRemoteAudio(elem) {
        if (!elem || !elem.isConnected) return Promise.resolve(false);
        let playPromise;
        try {
            playPromise = elem.play();
        } catch (err) {
            playPromise = Promise.reject(err);
        }
        return Promise.resolve(playPromise)
            .then(() => {
                if (this.blockedAudioElements.delete(elem)) this.updateAudioUnlockPrompt();
                return true;
            })
            .catch((err) => {
                if (err?.name === 'NotAllowedError') {
                    console.warn('Remote audio playback blocked by the browser autoplay policy');
                    if (elem.isConnected) {
                        this.blockedAudioElements.add(elem);
                        this.updateAudioUnlockPrompt();
                    }
                } else if (err?.name !== 'AbortError') {
                    console.warn('Remote audio play error', err);
                }
                return false;
            });
    }

    unlockBlockedAudio() {
        // play() must be invoked synchronously inside the user gesture handler
        for (const elem of [...this.blockedAudioElements]) {
            if (!elem.isConnected) {
                this.blockedAudioElements.delete(elem);
                continue;
            }
            this.playRemoteAudio(elem);
        }
        if (this._outputAudioContext?.state === 'suspended') {
            this._outputAudioContext.resume().catch((err) => console.warn('Output AudioContext resume', err));
        }
        this.updateAudioUnlockPrompt();
    }

    resumeInterruptedAudio() {
        const audios = this.remoteAudioEl?.querySelectorAll('audio') || [];
        for (const elem of audios) {
            if (elem.paused && elem.srcObject && !this.blockedAudioElements.has(elem)) {
                this.playRemoteAudio(elem);
            }
        }
    }

    setAudioUnlockListeners(enabled) {
        if (this.audioUnlockListening === enabled) return;
        this.audioUnlockListening = enabled;
        const method = enabled ? 'addEventListener' : 'removeEventListener';
        // Events that grant user activation on desktop and touch devices (touchstart/pointerdown don't on iOS)
        for (const type of ['click', 'touchend', 'pointerup', 'keydown']) {
            window[method](type, this.onAudioUnlockGesture, true);
        }
    }

    updateAudioUnlockPrompt() {
        for (const elem of [...this.blockedAudioElements]) {
            if (!elem.isConnected) this.blockedAudioElements.delete(elem);
        }

        const blocked = this.blockedAudioElements.size > 0;
        this.setAudioUnlockListeners(blocked);

        if (!blocked) {
            this.audioUnlockPrompt?.classList.remove('is-visible');
            return;
        }

        if (!this.audioUnlockPrompt) {
            const btn = document.createElement('button');
            btn.id = 'audioUnlockPrompt';
            btn.type = 'button';
            btn.className = 'audio-unlock-prompt';
            btn.setAttribute('aria-live', 'polite');
            const icon = document.createElement('i');
            icon.className = 'fas fa-volume-high';
            icon.setAttribute('aria-hidden', 'true');
            const text = document.createElement('span');
            btn.append(icon, text);
            // The click is also caught by the capture-phase gesture listener; this keeps the button self-contained
            btn.addEventListener('click', () => this.unlockBlockedAudio());
            document.body.appendChild(btn);
            this.audioUnlockPrompt = btn;
        }

        const names = [...new Set([...this.blockedAudioElements].map((elem) => elem._peerName).filter(Boolean))];
        const label =
            names.length === 1
                ? (window.i18n?.t('Enable audio to hear {name}', 'buttons') || 'Enable audio to hear {name}').replace(
                      '{name}',
                      () => names[0]
                  )
                : window.i18n?.t('Enable audio to hear participants', 'buttons') || 'Enable audio to hear participants';

        this.audioUnlockPrompt.lastChild.textContent = label;
        this.audioUnlockPrompt.setAttribute('aria-label', label);
        this.audioUnlockPrompt.classList.add('is-visible');
    }

    teardownAudioUnlock() {
        this.blockedAudioElements.clear();
        this.setAudioUnlockListeners(false);
        document.removeEventListener('visibilitychange', this.onAudioVisibilityChange);
        this.audioUnlockPrompt?.remove();
        this.audioUnlockPrompt = null;
    }

    async changeAudioDestination(audioElement = false, deferUntilUserActivation = true) {
        const sinkId = speakerSelect?.value;
        if (!sinkId) return;

        const outputElements = [];
        const remoteAudioElements = Array.from(this.remoteAudioEl?.querySelectorAll('audio') || []);

        audioElement ? outputElements.push(audioElement) : outputElements.push(...remoteAudioElements);


        const els = [...new Set(outputElements.filter(Boolean))];
        if (!els.length) return;

        // Defer until a user gesture if needed
        if (!this.hasUserActivation()) {
            // Automatic calls (e.g. on new audio consumer) must NOT register a global
            // user-activation listener: applying setSinkId() on an unrelated click resets
            // the audio pipeline and breaks echo cancellation. The selected speaker is
            // re-applied the next time the user explicitly interacts with speakerSelect.
            if (!deferUntilUserActivation) return;

            this.pendingSinkId = sinkId;
            console.warn('Click once to apply the selected speaker');
            this.runOnNextUserActivation(async () => {
                for (const el of els) {
                    await this.attachSinkId(el, this.pendingSinkId);
                }
                // Clear only if all succeeded or if pendingSinkId wasn't changed
                if (this.pendingSinkId === sinkId) {
                    this.pendingSinkId = null;
                }
            });
            return;
        }

        for (const el of els) {
            await this.attachSinkId(el, sinkId);
        }
    }

    async attachSinkId(elem, sinkId) {
        if (typeof elem.setSinkId !== 'function') {
            const error = `Browser doesn't support output device selection.`;
            console.warn(error);
            this.userLog('error', error, 'top-end', 6000);
            return;
        }

        return elem
            .setSinkId(sinkId)
            .then(() => {
                console.log(`Success, audio output device attached: ${sinkId}`);
                // Clear pending sink id after successful attachment
                if (this.pendingSinkId === sinkId) {
                    this.pendingSinkId = null;
                }
            })
            .catch((err) => {
                console.error('Attach SinkId error: ', err);
                const speakerSel = this.getId('speakerSelect');
                if (err?.name === 'SecurityError') {
                    const msg = `Use HTTPS to select audio output device: ${err.message || err}`;
                    console.error('Attach SinkId error: ', msg);
                    this.userLog('error', msg, 'top-end', 6000);
                } else if (err?.name === 'NotAllowedError' || /user gesture/i.test(err?.message || '')) {
                    // Retry on next user gesture
                    this.userLog('info', 'Click once to allow changing the speaker', 'top-end', 4000);
                    this.pendingSinkId = sinkId;
                    this.runOnNextUserActivation(() => {
                        // Check if pendingSinkId is still set before retrying
                        if (this.pendingSinkId === sinkId) {
                            this.attachSinkId(elem, this.pendingSinkId);
                        }
                    });
                } else {
                    this.userLog('warning', 'Attach SinkId error', err, 'top-end', 6000);
                }
                if (speakerSel) speakerSel.selectedIndex = 0;
                refreshLsDevices();
            });
    }

    event(evt) {
        if (this.eventListeners.has(evt)) {
            this.eventListeners.get(evt).forEach((callback) => callback());
        }
    }

    on(evt, callback) {
        this.eventListeners.get(evt).push(callback);
    }

    // ####################################################
    // SET
    // ####################################################

    setTippy(elem, content, placement, allowHTML = false) {
        const element = this.getId(elem);
        if (element?.dataset.pinTarget) content = this.isVideoPinned && this.pinnedVideoPlayerId === element.dataset.pinTarget ? 'Unpin video' : 'Pin video';
        if (element && typeof syncTooltipAriaLabel === 'function') {
            syncTooltipAriaLabel(element, content, allowHTML);
        }
        if (this.isMobileDevice) return;
        if (element) {
            if (element._tippy) {
                element._tippy.destroy();
            }
            try {
                tippy(element, {
                    content: content,
                    placement: placement,
                    allowHTML: allowHTML,
                });
            } catch (err) {
                console.error('setTippy error', err.message);
            }
        } else {
            console.warn('setTippy element not found with content', content);
        }
    }

    setVideoAvatarImgName(elemId, peer_name, peer_avatar = false) {
        const elem = this.getId(elemId);
        if (!elem) {
            console.warn('setVideoAvatarImgName element not found', { elemId, peer_name });
            return;
        }
        if (peer_avatar && this.isValidAvatarURL(peer_avatar)) {
            elem.setAttribute('src', peer_avatar);
        } else if (cfg.useAvatarSvg) {
            elem.setAttribute('src', RoomClient.getAvatarSvg(peer_name, 250, true));
        } else {
            elem.setAttribute('src', image.avatar);
        }
    }

    genGravatar(email, size = false) {
        return this.genAvatarSvg(email, size || 250);
    }

    isValidEmail(email) {
        const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
        return emailRegex.test(email);
    }

    static getAvatarInitials(peerName) {
        const words = String(peerName ?? '').trim().split(/\s+/u).filter(Boolean);
        const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
        const firstLetter = (word) => [...segmenter.segment(word)]
            .find(({ segment }) => /[\p{L}\p{N}]/u.test(segment))?.segment || '';
        const parts = words.map(firstLetter).filter(Boolean);
        const initials = parts.length > 1 ? parts[0] + parts.at(-1) : parts[0] || '';
        // Some uppercase mappings expand one character (e.g. ß) into several.
        return [...segmenter.segment(initials.toUpperCase())].slice(0, 2).map(({ segment }) => segment).join('');
    }

    static getAvatarSvg(peerName, avatarImgSize, person = false) {
        const name = String(peerName ?? '');
        const first = name.codePointAt(0) || 0;
        const second = [...name][1]?.codePointAt(0) || first;
        const red = Math.pow(first, 7) % 200;
        const green = Math.pow(second, 7) % 200;
        const color = `rgb(${red}, ${green}, ${(red + green) % 200})`;
        const initials = RoomClient.getAvatarInitials(name);
        const escaped = initials.replace(/[&<>"']/g, (c) => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
        })[c]);
        const content = person || !initials
            ? '<circle cx="50" cy="35" r="16" fill="white"/><path d="M22 83v-8c0-17 12-26 28-26s28 9 28 26v8z" fill="white"/>'
            : `<text x="50" y="52" text-anchor="middle" dominant-baseline="middle" font-family="sans-serif" font-size="40" fill="white">${escaped}</text>`;
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${avatarImgSize}" height="${avatarImgSize}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="${color}"/>${content}</svg>`;
        return 'data:image/svg+xml,' + encodeURIComponent(svg);
    }

    genAvatarSvg(peerName, avatarImgSize) {
        return RoomClient.getAvatarSvg(peerName, avatarImgSize);
    }

    createCameraOffIdentity(peerName, avatar) {
        const identity = document.createElement('div');
        identity.className = 'camera-off-identity';
        avatar.alt = '';
        const name = document.createElement('button');
        name.type = 'button';
        name.className = 'camera-off-name notranslate';
        name.dir = 'auto';
        name.textContent = peerName;
        name.title = peerName;
        name.addEventListener('click', (event) => {
            event.stopPropagation();
            const fullName = document.createElement('div');
            fullName.id = 'camera-off-full-name';
            fullName.className = 'camera-off-full-name notranslate';
            fullName.dir = 'auto';
            fullName.textContent = peerName;
            Swal.fire({
                html: fullName,
                background: swalBackground,
                showConfirmButton: false,
                showCloseButton: true,
                closeButtonAriaLabel: window.i18n?.t('Close', 'buttons') || 'Close',
                willOpen: (popup) => popup.setAttribute('aria-labelledby', fullName.id),
            });
        });
        const status = document.createElement('span');
        status.className = 'camera-off-status';
        const icon = document.createElement('span');
        icon.className = 'fas fa-video-slash';
        icon.setAttribute('aria-hidden', 'true');
        const label = document.createElement('span');
        label.textContent = 'Camera is off';
        status.append(icon, label);
        identity.append(avatar, name, status);
        return identity;
    }

    setPeerAudio(peer_id, status) {
        if (!status) this.clearSpeakingPeer(peer_id);
        console.log('Set peer audio enabled: ' + status);
        const audioStatus = this.getPeerAudioBtn(peer_id); // producer, consumers
        const audioVolume = this.getPeerAudioVolumeBar(peer_id); // consumers
        if (audioStatus) audioStatus.className = status ? html.audioOn : html.audioOff;
        if (audioVolume) status ? show(audioVolume) : hide(audioVolume);
    }

    setIsAudio(peer_id, status) {
        if (!status) this.clearSpeakingPeer(peer_id);
        if (!isBroadcastingEnabled || (isBroadcastingEnabled && isPresenter)) {
            console.log('Set local audio enabled: ' + status);
            this.peer_info.peer_audio = status;
            const audioStatus = this.getPeerAudioBtn(peer_id); // producer, consumers
            const audioVolume = this.getPeerAudioVolumeBar(peer_id); // consumers
            if (audioStatus) audioStatus.className = status ? html.audioOn : html.audioOff;
            if (audioVolume) status ? show(audioVolume) : hide(audioVolume);
        }
    }

    setIsVideo(status) {
		if (!status) this.localVideoElement = null;
		this.syncSettingsVideoPreview();
        if (!isBroadcastingEnabled || (isBroadcastingEnabled && isPresenter)) {
            this.peer_info.peer_video = status;
            if (!this.peer_info.peer_video) {
                console.log('Set local video enabled: ' + status);
                this.setVideoOff(this.peer_info, false);
                this.sendVideoOff();
            }
        }
    }

    setIsScreen(status) {
        if (!isBroadcastingEnabled || (isBroadcastingEnabled && isPresenter)) {
            this.peer_info.peer_screen = status;
            if (!this.peer_info.peer_screen && !this.peer_info.peer_video) {
                console.log('Set local screen enabled: ' + status);
                this.setVideoOff(this.peer_info, false);
                this.sendVideoOff();
            }
        }
    }

    sendVideoOff() {
        this.socket.emit('setVideoOff', {});
    }

    // ####################################################
    // GET
    // ####################################################

    isConnected() {
        return this._isConnected;
    }

    isRecording() {
        return this._isRecording;
    }

    showRecordingIndicator() {
        this._getRecIndicators().forEach((el) => {
            el.classList.add('active');
            el.classList.remove('paused');
        });
    }

    hideRecordingIndicator() {
        this._getRecIndicators().forEach((el) => {
            el.classList.remove('active', 'paused');
            el.innerHTML = '🔴 ';
        });
    }

    pauseRecordingIndicator() {
        this._getRecIndicators().forEach((el) => el.classList.add('paused'));
    }

    resumeRecordingIndicator() {
        this._getRecIndicators().forEach((el) => el.classList.remove('paused'));
    }

    _getRecIndicators() {
        return document.querySelectorAll(`[id^="${this.peer_id}__recIndicator"]`);
    }

    hasActiveRecorder() {
        return this.mediaRecorder !== null;
    }

    hasPendingRecordingSave() {
        return !!this._recordingSave?.pending;
    }

    isAwaitingRecordingDownload() {
        return !!this._recordingSave?.awaitingDownload;
    }

    static get mediaType() {
        return mediaType;
    }

    static get EVENTS() {
        return _EVENTS;
    }

    getTimeNow() {
        return new Date().toTimeString().split(' ')[0];
    }

    getId(id) {
        return document.getElementById(id);
    }

    getName(name) {
        return document.getElementsByName(name)[0];
    }

    getEcN(cn) {
        return document.getElementsByClassName(cn);
    }

    async getRoomInfo() {
        let room_info = await this.socket.request('getRoomInfo');
        return room_info;
    }

    refreshParticipantsCount() {
        this.socket.emit('refreshParticipantsCount');
    }

    getPeerAudioBtn(peer_id) {
        return this.getId(peer_id + '__audio');
    }

    getPeerAudioVolumeBar(peer_id) {
        return this.getId(peer_id + '___pVolume');
    }

    getPeerHandBtn(peer_id) {
        return this.getId(peer_id + '__hand');
    }

    getMapKeyByValue(map, searchValue) {
        for (let [key, value] of map.entries()) {
            if (value === searchValue) return key;
        }
    }

    getSelectedIndexValue(elem) {
        return elem.options[elem.selectedIndex].value;
    }

    // ####################################################
    // UTILITY
    // ####################################################

    async sound(name, force = false, path = '../sounds/', ext = '.wav') {
        if (!isSoundEnabled && !force) return;
        let sound = path + name + ext;
        let audio = new Audio(sound);
        try {
            audio.volume = 0.5;
            await audio.play();
        } catch (err) {
            return false;
        }
    }

    userLog(icon, message, position = 'top-end', timer = 5000) {
        return showSwalToast({
            background: swalBackground,
            position: position,
            timer: timer,
            timerProgressBar: timer > 1800,
            pauseOnHover: timer > 1800,
            queue: timer > 1800,
            ...(icon === 'html' ? { html: message } : { icon, title: message }),
            showClass: { popup: 'animate__animated animate__fadeInDown' },
            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
        });
    }

    toast(icon, title, text, position = 'top-end', timer = 5000, sound = false) {
        if (sound) this.sound('alert');

        return showSwalToast({
            position: position,
            showCloseButton: true,
            showConfirmButton: false,
            timer: timer,
            timerProgressBar: true,
            background: swalBackground,
            showClass: { popup: 'animate__animated animate__fadeInDown' },
            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
            icon: icon,
            title: title,
            text: text,
        });
    }

    msgPopup(type, message, timer = 3000, position) {
        switch (type) {
            case 'warning':
            case 'error':
            case 'info':
            case 'success':
            case 'toast': {
                if (type === 'warning' || type === 'error') this.sound('alert');
                const icon = type === 'toast' ? 'info' : type;
                const titles = {
                    error: 'Error',
                    info: 'Information',
                    success: 'Success',
                    warning: 'Warning',
                };
                return showSwalToast({
                    background: swalBackground,
                    toast: true,
                    position: position || 'top-end',
                    showCloseButton: true,
                    showConfirmButton: false,
                    timer,
                    timerProgressBar: true,
                    showClass: { popup: 'animate__animated animate__fadeInDown' },
                    hideClass: { popup: 'animate__animated animate__fadeOutUp' },
                    icon,
                    title: titles[icon],
                    text: message,
                });
            }
            case 'html':
                Swal.fire({
                    background: swalBackground,
                    position: position || 'center',
                    icon: type,
                    html: message,
                    showClass: { popup: 'animate__animated animate__fadeInDown' },
                    hideClass: { popup: 'animate__animated animate__fadeOutUp' },
                });
                break;
            // ......
            default:
                alert(message);
        }
    }

    msgHTML(data, icon, imageUrl, title, html, position = 'center') {
        switch (data.type) {
            case 'recording':
                switch (data.action) {
                    case enums.recording.started:
                    case enums.recording.start:
                        html = html + '<br/> Your presence implies you agree to being recorded';
                        toastMessage(6000);
                        break;
                    case enums.recording.stop:
                        toastMessage(3000);
                        break;
                    //...
                    default:
                        break;
                }
                if (!this.speechInMessages) this.speechText(`${data.peer_name} ${data.action}`);
                break;
            //...
            default:
                defaultMessage();
                break;
        }
        // TOAST less invasive
        function toastMessage(duration = 3000) {
            return showSwalToast({
                background: swalBackground,
                position: 'top-end',
                icon: icon,
                showCloseButton: true,
                showConfirmButton: false,
                timerProgressBar: true,
                toast: true,
                timer: duration,
                title: title || (data.action === enums.recording.stop ? 'Recording stopped' : 'Recording started'),
                html: html,
                showClass: { popup: 'animate__animated animate__fadeInDown' },
                hideClass: { popup: 'animate__animated animate__fadeOutUp' },
            });
        }
        // DEFAULT
        function defaultMessage() {
            Swal.fire({
                allowOutsideClick: false,
                allowEscapeKey: false,
                background: swalBackground,
                position: position,
                icon: icon,
                imageUrl: imageUrl,
                title: title,
                html: html,
                showClass: { popup: 'animate__animated animate__fadeInDown' },
                hideClass: { popup: 'animate__animated animate__fadeOutUp' },
            });
        }
        //...
    }

    thereAreParticipants() {
        // console.log('participantsCount ---->', participantsCount);
        return this.consumers.size > 0 || participantsCount > 1;
    }

    // ####################################################
    // MY SETTINGS
    // ####################################################

    toggleMySettings() {
        let mySettings = this.getId('mySettings');
        mySettings.style.top = '50%';
        mySettings.style.left = '50%';
        if (this.isMobileDevice) {
            mySettings.style.width = '100%';
            mySettings.style.height = '100%';
        }
        if (!this.isMySettingsOpen) {
            this.closeMobileSettingsNav();
        }
        mySettings.classList.toggle('show');
        this.isMySettingsOpen = !this.isMySettingsOpen;
        this.videoMediaContainer.style.opacity = this.isMySettingsOpen ? 0.3 : 1;
		this.syncSettingsVideoPreview();

        if (!this.isMySettingsOpen) {
            this.closeMobileSettingsNav();
            this.stopNetworkMonitor(true);
            if (typeof resetSettingsNavSearch === 'function') resetSettingsNavSearch();
            return;
        }

        const tabNetwork = this.getId('tabNetwork');
        if (tabNetwork && tabNetwork.style.display === 'block') {
            this.startNetworkMonitor();
        }
    }

	// Reuse the transmitted camera, including its background; never acquire or stop tracks here.
	syncSettingsVideoPreview() {
		const preview = this.getId('settingsVideoPreview');
		const video = this.getId('settingsVideoPreviewVideo');
		if (!preview || !video) return;
		const source = this.localVideoElement;
		const stream = this.isMySettingsOpen && source?.isConnected ? source.srcObject : null;
		const track = stream?.getVideoTracks?.()[0];
		const visible = Boolean(track && track.readyState !== 'ended' && track.enabled !== false);
		const off = this.getId('settingsVideoPreviewOff');
		preview.hidden = !this.isMySettingsOpen;
		video.hidden = !visible;
		if (off) off.hidden = visible;
		if (!visible) {
			video.pause();
			video.srcObject = null;
			if (off && this.isMySettingsOpen) this.updateSettingsVideoPreviewOff(off);
			return;
		}
		video.classList.toggle('mirror', source.classList.contains('mirror'));
		if (video.srcObject !== stream) video.srcObject = stream;
		video.muted = true;
		video.play().catch(() => {});
	}

	updateSettingsVideoPreviewOff(button) {
		const avatar = this.getId('settingsVideoPreviewAvatar');
		if (avatar && this.peer_name) avatar.src = this.peer_avatar && this.isValidAvatarURL(this.peer_avatar)
			? this.peer_avatar : RoomClient.getAvatarSvg(this.peer_name, 176, true);
		const name = this.getId('settingsVideoPreviewName');
		if (name) {
			name.textContent = this.peer_name || '';
			name.title = this.peer_name || '';
		}
		const start = this.getId('startVideoButton');
		button.disabled = !start || start.disabled || start.classList.contains('hidden') ||
			Boolean(this.producerLabel?.has(mediaType.video));
		button.onclick = () => {
			if (this.isMySettingsOpen && !button.disabled && !start.disabled && !this.producerLabel?.has(mediaType.video)) start.click();
		};
	}

	moveSettingsVideoPreview(tabName) {
		const preview = this.getId('settingsVideoPreview');
		const target = tabName === 'tabVideoDevices'
			? this.getId('cameraSettingsDiv')
			: tabName === 'tabVirtualBackground' ? this.getId('videoVirtualBackground') : null;
		if (!preview || !target || target.previousElementSibling === preview) return;
		target.before(preview);
		this.syncSettingsVideoPreview();
	}

    openTab(evt, tabName) {
        let i, tabcontent, tablinks;
        tabcontent = this.getEcN('tabcontent');
        for (i = 0; i < tabcontent.length; i++) {
            tabcontent[i].style.display = 'none';
        }
        tablinks = this.getEcN('tablinks');
        for (i = 0; i < tablinks.length; i++) {
            tablinks[i].classList.remove('active');
            tablinks[i].setAttribute('aria-selected', 'false');
            tablinks[i].tabIndex = -1;
        }
        this.getId(tabName).style.display = 'block';
        evt.currentTarget.classList.add('active');
        evt.currentTarget.setAttribute('aria-selected', 'true');
        evt.currentTarget.tabIndex = 0;
        this.closeMobileSettingsNav();
		this.moveSettingsVideoPreview(tabName);

        if (tabName === 'tabNetwork') {
            this.startNetworkMonitor();
        } else {
            this.stopNetworkMonitor();
        }
    }

    setMobileSettingsNavState(open) {
        const mySettings = this.getId('mySettings');
        const mySettingsNavToggleBtn = this.getId('mySettingsNavToggleBtn');
        if (!mySettings) return;
        const compactSettingsLayout = window.matchMedia('(max-width: 830px)').matches;
        const shouldOpen = compactSettingsLayout && open;

        mySettings.classList.toggle('settings-nav-open', shouldOpen);

        if (mySettingsNavToggleBtn) {
            mySettingsNavToggleBtn.setAttribute('aria-expanded', String(shouldOpen));
            mySettingsNavToggleBtn.setAttribute(
                'aria-label',
                shouldOpen ? 'Close settings navigation' : 'Open settings navigation'
            );
        }
    }

    toggleMobileSettingsNav() {
        const mySettings = this.getId('mySettings');
        const mySettingsNav = this.getId('mySettingsNav');
        if (!mySettings || !mySettingsNav || !window.matchMedia('(max-width: 830px)').matches) return;
        const isOpen = mySettings.classList.contains('settings-nav-open');
        this.setMobileSettingsNavState(!isOpen);
    }

    closeMobileSettingsNav() {
        this.setMobileSettingsNavState(false);
    }

    startNetworkMonitor() {
        this.networkStats?.start();
    }

    stopNetworkMonitor(resetValues = false) {
        this.networkStats?.stop(resetValues);
    }

    changeBtnsBarPosition(position) {
        const positions = {
            horizontal: {
                // Bottom row
                '--bottom-btns-top': 'auto',
                '--bottom-btns-left': '50%',
                '--bottom-btns-bottom': '0',
                '--bottom-btns-translate-X': '-50%',
                '--bottom-btns-translate-Y': '0%',
                '--bottom-btns-margin-bottom': '16px',
                '--bottom-btns-flex-direction': 'row',
            },
            vertical: {
                // Side column
                '--bottom-btns-top': '50%',
                '--bottom-btns-left': '15px',
                '--bottom-btns-bottom': 'auto',
                '--bottom-btns-translate-X': '0%',
                '--bottom-btns-translate-Y': '-50%',
                '--bottom-btns-margin-bottom': '0',
                '--bottom-btns-flex-direction': 'column',
            },
        };
        const props = positions[position];
        if (props) {
            const root = document.documentElement.style;
            Object.entries(props).forEach(([key, value]) => root.setProperty(key, value));
            bottomButtons.querySelectorAll('.split-btn .dropdown').forEach((dropdown) => {
                dropdown.classList.toggle('dropup', position === 'horizontal');
                dropdown.classList.toggle('dropend', position === 'vertical');
            });
            bottomButtons.dataset.position = position;
            this.btnsBarPosition = position;
            this.updateButtonsBarPinnedOffset();
            if (typeof syncButtonsBarReserve === 'function') syncButtonsBarReserve();
        }
    }

    // Center the horizontal buttons bar over the video area when a side panel is pinned
    updateButtonsBarPinnedOffset() {
        if (this.isMobileDevice || this.btnsBarPosition !== 'horizontal') return;
        const panelWidth = this.getPinnedSidePanelWidth();
        const left = panelWidth ? `${(100 - panelWidth) / 2}%` : '50%';
        document.documentElement.style.setProperty('--bottom-btns-left', left);
    }

    // ####################################################
    // PICTURE IN PICTURE
    // ####################################################

    handlePIP(elemId, pipId) {
        let videoPlayer = this.getId(elemId);
        let btnPIP = this.getId(pipId);
        let pending = false;
        if (videoPlayer && btnPIP) {
            btnPIP.addEventListener('click', async () => {
                if (pending || !videoPlayer.isConnected) return;
                pending = true;
                try {
                    if (document.pictureInPictureElement === videoPlayer) {
                        await document.exitPictureInPicture();
                    } else if (document.pictureInPictureEnabled && videoPlayer.requestPictureInPicture) {
                        await videoPlayer.requestPictureInPicture();
                    }
                } catch (error) {
                    console.error('Failed to change Picture-in-Picture mode:', error);
                    this.userLog('warning', error.message, 'top-end', 6000);
                } finally {
                    pending = false;
                }
            });
        }
        if (videoPlayer) {
            videoPlayer.addEventListener('leavepictureinpicture', (event) => {
                console.log('Exited PiP mode');
                if (videoPlayer.isConnected && videoPlayer.paused) {
                    videoPlayer.play().catch((error) => {
                        console.error('Error playing video after exit PIP mode:', error);
                    });
                }
            });
        }
    }

    // ####################################################
    // HANDLE DOCUMENT PIP
    // ####################################################

    async toggleDocumentPIP() {
        if (documentPictureInPicture.window) {
            documentPictureInPicture.window.close();
            console.log('DOCUMENT PIP close');
            return;
        }
        await this.documentPictureInPictureOpen();
    }

    documentPictureInPictureClose() {
        if (!showDocumentPipBtn) return;
        if (documentPictureInPicture.window) {
            documentPictureInPicture.window.close();
            console.log('DOCUMENT PIP close');
        }
    }

    async documentPictureInPictureOpen() {
        if (!showDocumentPipBtn) return;
        try {
            const pipWindow = await documentPictureInPicture.requestWindow({
                width: 300,
                height: 720,
            });

            function updateCustomProperties() {
                const documentStyle = getComputedStyle(document.documentElement);

                pipWindow.document.documentElement.style = `
                    --body-bg: ${documentStyle.getPropertyValue('--body-bg')};
                `;
            }

            updateCustomProperties();

            const pipStylesheet = document.createElement('link');
            const pipVideoContainer = document.createElement('div');

            pipStylesheet.type = 'text/css';
            pipStylesheet.rel = 'stylesheet';
            pipStylesheet.href = '../css/DocumentPiP.css';

            pipVideoContainer.className = 'pipVideoContainer';

            pipWindow.document.head.append(pipStylesheet);
            pipWindow.document.body.append(pipVideoContainer);

            const videoElementObservers = [];

            function cloneVideoElements() {
                let foundVideo = false;

                for (const observer of videoElementObservers.splice(0)) observer.disconnect();

                pipVideoContainer.innerHTML = '';

                [...document.querySelectorAll('video')].forEach((video) => {
                    console.log('DOCUMENT PIP found video id -----> ' + video.id);

                    // No video stream detected or is video share from URL...
                    if (!video.srcObject || !video.id || video.id === '__videoShare' ||
                        video.id === 'settingsVideoPreviewVideo' || video.hidden ||
                        video.getAttribute('aria-hidden') === 'true') return;

                    const isPIPAllowed = !video.classList.contains('videoCircle'); // Check if not in privacy mode

                    const logMessage = [rc.videoProducerId, rc.screenProducerId].includes(video.id)
                        ? `DOCUMENT PIP PRODUCER: PiP allowed? -----> ${isPIPAllowed}`
                        : `DOCUMENT PIP CONSUMER: PiP allowed? -----> ${isPIPAllowed}`;

                    console.log(logMessage);

                    if (!isPIPAllowed) return;

                    // Video is ON and not in privacy mode continue....

                    foundVideo = true;

                    const pipVideo = document.createElement('video');

                    pipVideo.classList.add('pipVideo');
                    pipVideo.classList.toggle('mirror', video.classList.contains('mirror'));
                    pipVideo.srcObject = video.srcObject;
                    pipVideo.autoplay = true;
                    pipVideo.muted = true;

                    pipVideoContainer.append(pipVideo);

                    const videoElementObserver = new MutationObserver((mutations) => {
                        mutations.forEach((mutation) => {
                            if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                                // Handle class changes in video elements
                                console.log(`Video ${mutation.target.id} class changed:`, mutation.target.className);
                                cloneVideoElements();
                            }
                        });
                    });

                    // Start observing for new videos and class changes
                    videoElementObserver.observe(video, { attributes: true, attributeFilter: ['class'] });
                    videoElementObservers.push(videoElementObserver);
                });

                return foundVideo;
            }

            if (!cloneVideoElements()) {
                rc.documentPictureInPictureClose();
                return userLog('warning', 'No video allowed for Document PIP', 'top-end', 6000);
            }

            const videoObserver = new MutationObserver(() => {
                cloneVideoElements();
            });

            videoObserver.observe(rc.videoMediaContainer, {
                childList: true,
            });

            const documentObserver = new MutationObserver(() => {
                updateCustomProperties();
            });

            documentObserver.observe(document.documentElement, {
                attributeFilter: ['style'],
            });

            pipWindow.addEventListener('unload', () => {
                for (const observer of videoElementObservers.splice(0)) observer.disconnect();
                videoObserver.disconnect();
                documentObserver.disconnect();
            });
        } catch (err) {
            userLog('warning', err.message, 'top-end', 6000);
        }
    }

    // ####################################################
    // FULL SCREEN
    // ####################################################

    isFullScreenSupported() {
        const fsSupported =
            document.fullscreenEnabled ||
            document.webkitFullscreenEnabled ||
            document.mozFullScreenEnabled ||
            document.msFullscreenEnabled;

        fsSupported ? this.handleFullScreenEvents() : (this.getId('fullScreenButton').style.display = 'none');

        return fsSupported;
    }

    handleFullScreenEvents() {
        document.addEventListener('fullscreenchange', (e) => {
            const fullscreenElement = document.fullscreenElement;
            document.querySelectorAll('.navbar-dropdown-content').forEach(menu => {
                menu.classList.remove('show');
                if (menu.parentNode !== document.body) document.body.appendChild(menu);
            });
            if (!fullscreenElement) {
                const fullScreenIcon = this.getId('fullScreenIcon');
                fullScreenIcon.className = html.fullScreenOff;
                this.isDocumentOnFullScreen = false;
            }
        });
    }

    toggleRoomFullScreen() {
        const fullScreenIcon = this.getId('fullScreenIcon');
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
            fullScreenIcon.className = html.fullScreenOn;
            this.isDocumentOnFullScreen = true;
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
                fullScreenIcon.className = html.fullScreenOff;
                this.isDocumentOnFullScreen = false;
            }
        }
    }

    toggleFullScreen(elem = null) {
        if (this.isDocumentOnFullScreen) return;
        const element = elem ? elem : document.documentElement;
        const fullScreen = this.isFullScreen();
        const operation = fullScreen ? this.goOutFullscreen() : this.goInFullscreen(element);
        Promise.resolve(operation).catch(() => this.userLog('warning', 'Full screen mode not supported by this browser on this device', 'top-end'));
        if (elem) this.isVideoOnFullScreen = !fullScreen;
    }

    isFullScreen() {
        const elementFullScreen =
            document.fullscreenElement ||
            document.webkitFullscreenElement ||
            document.mozFullScreenElement ||
            document.msFullscreenElement ||
            null;
        if (elementFullScreen === null) return false;
        return true;
    }

    goInFullscreen(element) {
        if (element.requestFullscreen) return element.requestFullscreen();
        else if (element.mozRequestFullScreen) return element.mozRequestFullScreen();
        else if (element.webkitRequestFullscreen) return element.webkitRequestFullscreen();
        else if (element.msRequestFullscreen) return element.msRequestFullscreen();
        else this.userLog('warning', 'Full screen mode not supported by this browser on this device', 'top-end');
    }

    goOutFullscreen() {
        if (document.exitFullscreen) return document.exitFullscreen();
        else if (document.mozCancelFullScreen) return document.mozCancelFullScreen();
        else if (document.webkitExitFullscreen) return document.webkitExitFullscreen();
        else if (document.msExitFullscreen) return document.msExitFullscreen();
    }

    handleFS(elemId, fsId) {
        const videoPlayer = this.getId(elemId);
        const btnFs = this.getId(fsId);
        if (!videoPlayer || !btnFs) return;

        this.setTippy(fsId, 'Full screen', 'bottom');

        const videoWrap = this.getId(elemId + '__video');
        const fsTarget = videoWrap || videoPlayer;

        const getFsElement = () =>
            document.fullscreenElement ||
            document.webkitFullscreenElement ||
            document.mozFullScreenElement ||
            document.msFullscreenElement ||
            null;

        const sync = () => {
            const fsEl = getFsElement();
            const isThisVideoFullscreen = fsEl === fsTarget;
            if (isThisVideoFullscreen) {
                this.isVideoOnFullScreen = true;
                videoPlayer.style.pointerEvents = 'none';
                return;
            }

            if (!fsEl) {
                videoPlayer.style.pointerEvents = 'auto';
                this.isVideoOnFullScreen = false;
            }
        };

        if (!videoPlayer.dataset.fsSyncAttached) {
            videoPlayer.dataset.fsSyncAttached = '1';
            document.addEventListener('fullscreenchange', sync);
            document.addEventListener('webkitfullscreenchange', sync);
        }

        btnFs.addEventListener('click', () => {
            if (videoPlayer.classList.contains('videoCircle')) {
                return this.userLog('info', 'Full Screen not allowed if video on privacy mode', 'top-end');
            }
            this.toggleFullScreen(fsTarget);
            setTimeout(sync, 0);
        });
    }

    // ####################################################
    // HANDLE VIDEO | OBJ FIT | CONTROLS | PIN-UNPIN
    // ####################################################

    handleVideoObjectFit(value) {
        document.documentElement.style.setProperty('--videoObjFit', value);
    }

    handleVideoControls(value) {
        isVideoControlsOn = value == 'on' ? true : false;
        let cameras = this.getEcN('Camera');
        for (let i = 0; i < cameras.length; i++) {
            let cameraId = cameras[i].id.replace('__video', '');
            let videoPlayer = this.getId(cameraId);
            videoPlayer.hasAttribute('controls')
                ? videoPlayer.removeAttribute('controls')
                : videoPlayer.setAttribute('controls', isVideoControlsOn);
        }
    }

    refreshPinLabels() {
        for (const button of document.querySelectorAll('[data-pin-target]')) {
            const pinned = this.isVideoPinned && this.pinnedVideoPlayerId === button.dataset.pinTarget;
            const label = pinned ? 'Unpin video' : 'Pin video';
            const text = window.i18n?.t(label, 'buttons') || label;
            button.setAttribute('aria-label', text);
            button.setAttribute('aria-pressed', String(!!pinned));
            if (button._tippy) button._tippy.setContent(text);
            else this.setTippy(button.id, label, 'bottom');
            if (button._tippy) button._tippy.__i18nSrc = label;
            button['__i18nAttr_aria-label'] = label;
            for (const item of document.querySelectorAll('[data-pin-source]')) {
                if (item.dataset.pinSource !== button.id) continue;
                const caption = item.querySelector('span');
                if (caption) {
                    caption.textContent = text;
                    caption.firstChild.__i18nSrc = label;
                }
                const proxy = item.querySelector('button');
                proxy?.setAttribute('aria-label', text);
                proxy?.setAttribute('aria-pressed', String(!!pinned));
                if (proxy) proxy['__i18nAttr_aria-label'] = label;
            }
        }
    }

    handlePN(elemId, pnId, camId, isScreen = false, isAvatar = false) {
        let videoPlayer = this.getId(elemId);
        let btnPn = this.getId(pnId);
        let cam = this.getId(camId);
        if (btnPn && videoPlayer && cam) {
            btnPn.dataset.pinTarget = elemId;
            this.refreshPinLabels();
            btnPn.addEventListener('click', () => {
                this.sound('click');
                if (this.isVideoPinned && this.pinnedVideoPlayerId !== elemId) {
                    this.restorePinnedVideoToGrid?.();
                    this.isVideoPinned = false;
                }
                this.isVideoPinned = !this.isVideoPinned;
                if (this.isVideoPinned) {
                    if (!videoPlayer.classList.contains('videoCircle')) {
                        videoPlayer.style.objectFit = 'contain';
                    }
                    const width = cam.style.width, height = cam.style.height;
                    this.restorePinnedVideoToGrid = () => {
                        if (!cam.isConnected) return;
                        if (!isScreen && !isBroadcastingEnabled) videoPlayer.style.objectFit = 'var(--videoObjFit)';
                        cam.classList.remove('pinned-video-container');
                        cam.classList.add('Camera');
                        cam.style.width = width; cam.style.height = height;
                        this.videoMediaContainer.appendChild(cam);
                        setColor(btnPn, 'white');
                    };
                    cam.classList.remove('Camera');
                    cam.classList.add('pinned-video-container');
                    cam.style.width = '100%';
                    cam.style.height = '100%';
                    this.toggleVideoPin(pinVideoPosition.value);
                    this.videoPinMediaContainer.appendChild(cam);
                    this.videoPinMediaContainer.style.display = 'block';
                    this.pinnedVideoPlayerId = elemId;
                    setColor(btnPn, 'lime');
                } else {
                    this.restorePinnedVideoToGrid?.();
                    this.removeVideoPinMediaContainer();
                    setColor(btnPn, 'white');
                    if (!this.isApplyingParticipantViewMode && typeof setParticipantViewMode === 'function') {
                        clearTimeout(this.participantViewRestoreTimer);
                        this.participantViewRestoreTimer = null;
                        setParticipantViewMode('grid', true, false);
                    }
                }
                this.refreshPinLabels();
                handleAspectRatio();
                if (this.isFollowMeActive && isPresenter && !this.isApplyingDominantSpeaker) {
                    if (this.isVideoPinned) {
                        const peerId = videoPlayer.getAttribute('name');
                        this.emitFollowMe({ action: 'pin', peerId: peerId });
                    } else {
                        this.emitFollowMe({ action: 'unpin' });
                    }
                }
            });

            if (isAvatar && !this.isMobileDevice && this.videoMediaContainer.childElementCount > 1) btnPn.click();
            this.scheduleParticipantViewRestore();
        }
    }

    autoPinLocalScreenShare(screenProducerId = this.screenProducerId) {
        if (this.isMobileDevice || !screenProducerId) return false;
        if (participantsCount <= 1 && !this.producerLabel.has(mediaType.video)) return false;

        const screenElement = this.getId(screenProducerId);
        const pinButton = this.getId(`${screenProducerId}__pin`);
        if (!screenElement || !pinButton) return false;
        if (this.isVideoPinned && this.pinnedVideoPlayerId === screenElement.id) return true;

        if (this.isVideoPinned && this.pinnedVideoPlayerId) {
            const pinnedButton = this.getId(`${this.pinnedVideoPlayerId}__pin`);
            if (!pinnedButton) return false;
            const wasApplying = this.isApplyingParticipantViewMode;
            this.isApplyingParticipantViewMode = true;
            try { pinnedButton.click(); } finally { this.isApplyingParticipantViewMode = wasApplying; }
            if (this.isVideoPinned) return false;
        }

        pinButton.click();
        return this.isVideoPinned && this.pinnedVideoPlayerId === screenElement.id;
    }

    // Mobile has no per-tile pin UI, but the hidden button lets the participant view (speaker top/bottom/1:1) pin tiles
    appendPinButton(vb, pn) {
        if (this.isMobileDevice) pn.classList.add('hidden');
        vb.appendChild(pn);
    }

    scheduleParticipantViewRestore() {
        if (this.isVideoPinned || (typeof isHideALLVideosActive !== 'undefined' && isHideALLVideosActive)) return;
        const mode = localStorageSettings?.participant_view;
        if (!mode?.startsWith('speaker-') && mode !== 'livestream') return;

        clearTimeout(this.participantViewRestoreTimer);
        this.participantViewRestoreTimer = setTimeout(() => {
            this.participantViewRestoreTimer = null;
            if (!this.isVideoPinned && !(typeof isHideALLVideosActive !== 'undefined' && isHideALLVideosActive) &&
                localStorageSettings?.participant_view === mode && typeof setParticipantViewMode === 'function') {
                setParticipantViewMode(mode, false, false);
            }
        }, 250);
    }

    toggleVideoPin(position) {
        if (!this.isVideoPinned) return;
        // Side-by-side layouts are too narrow on phones
        if (this.isMobileDevice && ['speaker-left', 'speaker-right', 'vertical'].includes(position)) {
            position = 'speaker-top';
        }
        this.videoPinPosition = position;
        const pinnedPanelWidth = this.getPinnedSidePanelWidth();
        const contentWidth = 100 - pinnedPanelWidth;
        const speakerWidth = contentWidth * 0.75;
        const thumbnailWidth = contentWidth * 0.25;
        // Fixed-size thumbnail strip: consistent tiles for any participant count on all devices,
        // growing by the buttons bar reserve when the strip touches the bottom of the screen
        const stripSize = 'var(--pinned-strip-size, 20vh)';
        const stripWithBar = `calc(${stripSize} + var(--buttons-bar-reserve, 0px))`;
        this.videoPinMediaContainer.style.top = 0;
        this.videoPinMediaContainer.style.left = 0;
        this.videoPinMediaContainer.style.width = contentWidth + '%';
        this.videoPinMediaContainer.style.height = '100%';
        this.videoMediaContainer.style.display = 'flex';
        this.videoMediaContainer.style.top = 0;
        this.videoMediaContainer.style.left = '';
        this.videoMediaContainer.style.right = '';
        this.videoMediaContainer.style.width = contentWidth + '%';
        this.videoMediaContainer.style.height = '100%';
        this.videoMediaContainer.classList.remove('no-bar-reserve');
        this.videoPinMediaContainer.classList.remove('no-bar-reserve');
        switch (position) {
            case 'speaker-bottom':
            case 'top':
                this.videoPinMediaContainer.style.top = stripSize;
                this.videoPinMediaContainer.style.width = contentWidth + '%';
                this.videoPinMediaContainer.style.height = `calc(100% - ${stripSize})`;
                this.videoMediaContainer.style.height = stripSize;
                this.videoMediaContainer.classList.add('no-bar-reserve');
                break;
            case 'speaker-left':
            case 'vertical':
                this.videoPinMediaContainer.style.width = speakerWidth + '%';
                this.videoMediaContainer.style.width = thumbnailWidth + '%';
                this.videoMediaContainer.style.right = pinnedPanelWidth + '%';
                break;
            case 'speaker-top':
            case 'horizontal':
                this.videoPinMediaContainer.style.height = `calc(100% - ${stripWithBar})`;
                this.videoMediaContainer.style.top = `calc(100% - ${stripWithBar})`;
                this.videoMediaContainer.style.height = stripWithBar;
                this.videoPinMediaContainer.classList.add('no-bar-reserve');
                break;
            case 'speaker-right':
                this.videoPinMediaContainer.style.left = thumbnailWidth + '%';
                this.videoPinMediaContainer.style.width = speakerWidth + '%';
                this.videoMediaContainer.style.width = thumbnailWidth + '%';
                break;
            case 'speaker-1:1':
            case 'livestream':
                this.videoMediaContainer.style.display = 'none';
                break;
            default:
                break;
        }
        if (position !== 'speaker-1:1' && position !== 'livestream') resizeVideoMedia();
    }

    getPinnedSidePanelWidth() {
        if (this.isEditorPinned || this.isBreakoutPinned) return 30;
        if (this.isChatPinned || (this.isPollPinned && !this.isPollMaximized) || this.transcription.isPin()) return 25;
        return 0;
    }

    refreshVideoPinLayout() {
        this.updateButtonsBarPinnedOffset();
        if (this.isVideoPinned) this.toggleVideoPin(pinVideoPosition.value);
    }

    // ####################################################
    // HANDLE VIDEO ZOOM-IN/OUT
    // ####################################################

    handleZV(elemId, divId, peerId) {
        const video = this.getId(elemId), wrap = this.getId(divId);
        if (!video || !wrap) return;
        let zoom = 1, panX = 0, panY = 0, drag = null, dragged = false;
        const allowed = () => !video.classList.contains('videoCircle') && !isVideoPrivacyActive;
        const render = () => {
            const bound = (zoom - 1) / 2;
            panX = Math.max(-bound, Math.min(bound, panX));
            panY = Math.max(-bound, Math.min(bound, panY));
            video.style.transformOrigin = 'center';
            video.style.scale = zoom === 1 ? '' : String(zoom);
            video.style.translate = zoom === 1 ? '' : `${panX * 100}% ${panY * 100}%`;
            video.style.cursor = zoom === 1 ? 'pointer' : 'grab';
        };
        const reset = () => { zoom = 1; panX = panY = 0; drag = null; dragged = false; render(); };
        video.addEventListener('zoomreset', reset);
        video.addEventListener('wheel', event => {
            if (event.deltaY === 0 || Math.abs(event.deltaX) > Math.abs(event.deltaY) || !allowed()) return;
            const width = video.offsetWidth, height = video.offsetHeight;
            if (!width || !height) return;
            event.preventDefault();
            const previous = zoom;
            const factor = this.isZoomCenterMode ? 1.2 : 1.1;
            zoom = Math.max(1, Math.min(15, previous * (event.deltaY < 0 ? factor : 1 / factor)));
            const rect = wrap.getBoundingClientRect();
            const x = this.isZoomCenterMode ? 0 : (event.clientX - rect.left) / width - 0.5;
            const y = this.isZoomCenterMode ? 0 : (event.clientY - rect.top) / height - 0.5;
            const ratio = zoom / previous;
            panX = x * (1 - ratio) + panX * ratio;
            panY = y * (1 - ratio) + panY * ratio;
            render();
        }, { passive: false });
        video.addEventListener('pointerdown', event => {
            dragged = false;
            if (!allowed() || zoom === 1 || video.controls || event.pointerType !== 'mouse' || event.button !== 0) return;
            drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
            try { video.setPointerCapture(event.pointerId); } catch { drag = null; }
        });
        video.addEventListener('pointermove', event => {
            if (!drag || drag.id !== event.pointerId || !allowed() || !video.offsetWidth || !video.offsetHeight) return;
            const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
            if (!dragged && Math.hypot(dx, dy) < 4) return;
            dragged = true;
            panX += dx / video.offsetWidth; panY += dy / video.offsetHeight;
            drag.x = event.clientX; drag.y = event.clientY;
            render(); video.style.cursor = 'grabbing';
        });
        const stopDrag = () => { drag = null; render(); };
        video.addEventListener('lostpointercapture', stopDrag);
        video.addEventListener('pointercancel', stopDrag);
        video.addEventListener('click', event => {
            if (dragged) { event.preventDefault(); event.stopImmediatePropagation(); }
            dragged = false;
        }, true);
        wrap.addEventListener('mouseleave', () => {
            if (!drag && !this.isZoomCenterMode && peerId === this.peer_id) reset();
        });
    }

    // ####################################################
    // DROPDOWN MENU HELPERS
    // ####################################################

    createDropdownItem(btnEl, label, dropdownContent, color) {
        const item = document.createElement('div');
        item.className = 'navbar-dropdown-item';
        item.appendChild(btnEl);
        const span = document.createElement('span');
        const caption = document.createTextNode(window.i18n?.t(label, 'buttons') || label);
        caption.__i18nSrc = label;
        span.appendChild(caption);
        item.appendChild(span);
        if (color) {
            btnEl.style.setProperty('color', color, 'important');
            span.style.setProperty('color', color, 'important');
        }
        let dispatching = false;
        item.addEventListener('click', (e) => {
            if (dispatching) return;
            e.stopPropagation();
            dispatching = true;
            btnEl.click();
            dispatching = false;
            if (dropdownContent) dropdownContent.classList.remove('show');
        });
        return item;
    }

    createResponsiveDropdownItem(sourceButton, label, tier = 'secondary') {
        sourceButton.classList.add(`navbar-${tier}-action`);
        const proxyButton = sourceButton.cloneNode(false);
        proxyButton.removeAttribute('id');
        proxyButton.removeAttribute('style');
        proxyButton.removeAttribute('data-pin-target');
        proxyButton.addEventListener('click', () => sourceButton.click());
        const item = this.createDropdownItem(proxyButton, label);
        if (['Pin Video', 'Pin'].includes(label)) item.dataset.pinSource = sourceButton.id;
        return item;
    }

    createResponsiveDropdownRangeItem(sourceRange, label, iconClass) {
        sourceRange.classList.add('navbar-secondary-action');
        const item = document.createElement('div');
        item.className = 'navbar-dropdown-item navbar-dropdown-control';

        const icon = document.createElement('i');
        icon.className = `fas ${iconClass}`;
        const span = document.createElement('span');
        const caption = document.createTextNode(window.i18n?.t(label, 'buttons') || label);
        caption.__i18nSrc = label;
        span.appendChild(caption);
        const proxyRange = sourceRange.cloneNode(false);
        proxyRange.removeAttribute('id');
        proxyRange.removeAttribute('style');

        proxyRange.addEventListener('input', () => {
            sourceRange.value = proxyRange.value;
            sourceRange.dispatchEvent(new Event('input', { bubbles: true }));
        });
        sourceRange.addEventListener('input', () => {
            proxyRange.value = sourceRange.value;
        });

        item.append(icon, span, proxyRange);
        return item;
    }

    handleDropdownEvents(dropdownDiv, dropdownBtn, dropdownContent) {
        let closeTimer = null;

        const positionDropdown = () => {
            const gap = 2;
            const viewportMargin = 8;
            const buttonRect = dropdownBtn.getBoundingClientRect();
            const menuRect = dropdownContent.getBoundingClientRect();
            const spaceBelow = window.innerHeight - buttonRect.bottom - viewportMargin;
            const top =
                spaceBelow >= menuRect.height
                    ? buttonRect.bottom + gap
                    : Math.max(viewportMargin, buttonRect.top - menuRect.height - gap);
            const left = Math.min(
                Math.max(viewportMargin, buttonRect.right - menuRect.width),
                window.innerWidth - menuRect.width - viewportMargin
            );

            dropdownContent.style.top = top + 'px';
            dropdownContent.style.right = 'auto';
            dropdownContent.style.left = Math.max(viewportMargin, left) + 'px';
        };
        dropdownContent._positionDropdown = positionDropdown;

        const showDropdown = () => {
            if (closeTimer) {
                clearTimeout(closeTimer);
                closeTimer = null;
            }
            document.querySelectorAll('.navbar-dropdown-content.show').forEach((el) => {
                if (el !== dropdownContent) el.classList.remove('show');
            });
            const fs = document.fullscreenElement || document.webkitFullscreenElement;
            const host = fs?.contains(dropdownDiv) ? fs : document.body;
            if (dropdownContent.parentNode !== host) host.appendChild(dropdownContent);
            dropdownContent.classList.add('show');
            positionDropdown();
        };

        const scheduleClose = () => {
            if (closeTimer) clearTimeout(closeTimer);
            closeTimer = setTimeout(() => {
                dropdownContent.classList.remove('show');
                const tile = dropdownDiv.closest('.Camera');
                if (tile && !tile.matches(':hover') && !tile.contains(document.activeElement)) {
                    const bar = dropdownDiv.closest('.videoMenuBar');
                    if (bar) hide(bar);
                }
                closeTimer = null;
            }, 200);
        };

        // Desktop: open on hover
        dropdownDiv.addEventListener('mouseenter', () => showDropdown());
        dropdownBtn.addEventListener('focus', () => showDropdown());
        dropdownBtn.addEventListener('keydown', event => {
            if (event.key === 'Escape') dropdownContent.classList.remove('show');
        });

        // Close with delay when mouse leaves both the button and the dropdown content
        dropdownDiv.addEventListener('mouseleave', (e) => {
            if (!dropdownContent.contains(e.relatedTarget)) {
                scheduleClose();
            }
        });
        dropdownContent.addEventListener('mouseenter', () => {
            if (closeTimer) {
                clearTimeout(closeTimer);
                closeTimer = null;
            }
        });
        dropdownContent.addEventListener('mouseleave', (e) => {
            if (!dropdownDiv.contains(e.relatedTarget)) {
                scheduleClose();
            }
        });

        // Mobile: toggle on tap
        dropdownBtn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (dropdownContent.classList.contains('show')) {
                dropdownContent.classList.remove('show');
            } else {
                showDropdown();
            }
        });
    }

    // ####################################################
    // HANDLE VIDEO AND MENU BAR
    // ####################################################

    handleVB(videoId, videoBarId) {
        const videoPlayer = this.getId(videoId);
        const videoBar = this.getId(videoBarId);

        if (videoPlayer && videoBar) {
            const eventType = this.isDesktopDevice ? 'mouseenter' : 'click';
            videoPlayer.addEventListener(eventType, async () => {
                hideVideoMenuBar(videoBarId);
                setCamerasBorderNone();
                if (this.isDesktopDevice || videoBar.classList.contains('hidden')) {
                    show(videoBar);
                    animateCSS(videoBar, 'fadeInDown');
                    if (participantsCount > 1) {
                        videoPlayer.style.setProperty('border', 'var(--videoBar-active)', 'important');
                    }
                } else {
                    setCamerasBorderNone();
                    hide(videoBar);
                }
            });

            if (this.isDesktopDevice) {
                const tile = videoPlayer.closest('.Camera') || videoPlayer.parentElement;
                tile.addEventListener('mouseleave', event => {
                    if (event.relatedTarget?.closest?.('.navbar-dropdown-content')) return;
                    setCamerasBorderNone();
                    hideVideoMenuBar('ALL');
                });
            }
        }
    }

    // ####################################################
    // REMOVE VIDEO PIN MEDIA CONTAINER
    // ####################################################

    removeVideoPinMediaContainer() {
        this.videoPinMediaContainer.style.display = 'none';
        this.videoMediaContainerUnpin();
        this.pinnedVideoPlayerId = null;
        this.restorePinnedVideoToGrid = null;
        this.isVideoPinned = false;
        this.refreshPinLabels();
        if (this.isChatPinned) {
            this.chatPin();
        }
        if (this.isPollPinned) {
            this.pollPin();
        }
        if (this.isEditorPinned) {
            this.editorPin();
        }
        if (this.isBreakoutPinned) {
            this.breakoutPin();
        }
        if (this.transcription.isPin()) {
            this.transcription.pinned();
        }
    }

    videoMediaContainerPin() {
        this.videoMediaContainer.style.top = 0;
        this.videoMediaContainer.style.width = '75%';
        this.videoMediaContainer.style.height = '100%';
    }

    videoMediaContainerUnpin() {
        this.videoMediaContainer.style.display = 'flex';
        this.videoMediaContainer.style.top = 0;
        this.videoMediaContainer.style.left = '';
        this.videoMediaContainer.style.right = '';
        this.videoMediaContainer.style.width = '100%';
        this.videoMediaContainer.style.height = '100%';
        this.videoMediaContainer.classList.remove('no-bar-reserve');
        this.videoPinMediaContainer.classList.remove('no-bar-reserve');
    }

    adaptVideoObjectFit(index) {
        // 1 (cover) 2 (contain)
        BtnVideoObjectFit.selectedIndex = index;
        BtnVideoObjectFit.onchange();
    }

    // ####################################################
    // TAKE SNAPSHOT
    // ####################################################

    handleTS(elemId, tsId) {
        let videoPlayer = this.getId(elemId);
        let btnTs = this.getId(tsId);
        if (btnTs && videoPlayer) {
            btnTs.addEventListener('click', () => {
                if (videoPlayer.classList.contains('videoCircle')) {
                    return this.userLog('info', 'SnapShoot not allowed if video on privacy mode', 'top-end');
                }
                this.sound('snapshot');
                let context, canvas, width, height, dataURL;
                width = videoPlayer.videoWidth;
                height = videoPlayer.videoHeight;
                canvas = canvas || document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                context = canvas.getContext('2d');
                context.drawImage(videoPlayer, 0, 0, width, height);
                dataURL = canvas.toDataURL('image/png');
                // console.log(dataURL);
                saveDataToFile(dataURL, getDataTimeString() + '-SNAPSHOT.png');
            });
        }
    }

    // ####################################################
    // HANDLE VIDEO DRAWING OVERLAY
    // ####################################################

    handleVideoDrawing(data) {
        if (typeof VideoDrawingOverlay === 'undefined') return;
        if (
            !data ||
            !data.producerId ||
            (!['text', 'annotation', 'laser', 'permissions'].includes(data.type) && !data.paths)
        )
            return;
        // Translate the canonical producerId to our local camera div ID.
        // If we are the producer, the div is {producerId}__video.
        // If we are a consumer of that producer, the div is {consumerId}__video.
        let cameraId = data.producerId + '__video';
        if (!document.getElementById(cameraId)) {
            const consumerId = this.getConsumerIdByProducerId(data.producerId);
            if (consumerId) {
                cameraId = consumerId + '__video';
            }
        }
        VideoDrawingOverlay.receiveRemoteDrawing({
            type: data.type || 'pen',
            cameraId,
            producerId: data.producerId,
            paths: data.paths,
            drawerId: data.drawerId,
            peerName: data.peer_name,
            peer_name: data.peer_name,
            action: data.action,
            annotationId: data.annotationId,
            text: data.text,
            x: data.x,
            y: data.y,
            tool: data.tool,
            color: data.color,
            width: data.width,
            points: data.points,
            clearAll: data.clearAll,
            end: data.end,
            allowed: data.allowed,
        });
    }

    handleDW(dwBtnId, camDivId) {
        const btnDw = this.getId(dwBtnId);
        const camDiv = this.getId(camDivId);
        if (!btnDw || !camDiv) return;
        VideoDrawingOverlay.canDraw = () => !this._moderator.screen_annotations_cant_draw || isPresenter;
        // Wire up the global emit callback (once) so VideoDrawingOverlay
        // can send batched strokes through the signaling server.
        // Translates the local cameraId to a canonical producerId so remote
        // peers can resolve it to their own consumer div.
        if (typeof VideoDrawingOverlay !== 'undefined' && !VideoDrawingOverlay.onEmitDrawing) {
            VideoDrawingOverlay.getLocalDrawerId = () => this.socket.id;
            VideoDrawingOverlay.resolveDrawerName = (drawerId) =>
                drawerId === this.socket.id ? this.peer_name : this.peers.get(drawerId)?.peer_name || 'Participant';
            VideoDrawingOverlay.getProducerOwnerId = (producerId) =>
                this.producerLabel.get(mediaType.screen) === producerId ? this.socket.id : null;
            VideoDrawingOverlay.onEmitDrawing = (data) => {
                // Persistent annotations must reach the server even while alone so late joiners can replay them.
                if (!['text', 'annotation', 'permissions'].includes(data.type) && !this.thereAreParticipants()) return;

                // cameraId format: "{id}__video" — extract the base ID
                const baseId = data.cameraId?.replace('__video', '');

                // Determine the canonical producer ID:
                // - If baseId is a producer we own, it's already the producer ID.
                // - If baseId is a consumer ID, look up the producer ID.
                let producerId = data.producerId || baseId;
                const mappedProducerId = baseId && this.getProducerIdByConsumerId(baseId);
                if (mappedProducerId) {
                    producerId = mappedProducerId;
                }

                this.socket.emit('videoDrawing', {
                    ...data,
                    producerId,
                    paths: data.paths,
                });
            };
        }

        const baseId = camDiv.id.replace('__video', '');
        const producerId = this.getProducerIdByConsumerId(baseId) || baseId;
        const overlay = VideoDrawingOverlay.getOrCreate(camDiv, producerId);
        overlay.bindControls(btnDw);
    }

    // ####################################################
    // HANDLE VIDEO MIRROR
    // ####################################################

    handleMV(elemId, tsId) {
        let videoPlayer = this.getId(elemId);
        let btnMv = this.getId(tsId);
        if (btnMv && videoPlayer) {
            btnMv.addEventListener('click', () => {
                videoPlayer.classList.toggle('mirror');
                // Update only current session local webcam mirror preference.
                const isLocalWebcam = videoPlayer.getAttribute('name') === this.peer_id;
                if (isLocalWebcam) {
                    sessionVideoMirror = videoPlayer.classList.contains('mirror');
                }
            });
        }
    }

    // ####################################################
    // VIDEO CIRCLE - PRIVACY MODE
    // ####################################################

    handleVP(elemId, vpId) {
        const startVideoInPrivacyMode =
            this._moderator.video_start_privacy || localStorageSettings.moderator_video_start_privacy;
        let videoPlayer = this.getId(elemId);
        let btnVp = this.getId(vpId);
        if (btnVp && videoPlayer) {
            btnVp.addEventListener('click', () => {
                this.sound('click');
                this.toggleVideoPrivacyMode();
            });

            if (startVideoInPrivacyMode) {
                btnVp.click();
            }
        }
    }

    toggleVideoPrivacyMode() {
        isVideoPrivacyActive = !isVideoPrivacyActive;
        this.setVideoPrivacyStatus(this.peer_id, isVideoPrivacyActive);
        this.emitCmd({
            type: 'privacy',
            peer_id: this.peer_id,
            active: isVideoPrivacyActive,
            broadcast: true,
        });
    }

    setVideoPrivacyStatus(elemName, privacy) {
        let videoPlayer = this.getName(elemName);
        if (!videoPlayer) return;
        if (privacy) {
            videoPlayer.classList.remove('videoDefault');
            videoPlayer.classList.add('videoCircle');
            videoPlayer.dispatchEvent(new Event('zoomreset'));
            videoPlayer.style.objectFit = 'cover';
        } else {
            videoPlayer.classList.remove('videoCircle');
            videoPlayer.classList.add('videoDefault');
            videoPlayer.style.objectFit = 'var(--videoObjFit)';
        }
    }

    // ####################################################
    // DRAGGABLE
    // ####################################################

    makeDraggable(elmnt, dragObj) {
        let pos1 = 0,
            pos2 = 0,
            pos3 = 0,
            pos4 = 0;
        if (dragObj) {
            dragObj.onmousedown = dragMouseDown;
        } else {
            elmnt.onmousedown = dragMouseDown;
        }
        function dragMouseDown(e) {
            e = e || window.event;
            e.preventDefault();
            pos3 = e.clientX;
            pos4 = e.clientY;
            document.onmouseup = closeDragElement;
            document.onmousemove = elementDrag;
        }
        function elementDrag(e) {
            e = e || window.event;
            e.preventDefault();
            pos1 = pos3 - e.clientX;
            pos2 = pos4 - e.clientY;
            pos3 = e.clientX;
            pos4 = e.clientY;
            // set the element's new position with top boundary check (min 0px):
            let newTop = elmnt.offsetTop - pos2;
            if (newTop < 0) newTop = 0;
            elmnt.style.top = newTop + 'px';
            elmnt.style.left = elmnt.offsetLeft - pos1 + 'px';
        }
        function closeDragElement() {
            document.onmouseup = null;
            document.onmousemove = null;
        }
    }

    makeUnDraggable(elmnt, dragObj) {
        if (dragObj) {
            dragObj.onmousedown = null;
        } else {
            elmnt.onmousedown = null;
        }
        elmnt.style.top = '';
        elmnt.style.left = '';
    }

    // ####################################################
    // CHAT
    // ####################################################

    handleSM(uid, peer_name, peer_id) {
        let btnSm = this.getId(uid);
        if (btnSm) {
            btnSm.addEventListener('click', () => {
                this.sendMessageTo(peer_id, peer_name);
            });
        }
    }

    isPlistOpen() {
        const plist = this.getId('plist');
        return !plist.classList.contains('hidden');
    }

    async toggleChat(fromParticipants = false, playOpenSound = true) {
        this.autoUnpinnedPanel = null;
        if (!fromParticipants && !BUTTONS.main.chatButton) return;
        const chatRoom = this.getId('chatRoom');
        // a pinned chat slides away while the video grid glides back; it is hidden when done
        const slideOut = this.isChatOpen && this.isChatPinned && !this.isMobileDevice && !prefersReducedMotion();
        if (this.cancelChatSlideOut()) {
            chatRoom.classList.add('show'); // re-opened while closing: it is still visible
        } else if (!slideOut) {
            chatRoom.classList.toggle('show');
        }
        if (!this.isChatOpen) {
            await getRoomParticipants();
            hide(chatMinButton);

            if (!this.isMobileDevice) {
                BUTTONS.chat.chatMaxButton && show(chatMaxButton);
            }
            this.chatCenter();
            if (playOpenSound) this.sound('open');
            this.showPeerAboutAndMessages(this.chatPeerId, this.chatPeerName, this.chatPeerAvatar);
        }
        isParticipantsListOpen = !isParticipantsListOpen;
        this.isChatOpen = !this.isChatOpen;

        if (!this.isChatOpen) {
            this.isParticipantsOpen = false;
            this.isChatOpenedByParticipantsBtn = false;
            // Reset participants-list layout so the chat opens full size next time (mobile)
            if (this.isMobileDevice) {
                const chat = this.getId('chat');
                const plist = this.getId('plist');
                chat.style.marginLeft = 0;
                chat.style.borderLeft = 'none';
                plist.classList.add('hidden');
                this.updateChatFooterVisibility();
            }
        }
        this.syncChatToolbarButtons();
        this.updateUnreadCountBadge(this.chatPeerId || 'all');

        if (this.isChatPinned) this.chatUnpin(slideOut);

        if (!this.isMobileDevice && this.isChatOpen && this.canChatBePinned() && isChatPinEnabled) {
            this.toggleChatPin();
        }

        resizeChatRoom();
    }

    updateChatFooterVisibility() {
        const chatFooter = document.querySelector('.chat-message');
        const peopleList = document.querySelector('#plist') || document.querySelector('.people-list');
        if (!chatFooter || !peopleList) return;
        const isFullWidth = window.innerWidth <= 600 && peopleList.offsetWidth >= window.innerWidth * 0.98;
        elemDisplay(chatFooter, !isFullWidth);
    }

    toggleShowParticipants(fromUser = false) {
        const plist = this.getId('plist');
        const chat = this.getId('chat');
        plist.classList.toggle('hidden');
        const isParticipantsListHidden = !this.isPlistOpen();
        this.syncParticipantsListButton();

        // Chat was opened only to show participants: close everything instead of leaving the chat visible.
        if (fromUser && isParticipantsListHidden && this.isChatOpenedByParticipantsBtn) {
            this.isChatOpenedByParticipantsBtn = false;
            if (this.isChatOpen) this.toggleChat(true);
            return;
        }

        if (!BUTTONS.main.chatButton) {
            elemDisplay(chat.id, false);
            if (isParticipantsListHidden && fromUser) {
                // User clicked X button: close the entire chat panel
                if (this.isChatOpen) this.toggleChat(true);
            } else if (!isParticipantsListHidden) {
                // Opening participants: show plist full-width
                plist.style.width = '100%';
                plist.style.position = this.isMobileDevice ? 'fixed' : 'absolute';
            }
            this.updateChatFooterVisibility();
            return;
        }

        chat.style.marginLeft = isParticipantsListHidden ? 0 : '300px';
        chat.style.borderLeft = isParticipantsListHidden ? 'none' : '1px solid rgba(255, 255, 255, 0.08)';
        if (this.isChatPinned) elemDisplay(chat.id, isParticipantsListHidden, 'flex');
        if (!this.isChatPinned) elemDisplay(chat.id, true, 'flex');
        this.toggleChatHistorySize(isParticipantsListHidden && (this.isChatPinned || this.isChatMaximized));
        plist.style.width = this.isChatPinned || this.isMobileDevice ? '100%' : '300px';
        plist.style.position = this.isMobileDevice ? 'fixed' : 'absolute';
        this.updateChatFooterVisibility();
    }

    async toggleParticipants() {
        this.isParticipantsOpen = !this.isParticipantsOpen;
        this.syncChatToolbarButtons();
        if (!this.isParticipantsOpen && this.isChatOpen) {
            this.isChatOpenedByParticipantsBtn = false;
            this.toggleChat(true);
            return;
        }
        if (!this.isChatOpen) {
            // Chat is being opened solely to display the participants list
            this.isChatOpenedByParticipantsBtn = true;
            await this.toggleChat(true);
            if (!BUTTONS.main.chatButton) {
                elemDisplay('chat', false);
            }
        }
        if ((isDesktopDevice && this.isChatPinned) || !isDesktopDevice) {
            this.toggleShowParticipants();
        }
    }

    syncChatToolbarButtons() {
        const participantsActive = !!this.isParticipantsOpen && !!this.isChatOpen;
        const chatActive = !!this.isChatOpen && !participantsActive;

        const chatBtn = document.getElementById('chatButton');
        if (chatBtn) {
            chatBtn.classList.toggle('is-active', chatActive);
            chatBtn.setAttribute('aria-pressed', chatActive ? 'true' : 'false');
        }
        const pBtn = document.getElementById('participantsButton');
        if (pBtn) {
            pBtn.classList.toggle('is-active', participantsActive);
            pBtn.setAttribute('aria-pressed', participantsActive ? 'true' : 'false');
        }
        this.syncParticipantsListButton();
    }

    syncParticipantsListButton() {
        const btn = document.getElementById('chatShowParticipantsListBtn');
        if (btn) btn.setAttribute('aria-pressed', this.isPlistOpen() ? 'true' : 'false');
    }

    toggleChatHistorySize(max = true) {
        const chatHistory = this.getId('chatHistory');
        chatHistory.style.minHeight = max ? 'calc(100vh - 270px)' : '430px';
        chatHistory.style.maxHeight = 'none';
    }

    toggleChatPin() {
        this.autoUnpinnedPanel = null;
        if (transcription.isPin()) {
            return userLog('info', 'Please unpin the transcription that appears to be currently pinned', 'top-end');
        }
        if (this.isPollPinned) {
            return userLog('info', 'Please unpin the poll that appears to be currently pinned', 'top-end');
        }
        if (this.isEditorPinned) {
            return userLog('info', 'Please unpin the editor that appears to be currently pinned', 'top-end');
        }
        if (this.isBreakoutPinned) {
            return userLog('info', 'Please unpin the breakout rooms that appears to be currently pinned', 'top-end');
        }
        this.isChatPinned ? this.chatUnpin() : this.chatPin();
        this.sound('click');
    }

    setChatControlState(button, isActive) {
        button.classList.toggle('is-active', isActive);
        button.setAttribute('aria-pressed', String(isActive));
    }

    chatMaximize() {
        this.isChatMaximized = true;
        hide(chatMaxButton);
        BUTTONS.chat.chatMaxButton && show(chatMinButton);
        this.chatCenter();
        document.documentElement.style.setProperty('--msger-width', '100%');
        document.documentElement.style.setProperty('--msger-height', '100%');
        this.toggleChatHistorySize(true);
        chatRoom.classList.remove('chat-maximize-in');
        void chatRoom.offsetWidth;
        chatRoom.classList.add('chat-maximize-in');
    }

    chatMinimize() {
        this.isChatMaximized = false;
        hide(chatMinButton);
        BUTTONS.chat.chatMaxButton && show(chatMaxButton);
        if (this.isChatPinned) {
            this.chatPin();
            chatRoom.classList.remove('panel-slide-in', 'chat-dock-in');
            void chatRoom.offsetWidth; // force reflow so the animation always restarts
            chatRoom.classList.add('chat-dock-in');
        } else {
            this.chatCenter();
            document.documentElement.style.setProperty('--msger-width', '800px');
            document.documentElement.style.setProperty('--msger-height', '700px');
            this.toggleChatHistorySize(false);
            chatRoom.classList.remove('chat-minimize-in');
            void chatRoom.offsetWidth; // force reflow so the animation always restarts
            chatRoom.classList.add('chat-minimize-in');
        }
    }

    canBePinned() {
        return window.innerWidth >= 1024;
    }

    canChatBePinned() {
        return window.innerWidth >= 1200;
    }

    fitPinnedPanelsToWindow() {
        if (this.isMobileDevice) return;
        const panels = [
            ['chat', this.isChatOpen, this.isChatPinned, this.canChatBePinned(),
                () => { this.chatUnpin(); this.chatMaximize(); }, () => this.chatPin()],
            ['poll', this.isPollOpen, this.isPollPinned, this.canBePinned(),
                () => { this.pollUnpin(); this.pollMaximize(); }, () => this.pollPin()],
            ['editor', this.isEditorOpen, this.isEditorPinned, this.canBePinned(),
                () => this.editorUnpin(), () => this.editorPin()],
        ];
        for (const [name, open, pinned, canPin, unpin] of panels) {
            if (open && pinned && !canPin) {
                this.autoUnpinnedPanel = name;
                unpin();
                return;
            }
        }
        const panel = panels.find(([name]) => name === this.autoUnpinnedPanel);
        if (!panel) return;
        if (!panel[1]) { this.autoUnpinnedPanel = null; return; }
        if (panel[3] && !this.isChatPinned && !this.isPollPinned && !this.isEditorPinned && !this.isBreakoutPinned) {
            this.autoUnpinnedPanel = null;
            if (panel[0] === 'chat') {
                this.isChatMaximized = false;
                hide(chatMinButton);
                BUTTONS.chat.chatMaxButton && show(chatMaxButton);
            }
            panel[5]();
        }
    }

    chatPin() {
        animateVideoLayout();
        if (!this.isVideoPinned) {
            this.videoMediaContainerPin();
        }
        if (chatRoom.classList.contains('container')) chatRoom.classList.remove('container');
        this.chatPinned();
        this.isChatPinned = true;
        this.refreshVideoPinLayout();
        this.setChatControlState(chatTogglePin, true);
        resizeVideoMedia();
        chatRoom.style.resize = 'none';
        if (!this.isMobileDevice) this.makeUnDraggable(chatRoom, chatHeader);
        if (this.isPlistOpen()) this.toggleShowParticipants();
    }

    chatUnpin(slideOut = false) {
        animateVideoLayout();
        if (!this.isVideoPinned) {
            this.videoMediaContainerUnpin();
        }
        this.isChatPinned = false;
        this.refreshVideoPinLayout();
        this.setChatControlState(chatTogglePin, false);
        resizeVideoMedia();
        if (slideOut) {
            // keep the pinned look while the panel slides away, then finish (and hide it)
            chatRoom.classList.remove('panel-slide-in');
            chatRoom.classList.add('panel-slide-out');
            this.chatSlideOutTimer = setTimeout(() => {
                this.chatSlideOutTimer = null;
                this.finishChatUnpin();
                if (!this.isChatOpen) chatRoom.classList.remove('show');
            }, PANEL_SLIDE_OUT_MS);
            return;
        }
        this.finishChatUnpin();
    }

    /**
     * Cancel a pending chat slide-out (e.g. chat re-opened while it is closing)
     * @returns {boolean} true if a slide-out was pending
     */
    cancelChatSlideOut() {
        if (!this.chatSlideOutTimer) return false;
        clearTimeout(this.chatSlideOutTimer);
        this.chatSlideOutTimer = null;
        this.finishChatUnpin();
        return true;
    }

    /**
     * Restore the floating (unpinned) chat panel
     */
    finishChatUnpin() {
        chatRoom.classList.remove('panel-slide-in', 'panel-slide-out');
        document.documentElement.style.setProperty('--msger-width', '800px');
        document.documentElement.style.setProperty('--msger-height', '700px');
        hide(chatMinButton);
        BUTTONS.chat.chatMaxButton && show(chatMaxButton);
        this.chatCenter();
        if (!this.isMobileDevice) this.makeDraggable(chatRoom, chatHeader);
        if (!this.isPlistOpen()) this.toggleShowParticipants();
        if (!chatRoom.classList.contains('container')) chatRoom.classList.add('container');
        resizeChatRoom();
    }

    chatCenter() {
        chatRoom.classList.remove('panel-slide-in', 'chat-maximize-in', 'chat-minimize-in', 'chat-dock-in');
        chatRoom.style.right = null;
        chatRoom.style.position = 'fixed';
        chatRoom.style.transform = 'translate(-50%, -50%)';
        chatRoom.style.top = '50%';
        chatRoom.style.left = '50%';
    }

    chatPinned() {
        chatRoom.style.position = 'absolute';
        chatRoom.style.top = 0;
        chatRoom.style.right = 0;
        chatRoom.style.left = null;
        chatRoom.style.transform = null;
        document.documentElement.style.setProperty('--msger-width', '25%');
        document.documentElement.style.setProperty('--msger-height', '100%');
        chatRoom.classList.remove('panel-slide-in', 'chat-dock-in');
        void chatRoom.offsetWidth; // force reflow so the animation always restarts
        chatRoom.classList.add('panel-slide-in');
    }

    toggleChatEmoji() {
        this.setChatEmojiOpen(!this.isChatEmojiOpen);
    }

    setChatEmojiOpen(isOpen) {
        this.isChatEmojiOpen = isOpen;
        this.getId('chatEmoji').classList.toggle('show', isOpen);
        const chatEmojiButton = this.getId('chatEmojiButton');
        chatEmojiButton.style.color = isOpen ? '#FFFF00' : '#FFFFFF';
        chatEmojiButton.setAttribute('aria-expanded', String(isOpen));
        if (!isOpen) this.setChatEmojiLocked(false);
    }

    setChatEmojiLocked(locked) {
        this.isChatEmojiLocked = locked;
        this.getId('chatEmojiButton')?.classList.toggle('is-active', locked);
    }

    addEmojiToMsg(data) {
        msgerInput.value += data.native;
        toggleChatEmoji();
    }

    switchChatDraft(peerId) {
        if (this.chatDraftsDisposed || peerId === this.chatDraftPeerId) return;
        ++this.chatDraftGeneration;
        this.chatDrafts.set(this.chatDraftPeerId, { text: chatMessage.value, isPasted: isChatPasteTxt });
        const draft = this.chatDrafts.get(peerId);
        this.chatDrafts.delete(peerId);
        this.chatDraftPeerId = peerId;
        chatMessage.value = draft?.text || '';
        isChatPasteTxt = draft?.isPasted || false;
        chatMessage.setAttribute('rows', '1');
        this.checkLineBreaks();
        updateChatCharCount();
    }

    forgetChatDraft(peerId) {
        this.chatDrafts?.delete(peerId);
        delete this.unreadMessageCounts?.[peerId];
        if (this.chatDraftPeerId === peerId) {
            ++this.chatDraftGeneration;
            this.cleanMessage();
            // Restore the public draft (never the departed peer's text).
            if (this.getId('all')) this.showPeerAboutAndMessages('all', 'all');
            this.chatDrafts?.delete(peerId);
        }
    }

    disposeChatDrafts() {
        this.chatDraftsDisposed = true;
        ++this.chatDraftGeneration;
        this.chatDrafts?.clear();
        if (typeof chatMessage !== 'undefined' && chatMessage) {
            chatMessage.value = '';
            isChatPasteTxt = false;
        }
    }

    cleanMessage() {
        ++this.chatDraftGeneration;
        isChatPasteTxt = false;
        this.stopChatTyping();
        chatMessage.value = '';
        chatMessage.setAttribute('rows', '1');
        const charCount = this.getId('chatCharCount');
        if (charCount) {
            charCount.textContent = '';
            charCount.classList.remove('is-limit');
        }
    }

    pasteMessage() {
        const generation = this.chatDraftGeneration;
        navigator.clipboard
            .readText()
            .then((text) => {
                if (this.chatDraftsDisposed || generation !== this.chatDraftGeneration) return;
                chatMessage.value += text;
                isChatPasteTxt = true;
                this.checkLineBreaks();
            })
            .catch((err) => {
                console.error('Failed to read clipboard contents: ', err);
            });
    }

    sendMessage() {
        if (this.chatDraftsDisposed || this.chatDraftPeerId !== this.chatPeerId) return;
        if (!this.thereAreParticipants() && !isChatGPTOn && !isDeepSeekOn && !(false && false)) {
            this.cleanMessage();
            isChatPasteTxt = false;
            return this.userLog('info', 'No participants in the room', 'top-end');
        }

        // Prevent long messages
        if (this.chatMessageLengthCheck && chatMessage.value.length > this.chatMessageLength) {
            return this.userLog(
                'warning',
                `The message seems too long, with a maximum of ${this.chatMessageLength} characters allowed`,
                'top-end'
            );
        }

        // Spamming detected ban the user from the room
        if (this.chatMessageSpamCount == this.chatMessageSpamCountToBan) {
            return this.roomAction('isBanned', true);
        }

        // Prevent Spam messages
        const currentTime = Date.now();
        if (chatMessage.value && currentTime - this.chatMessageTimeLast <= this.chatMessageTimeBetween) {
            this.cleanMessage();
            chatMessage.readOnly = true;
            chatSendButton.disabled = true;
            setTimeout(function () {
                chatMessage.readOnly = false;
                chatSendButton.disabled = false;
            }, this.chatMessageNotifyDelay);
            this.chatMessageSpamCount++;
            return this.userLog(
                'warning',
                `Kindly refrain from spamming. Please wait ${this.chatMessageNotifyDelay / 1000} seconds before sending another message`,
                'top-end',
                this.chatMessageNotifyDelay
            );
        }
        this.chatMessageTimeLast = currentTime;

        chatMessage.value = filterXSS(chatMessage.value.trim());
        const peer_msg = this.formatMsg(chatMessage.value);
        if (!peer_msg) {
            return this.cleanMessage();
        }
        this.peer_name = filterXSS(this.peer_name);

        const msg_id = `${this.peer_id}_${Date.now()}`;
        const data = {
            room_id: this.room_id,
            peer_name: this.peer_name,
            peer_avatar: this.peer_avatar,
            peer_id: this.peer_id,
            to_peer_id: '',
            to_peer_name: '',
            peer_msg: peer_msg,
            msg_id: msg_id,
        };

        if (isChatGPTOn) {
            if (this._moderator.chat_cant_chatgpt) {
                this.cleanMessage();
                return this.userLog(
                    'warning',
                    'The moderator does not allow you to chat with ChatGPT',
                    'top-end',
                    6000
                );
            }


            data.to_peer_id = 'ChatGPT';
            data.to_peer_name = 'ChatGPT';
            console.log('Send message:', data);
            this.socket.emit('message', data);
            this.setMsgAvatar('left', this.peer_name, this.peer_avatar);
            this.appendMessage(
                'left',
                this.leftMsgAvatar,
                this.peer_name,
                this.peer_id,
                peer_msg,
                data.to_peer_id,
                data.to_peer_name
            );
            this.cleanMessage();

            this.showAITypingIndicator('ChatGPT');

            this.socket
                .request('getChatGPT', {
                    time: getDataTimeString(),
                    room: this.room_id,
                    name: this.peer_name,
                    prompt: peer_msg,
                    context: this.chatGPTContext,
                })
                .then((completion) => {
                    this.hideAITypingIndicator('ChatGPT');
                    if (!completion) return;
                    const { message, context } = completion;
                    this.chatGPTContext = context ? context : [];
                    console.log('Receive message:', message);
                    this.setMsgAvatar('right', 'ChatGPT');
                    this.appendMessage('right', image.chatgpt, 'ChatGPT', this.peer_id, message, 'ChatGPT', 'ChatGPT');
                    this.speechInMessages
                        ? this.speechMessage(true, 'ChatGPT', message)
                        : this.sound('message');
                })
                .catch((err) => {
                    this.hideAITypingIndicator('ChatGPT');
                    console.log('ChatGPT error:', err);
                });
        }

        if (isDeepSeekOn) {
            if (this._moderator.chat_cant_deep_seek) {
                this.cleanMessage();
                return this.userLog(
                    'warning',
                    'The moderator does not allow you to chat with DeepSeek',
                    'top-end',
                    6000
                );
            }
            data.to_peer_id = 'DeepSeek';
            data.to_peer_name = 'DeepSeek';
            console.log('Send message:', data);
            this.socket.emit('message', data);
            this.setMsgAvatar('left', this.peer_name, this.peer_avatar);
            this.appendMessage(
                'left',
                this.leftMsgAvatar,
                this.peer_name,
                this.peer_id,
                peer_msg,
                data.to_peer_id,
                data.to_peer_name
            );
            this.cleanMessage();

            this.showAITypingIndicator('DeepSeek');

            this.socket
                .request('getDeepSeek', {
                    time: getDataTimeString(),
                    room: this.room_id,
                    name: this.peer_name,
                    prompt: peer_msg,
                    context: this.deepSeekContext,
                })
                .then((completion) => {
                    this.hideAITypingIndicator('DeepSeek');
                    if (!completion) return;
                    const { message, context } = completion;
                    this.deepSeekContext = context ? context : [];
                    console.log('Receive message:', message);
                    this.setMsgAvatar('right', 'DeepSeek');
                    this.appendMessage(
                        'right',
                        image.deepSeek,
                        'DeepSeek',
                        this.peer_id,
                        message,
                        'DeepSeek',
                        'DeepSeek'
                    );
                    this.speechInMessages
                        ? this.speechMessage(true, 'DeepSeek', message)
                        : this.sound('message');
                })
                .catch((err) => {
                    this.hideAITypingIndicator('DeepSeek');
                    console.log('DeepSeek error:', err);
                });
        }



        if (!isChatGPTOn && !isDeepSeekOn) {
            const participantsList = this.getId('participantsList');
            const participantsListItems = participantsList.getElementsByTagName('li');
            for (let i = 0; i < participantsListItems.length; i++) {
                const li = participantsListItems[i];
                if (li.classList.contains('active') && li.getAttribute('data-to-id') === this.chatDraftPeerId) {
                    data.to_peer_id = li.getAttribute('data-to-id');
                    data.to_peer_name = li.getAttribute('data-to-name');

                    const isPublicMessage = data.to_peer_id === 'all';

                    if (isPublicMessage && this._moderator.chat_cant_publicly) {
                        this.cleanMessage();
                        return this.userLog(
                            'warning',
                            'The moderator does not allow you to chat publicly',
                            'top-end',
                            6000
                        );
                    }

                    if (!isPublicMessage && this._moderator.chat_cant_privately) {
                        this.cleanMessage();
                        return this.userLog(
                            'warning',
                            'The moderator does not allow you to chat privately',
                            'top-end',
                            6000
                        );
                    }

                    console.log('Send message:', data);

                    // Try DataChannel for public messages, fallback to signaling
                    if (isPublicMessage && this.useDataChannel && this.isChatDataChannelOpen()) {
                        const dcMsg = {
                            type: 'chat',
                            room_id: data.room_id,
                            peer_name: data.peer_name,
                            peer_avatar: data.peer_avatar,
                            peer_id: data.peer_id,
                            to_peer_id: data.to_peer_id,
                            to_peer_name: data.to_peer_name,
                            peer_msg: data.peer_msg,
                            msg_id: data.msg_id,
                            timestamp: Date.now(),
                        };
                        const sent = this.sendChatDataChannelMessage(dcMsg);
                        if (!sent) {
                            console.warn('DataChannel send failed, falling back to signaling');
                            this.socket.emit('message', data);
                        } else {
                            console.log('Message sent via DataChannel');
                        }
                    } else {
                        // Private messages or DataChannel unavailable: use signaling
                        this.socket.emit('message', data);
                    }

                    this.setMsgAvatar('left', this.peer_name, this.peer_avatar);
                    this.appendMessage(
                        'left',
                        this.leftMsgAvatar,
                        this.peer_name,
                        this.peer_id,
                        peer_msg,
                        data.to_peer_id,
                        data.to_peer_name,
                        data.msg_id
                    );
                    this.cleanMessage();
                }
            }
        }
    }

    sendMessageTo(to_peer_id, to_peer_name) {
        if (!this.thereAreParticipants()) {
            isChatPasteTxt = false;
            this.cleanMessage();
            return this.userLog('info', 'No participants in the room except you', 'top-end');
        }
        // Open chat and switch to the private conversation with this peer
        if (this.isChatOpen) return this.showPeerAboutAndMessages(to_peer_id, to_peer_name);
        this.chatPeerId = to_peer_id;
        this.chatPeerName = to_peer_name;
        this.chatPeerAvatar = '';
        this.toggleChat();
    }

    async showMessage(data, toggleChat = true) {
        const isPublicMessage = data.to_peer_id === 'all';
        const messagePeerId = isPublicMessage ? 'all' : data.peer_id;

        this.clearChatTyping(data.peer_id, messagePeerId);

        if (toggleChat && !this.isChatOpen && this.showChatOnMessage) {
            // Auto-switch to the correct tab before opening the chat panel
            if (isPublicMessage) {
                this.chatPeerId = 'all';
                this.chatPeerName = 'all';
                this.chatPeerAvatar = '';
            } else {
                this.chatPeerId = data.peer_id;
                this.chatPeerName = data.peer_name;
                this.chatPeerAvatar = data.peer_avatar || '';
            }
            await this.toggleChat(false, false);
        }

        this.setMsgAvatar('right', data.peer_name, data.peer_avatar);
        const message = this.appendMessage(
            'right',
            this.rightMsgAvatar,
            data.peer_name,
            data.peer_id,
            data.peer_msg,
            data.to_peer_id,
            data.to_peer_name,
            data.msg_id
        );

        if (!this.showChatOnMessage) {
            this.userLog('info', `💬 New message from: ${data.peer_name}`, 'top-end');
        }

        if (this.speechInMessages) {
            this.speechMessage(true, data.peer_name, data.peer_msg, message?.id || '');
        } else {
            this.sound('message');
        }

        // Track unread count when message is not currently visible
        const isMessageVisible = this.isChatOpen && this.chatPeerId === messagePeerId;
        if (!isMessageVisible) {
            this.unreadMessageCounts[messagePeerId] = (this.unreadMessageCounts[messagePeerId] || 0) + 1;
            this.updateUnreadCountBadge(messagePeerId);
        }

        const participantsList = this.getId('participantsList');
        const participantsListItems = participantsList.getElementsByTagName('li');
        for (let i = 0; i < participantsListItems.length; i++) {
            const li = participantsListItems[i];
            // INCOMING PUBLIC MESSAGE
            if (isPublicMessage && li.id === 'all' && !isMessageVisible) {
                li.classList.add('pulsate');
            }
            // INCOMING PRIVATE MESSAGE
            if (li.id === data.peer_id && !isPublicMessage && !isMessageVisible) {
                li.classList.add('pulsate');
                if (!['all', 'ChatGPT', 'DeepSeek'].includes(data.to_peer_id)) {
                    // unread-count badge handled by updateUnreadCountBadge
                }
            }
        }
    }

    refreshUnreadParticipants() {
        for (const [peerId, count] of Object.entries(this.unreadMessageCounts)) {
            this.updateUnreadCountBadge(peerId);
            this.getId(peerId)?.classList.toggle('pulsate', count > 0);
        }
    }

    updateUnreadCountBadge(peerId) {
        const count = this.unreadMessageCounts[peerId] || 0;
        try {
            const badge = this.getId(`${peerId}-unread-count`);
            if (count > 0) {
                badge.textContent = count;
                badge.classList.remove('hidden');
            } else {
                badge.textContent = '';
                badge.classList.add('hidden');
            }
        } catch (e) {
            // Badge element may not exist yet if participants list hasn't rendered
        }
        try {
            const total = Object.values(this.unreadMessageCounts || {}).reduce(
                (sum, n) => sum + (typeof n === 'number' ? n : 0),
                0
            );
            const toolbarBadge = document.getElementById('chatUnreadBadge');
            if (toolbarBadge) {
                if (total > 0 && !this.isChatOpen) {
                    toolbarBadge.textContent = total > 99 ? '99+' : String(total);
                    toolbarBadge.classList.remove('hidden');
                } else {
                    toolbarBadge.textContent = '';
                    toolbarBadge.classList.add('hidden');
                }
            }
        } catch (e) {
            // ignore
        }
    }

    setMsgAvatar(avatar, peerName, peerAvatar = false) {
        const avatarImg =
            peerAvatar && this.isValidAvatarURL(peerAvatar)
                ? peerAvatar
                : this.isValidEmail(peerName)
                  ? this.genGravatar(peerName)
                  : this.genAvatarSvg(peerName, 32);
        avatar === 'left' ? (this.leftMsgAvatar = avatarImg) : (this.rightMsgAvatar = avatarImg);
    }

    appendMessage(side, img, fromName, fromId, msg, toId, toName, msgId = '') {
        const getSide = filterXSS(side);
        // img is always internally computed (isValidAvatarURL / genAvatarSvg / genGravatar) and is
        // set via setAttribute — no XSS risk. filterXSS must NOT be applied here because it encodes
        // '<', '>' and '&' which breaks SVG data URIs produced by genAvatarSvg.
        const getImg =
            this.isValidAvatarURL(img) ||
            (typeof img === 'string' && img.startsWith('data:image/')) ||
            (typeof img === 'string' && (img.startsWith('../') || img.startsWith('/')))
                ? img
                : '';
        const getFromName = filterXSS(fromName);
        const getFromId = filterXSS(fromId);
        const getMsg = filterXSS(msg);
        const getToId = filterXSS(toId);
        const getToName = filterXSS(toName);
        const getMsgId = filterXSS(msgId || '');
        const time = this.getTimeNow();

        // Caller side convention is: left = local user, right = remote/assistant.
        // UI convention is: local user on the right, remote on the left.
        const myMessage = getSide === 'left';
        const messageClass = myMessage ? 'my-message float-right' : 'other-message';
        const messageData = myMessage ? 'text-end' : 'text-start';
        const safeFromName = this.sanitizeHtml(getFromName);
        const timeAndName = myMessage
            ? `<span class="message-data-time">${time}, ${safeFromName}${this.createSelfNameLabel().outerHTML} </span>`
            : `<span class="message-data-time">${time}, ${safeFromName} </span>`;

        const formatMessage = this.formatMsg(getMsg);
        const speechButton = this.isSpeechSynthesisSupported
            ? `<button
                    id="msg-speech-${chatMessagesId}"
                    class="mr5"
                    aria-label="Read aloud"
                    onclick="rc.speechElementText('message-${chatMessagesId}')">
                    ${icons.speech}
                </button>`
            : '';

        // getImg is a user-controlled URL; use a temporary id and setAttribute
        // after insertion to avoid double-decode XSS via insertAdjacentHTML.
        const msgAvatarTmpId = `msg-av-${chatMessagesId}`;
        const positionFirst = myMessage
            ? `${timeAndName}<img id="${msgAvatarTmpId}" alt="avatar" />`
            : `<img id="${msgAvatarTmpId}" alt="avatar" />${timeAndName}`;

        const reactionEmojis = ['👍', '❤️', '😂', '😮', '😢', '🔥'];
        const reactionButtons = reactionEmojis
            .map(
                (e) =>
                    `<button type="button" class="reaction-emoji-btn" aria-label="${this.sanitizeHtml((window.i18n?.t('React', 'tooltips') || 'React') + ' ' + e)}" onclick="rc.sendChatReaction('msg-${chatMessagesId}', '${e}')">${e}</button>`
            )
            .join('');

        const newMessageHTML = `
            <li id="msg-${chatMessagesId}"
                data-from-id="${this.sanitizeHtml(getFromId)}"
                data-from-name="${this.sanitizeHtml(getFromName)}"
                data-to-id="${this.sanitizeHtml(getToId)}"
                data-to-name="${this.sanitizeHtml(getToName)}"
                data-msg-id="${this.sanitizeHtml(getMsgId)}"
                class="clearfix"
            >
                <div class="message-data ${messageData}">
                    ${positionFirst}
                </div>
                <div class="message ${messageClass}">
                    <span class="text-start" id="message-${chatMessagesId}"></span>
                    <div class="message-reactions"></div>
                    <hr/>
                    <div class="about-buttons mt5">
                        <button
                            id="msg-copy-${chatMessagesId}"
                            class="mr5"
                            onclick="rc.copyToClipboard('message-${chatMessagesId}')">
                            ${icons.paste}
                        </button>
                        ${speechButton}
                        <button
                            id="msg-react-${chatMessagesId}"
                            class="mr5"
                            onclick="rc.toggleReactionPicker('msg-${chatMessagesId}')">
                            ${icons.smile}
                        </button>
                        <button
                            id="msg-delete-${chatMessagesId}"
                            class="mr5"
                            onclick="rc.deleteMessage('msg-${chatMessagesId}')">
                            ${icons.trash}
                        </button>
                    </div>
                    <div id="reaction-picker-${chatMessagesId}" class="reaction-picker" style="display:none">
                        ${reactionButtons}
                    </div>
                </div>
            </li>
        `;

        this.collectMessages(time, getFromName, getMsg, getToId, getToName);

        console.log('Append message to:', { to_id: getToId, to_name: getToName });

        switch (getToId) {
            case 'ChatGPT':
                chatGPTMessages.insertAdjacentHTML('beforeend', newMessageHTML);
                break;
            case 'DeepSeek':
                deepSeekMessages.insertAdjacentHTML('beforeend', newMessageHTML);
                break;
            case 'all':
                chatPublicMessages.insertAdjacentHTML('beforeend', newMessageHTML);
                break;
            default:
                chatPrivateMessages.insertAdjacentHTML('beforeend', newMessageHTML);
                this.filterPrivateMessage(chatPrivateMessages.lastElementChild, this.chatPeerId);
                break;
        }

        const msgAvatarEl = document.getElementById(msgAvatarTmpId);
        if (msgAvatarEl) {
            msgAvatarEl.setAttribute('src', getImg);
            msgAvatarEl.removeAttribute('id');
        }

        const message = getId(`message-${chatMessagesId}`);
        if (message) {
            if (['ChatGPT', 'DeepSeek'].includes(getFromName)) {
                // Stream the message for ChatGPT or DeepSeek
                this.streamMessage(message, getMsg, 100);
            } else {
                // Process the message for other senders
                message.innerHTML = this.processMessage(getMsg);
                hljs.highlightAll();
            }
        }

        chatHistory.scrollTop += 500;

        if (!this.isMobileDevice) {
            this.setTippy('msg-delete-' + chatMessagesId, 'Delete', 'top');
            this.setTippy('msg-copy-' + chatMessagesId, 'Copy', 'top');
            this.setTippy('msg-speech-' + chatMessagesId, 'Read aloud', 'top');
            this.setTippy('msg-react-' + chatMessagesId, 'React', 'top');
        }

        chatMessagesId++;
        // Update empty chat notice after adding a message
        updateChatEmptyNotice();
        return message;
    }

    toggleReactionPicker(msgListId) {
        const id = msgListId.replace('msg-', '');
        const picker = document.getElementById('reaction-picker-' + id);
        if (!picker) return;
        const isVisible = picker.style.display !== 'none';
        document.querySelectorAll('.reaction-picker').forEach((p) => (p.style.display = 'none'));
        if (isVisible) return;
        picker.style.display = 'flex';
        if (!picker.dataset.keys) {
            picker.dataset.keys = '1';
            picker.addEventListener('keydown', (e) => this.handleReactionPickerKeys(e, picker, id));
        }
        picker.querySelector('.reaction-emoji-btn')?.focus();
    }

    // Arrow keys move between emojis, Esc closes the picker and returns focus to the React button
    handleReactionPickerKeys(e, picker, id) {
        const buttons = [...picker.querySelectorAll('.reaction-emoji-btn')];
        const index = buttons.indexOf(document.activeElement);
        if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            picker.style.display = 'none';
            document.getElementById('msg-react-' + id)?.focus();
        } else if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key) && index !== -1) {
            e.preventDefault();
            const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
            buttons[(index + step + buttons.length) % buttons.length].focus();
        }
    }

    sendChatReaction(msgListId, emoji) {
        const msgEl = document.getElementById(msgListId);
        if (!msgEl) return;
        const msgId = msgEl.getAttribute('data-msg-id') || '';
        // Determine action: toggle remove if already reacted, otherwise add
        const reactionsEl = msgEl.querySelector('.message-reactions');
        const existing = reactionsEl?.querySelector(`[data-emoji="${emoji}"]`);
        const peers = existing ? JSON.parse(existing.getAttribute('data-peers') || '[]') : [];
        const action = peers.includes(this.peer_name) ? 'remove' : 'add';
        this.applyReactionToElement(msgEl, emoji, this.peer_name, action);
        if (msgId) {
            this.socket.emit('chatReaction', {
                msg_id: msgId,
                emoji: emoji,
                peer_name: this.peer_name,
                peer_id: this.peer_id,
                action: action,
            });
        }
        const id = msgListId.replace('msg-', '');
        const picker = document.getElementById('reaction-picker-' + id);
        if (picker) {
            const returnFocus = picker.contains(document.activeElement);
            picker.style.display = 'none';
            if (returnFocus) document.getElementById('msg-react-' + id)?.focus();
        }
    }

    applyReactionToElement(msgEl, emoji, peerName, action = 'add') {
        const reactionsEl = msgEl.querySelector('.message-reactions');
        if (!reactionsEl) return;
        const existing = reactionsEl.querySelector(`[data-emoji="${emoji}"]`);
        if (action === 'add') {
            if (existing) {
                let peers = JSON.parse(existing.getAttribute('data-peers') || '[]');
                if (!peers.includes(peerName)) {
                    peers.push(peerName);
                    existing.setAttribute('data-peers', JSON.stringify(peers));
                    existing.querySelector('.reaction-count').textContent = peers.length;
                    existing.setAttribute('data-tooltip', peers.join(', '));
                }
                if (peerName === this.peer_name) existing.classList.add('my-reaction');
            } else {
                const badge = document.createElement('span');
                badge.className = 'reaction-badge';
                if (peerName === this.peer_name) badge.classList.add('my-reaction');
                badge.setAttribute('data-emoji', emoji);
                badge.setAttribute('data-peers', JSON.stringify([peerName]));
                badge.setAttribute('data-tooltip', peerName);
                badge.innerHTML = renderRoomTemplate('reactionBadgeTemplate', {
                    text: {
                        emoji,
                        countValue: '1',
                    },
                });
                badge.addEventListener('click', () => this.sendChatReaction(msgEl.id, emoji));
                reactionsEl.appendChild(badge);
            }
        } else if (action === 'remove') {
            if (existing) {
                let peers = JSON.parse(existing.getAttribute('data-peers') || '[]');
                peers = peers.filter((p) => p !== peerName);
                if (peers.length === 0) {
                    existing.remove();
                } else {
                    existing.setAttribute('data-peers', JSON.stringify(peers));
                    existing.querySelector('.reaction-count').textContent = peers.length;
                    existing.setAttribute('data-tooltip', peers.join(', '));
                    if (peerName === this.peer_name) existing.classList.remove('my-reaction');
                }
            }
        }
    }

    handleChatReaction = (dataObject) => {
        const msg_id = filterXSS(dataObject.msg_id || '');
        const emoji = filterXSS(dataObject.emoji || '');
        const peer_name = filterXSS(dataObject.peer_name || '');
        const action = dataObject.action === 'remove' ? 'remove' : 'add';
        if (!msg_id || !emoji) return;
        const msgEl = document.querySelector(`li[data-msg-id="${CSS.escape(msg_id)}"]`);
        if (!msgEl) return;
        this.applyReactionToElement(msgEl, emoji, peer_name, action);
    };

    showAITypingIndicator(aiName) {
        const containerId = aiName === 'ChatGPT' ? 'chatGPTMessages' : 'deepSeekMessages';
        const container = this.getId(containerId);
        if (!container) return;
        const existing = this.getId(`ai-typing-${aiName}`);
        if (existing) return;
        const typingHTML = `
            <li id="ai-typing-${aiName}" class="clearfix">
                <div class="ai-typing-indicator">
                    <div class="typing-dots">
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                </div>
            </li>
        `;
        container.insertAdjacentHTML('beforeend', typingHTML);
        const chatHistory = this.getId('chatHistory');
        if (chatHistory) chatHistory.scrollTop = chatHistory.scrollHeight;
    }

    hideAITypingIndicator(aiName) {
        const indicator = this.getId(`ai-typing-${aiName}`);
        if (indicator) indicator.remove();
    }

    // ####################################################
    // CHAT TYPING INDICATOR
    // ####################################################

    emitChatTyping() {
        if (!this.chatTypingIndicator || !this.socket) return;
        if (isChatGPTOn || isDeepSeekOn || ['ChatGPT', 'DeepSeek'].includes(this.chatPeerId)) return;

        if (!chatMessage.value.trim()) return this.stopChatTyping();

        const isPublic = this.chatPeerId === 'all';
        if (isPublic ? this._moderator.chat_cant_publicly : this._moderator.chat_cant_privately) return;

        const now = Date.now();
        if (
            !this.chatTypingActive ||
            this.chatTypingTo !== this.chatPeerId ||
            now - this.chatTypingLastEmit >= this.chatTypingEmitInterval
        ) {
            if (this.chatTypingActive && this.chatTypingTo !== this.chatPeerId) this.stopChatTyping();
            this.socket.emit('chatTyping', { to_peer_id: this.chatPeerId, isTyping: true });
            this.chatTypingActive = true;
            this.chatTypingTo = this.chatPeerId;
            this.chatTypingLastEmit = now;
        }

        clearTimeout(this.chatTypingStopTimer);
        this.chatTypingStopTimer = setTimeout(() => this.stopChatTyping(), this.chatTypingIdleTimeout);
    }

    stopChatTyping() {
        clearTimeout(this.chatTypingStopTimer);
        this.chatTypingStopTimer = null;
        if (!this.chatTypingActive) return;
        this.chatTypingActive = false;
        this.chatTypingLastEmit = 0;
        if (this.socket && this.chatTypingTo) {
            this.socket.emit('chatTyping', { to_peer_id: this.chatTypingTo, isTyping: false });
        }
        this.chatTypingTo = null;
    }

    handleChatTyping = (data) => {
        if (!this.chatTypingIndicator || !data) return;
        const peer_id = String(data.peer_id || '');
        const peer_name = String(data.peer_name || '');
        const peer_avatar = typeof data.peer_avatar === 'string' ? data.peer_avatar : false;
        if (!peer_id || peer_id === this.peer_id) return;

        // Private typing is shown in the sender's conversation, public typing in the room one
        const context = data.to_peer_id === 'all' ? 'all' : peer_id;
        const key = `${context}:${peer_id}`;

        const existing = this.chatTypingPeers.get(key);
        if (existing) clearTimeout(existing.timer);

        if (data.isTyping === true) {
            const timer = setTimeout(() => this.clearChatTyping(peer_id, context), this.chatTypingExpire);
            this.chatTypingPeers.set(key, { context, peer_name, peer_avatar, timer });
        } else {
            this.chatTypingPeers.delete(key);
        }
        this.renderChatTyping();
    };

    clearChatTyping(peer_id, context) {
        const key = `${context}:${peer_id}`;
        const existing = this.chatTypingPeers.get(key);
        if (!existing) return;
        clearTimeout(existing.timer);
        this.chatTypingPeers.delete(key);
        this.renderChatTyping();
    }

    renderChatTyping() {
        const el = this.getId('chatTypingIndicator');
        const text = this.getId('chatTypingText');
        const avatars = this.getId('chatTypingAvatars');
        if (!el || !text || !avatars) return;
        const typers = [];
        if (this.isChatOpen) {
            this.chatTypingPeers.forEach((p) => {
                if (p.context === this.chatPeerId) typers.push(p);
            });
        }
        if (!typers.length) {
            el.classList.remove('is-visible');
            return;
        }

        // Rebuild avatars only when the set of typers changes to avoid image flicker
        const signature = typers.map((p) => p.peer_name).join('|');
        if (avatars.dataset.signature !== signature) {
            avatars.dataset.signature = signature;
            avatars.replaceChildren(
                ...typers.slice(0, 3).map((p) => {
                    const img = document.createElement('img');
                    img.className = 'chat-typing-avatar';
                    img.alt = '';
                    img.src = getParticipantAvatar(p.peer_name, p.peer_avatar);
                    return img;
                })
            );
        }

        const names = typers.map((p) => p.peer_name);
        let label;
        if (names.length === 1) {
            label = (window.i18n?.t('{name} is typing', 'labels') || '{name} is typing').replace(
                '{name}',
                () => names[0]
            );
        } else if (names.length === 2) {
            label = (window.i18n?.t('{first} and {second} are typing', 'labels') || '{first} and {second} are typing')
                .replace('{first}', () => names[0])
                .replace('{second}', () => names[1]);
        } else {
            label = window.i18n?.t('Several people are typing', 'labels') || 'Several people are typing';
        }
        text.textContent = label;
        el.classList.add('is-visible');
    }

    streamMessage(element, message, speed = 100) {
        // Cancel any in-progress stream on this element
        if (element._streamInterval) {
            clearInterval(element._streamInterval);
        }

        const safeMessage = this.sanitizeHtml(String(message ?? ''));
        const words = safeMessage.split(' ').filter((w) => w.length > 0);

        let textBuffer = '';
        let wordIndex = 0;

        element._streamInterval = setInterval(() => {
            if (wordIndex < words.length) {
                textBuffer += words[wordIndex] + ' ';
                // Preserve visual line breaks while streaming plain text.
                element.innerHTML = textBuffer.replace(/\n/g, '<br/>');
                wordIndex++;
            } else {
                clearInterval(element._streamInterval);
                element._streamInterval = null;
                element.innerHTML = this.processAIMessage(message);
                this.highlightCodeBlocks(element);
            }
        }, speed);
    }

    highlightCodeBlocks(element) {
        element.querySelectorAll('pre code').forEach((block) => {
            hljs.highlightElement(block);
        });
    }

    processAIMessage(message) {
        const raw = String(message ?? '');
        if (typeof marked !== 'undefined') {
            return filterXSS(marked.parse(raw));
        }
        // Fallback if markdown parser is unavailable.
        return filterXSS(raw).replace(/\n/g, '<br/>');
    }

    processMessage(message) {
        const codeBlockRegex = /```([a-zA-Z0-9]+)?\n([\s\S]*?)```/g;
        let parts = [];
        let lastIndex = 0;

        message.replace(codeBlockRegex, (match, lang, code, offset) => {
            if (offset > lastIndex) {
                parts.push({ type: 'text', value: message.slice(lastIndex, offset) });
            }
            parts.push({ type: 'code', lang, value: code });
            lastIndex = offset + match.length;
        });

        if (lastIndex < message.length) {
            parts.push({ type: 'text', value: message.slice(lastIndex) });
        }

        return parts
            .map((part) => {
                if (part.type === 'text') {
                    return part.value;
                } else if (part.type === 'code') {
                    return `<pre><code class="language-${part.lang || ''}">${part.value}</code></pre>`;
                }
            })
            .join('');
    }

    deleteMessage(id) {
        Swal.fire({
            background: swalBackground,
            position: 'center',
            title: 'Delete this Message?',
            imageUrl: image.delete,
            ...swalDestructiveOptions(),
            confirmButtonText: 'Delete message',
            cancelButtonText: 'Cancel',
            showClass: { popup: 'animate__animated animate__fadeInDown' },
            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
        }).then((result) => {
            if (result.isConfirmed) {
                this.getId(id).remove();
                this.sound('delete');
                updateChatEmptyNotice();
            }
        });
    }

    copyToClipboard(id) {
        const text = this.getId(id).innerText;
        navigator.clipboard
            .writeText(text)
            .then(() => {
                this.userLog('success', 'Message copied!', 'top-end', 1000);
            })
            .catch((err) => {
                this.userLog('error', err, 'top-end', 6000);
            });
    }

    formatMsg(msg) {
        const message = filterXSS(msg);
        if (message.trim().length == 0) return;
        if (this.isHtml(message)) return this.sanitizeHtml(message);
        if (this.isValidHttpURL(message)) {
            // Remote images disclose each recipient's address without consent.
            //if (this.isVideoTypeSupported(message)) return this.getIframe(message);
            return this.getLink(message);
        }
        // Markdown can inject remote images even when the message is not an image URL.
        if (isChatMarkdownOn) return this.sanitizeHtml(message);
        if (this.getLineBreaks(message) > 1) return this.getPre(message);
        console.log('FormatMsg', message);
        return message;
    }

    sanitizeHtml(input) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;',
            '/': '&#x2F;',
            '`': '&#96;',
            '=': '&#61;',
        };
        return input.replace(/[&<>"'/`=]/g, (m) => map[m]);
    }

    isHtml(str) {
        const a = document.createElement('div');
        a.innerHTML = str;
        for (var c = a.childNodes, i = c.length; i--;) {
            if (c[i].nodeType == 1) return true;
        }
        return false;
    }

    isValidHttpURL(input) {
        try {
            if (typeof input !== 'string' || !/^https?:\/\//i.test(input) || /\s/u.test(input)) return false;
            const url = new URL(input);
            return !!url.hostname && ['http:', 'https:'].includes(url.protocol);
        } catch (_) {
            return false;
        }
    }

    isValidAvatarURL(url) {
        if (!url || typeof url !== 'string') return false;
        try {
            const parsed = new URL(url);
            return parsed.origin === window.location.origin;
        } catch {
            return false;
        }
    }

    isSafeRedirectURL(url) {
        if (!url || typeof url !== 'string') return false;
        try {
            const parsed = new URL(url, window.location.href);
            return parsed.protocol === 'http:' || parsed.protocol === 'https:';
        } catch {
            return false;
        }
    }

    isImageURL(input) {
        if (!input || typeof input !== 'string') return false;
        try {
            const url = new URL(input);
            return ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.tiff', '.svg'].some((ext) =>
                url.pathname.toLowerCase().endsWith(ext)
            );
        } catch (e) {
            return false;
        }
    }

    getImage(input) {
        const url = filterXSS(input);
        const div = document.createElement('div');
        const img = document.createElement('img');
        img.setAttribute('src', url);
        img.setAttribute('width', '200px');
        img.setAttribute('height', 'auto');
        div.appendChild(img);
        console.log('GetImg', div.firstChild.outerHTML);
        return div.firstChild.outerHTML;
    }

    getLink(input) {
        const url = filterXSS(input);
        const a = document.createElement('a');
        const div = document.createElement('div');
        const linkText = document.createTextNode(url);
        a.setAttribute('href', url);
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener noreferrer');
        a.setAttribute('referrerpolicy', 'no-referrer');
        a.appendChild(linkText);
        div.appendChild(a);
        console.log('GetLink', div.firstChild.outerHTML);
        return div.firstChild.outerHTML;
    }

    getPre(input) {
        const text = filterXSS(input);
        const pre = document.createElement('pre');
        const div = document.createElement('div');
        pre.textContent = text;
        div.appendChild(pre);
        console.log('GetPre', div.firstChild.outerHTML);
        return div.firstChild.outerHTML;
    }

    getIframe(input) {
        const url = filterXSS(input);
        const iframe = document.createElement('iframe');
        const div = document.createElement('div');
        const is_youtube = this.getVideoType(url) == 'na' ? true : false;
        const video_audio_url = is_youtube ? this.getYoutubeEmbed(url) : url;
        iframe.setAttribute('title', 'Chat-IFrame');
        iframe.setAttribute('src', video_audio_url);
        iframe.setAttribute('width', 'auto');
        iframe.setAttribute('frameborder', '0');
        iframe.setAttribute(
            'allow',
            'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'
        );
        iframe.setAttribute('allowfullscreen', 'allowfullscreen');
        div.appendChild(iframe);
        console.log('GetIFrame', div.firstChild.outerHTML);
        return div.firstChild.outerHTML;
    }

    getLineBreaks(message) {
        return (message.match(/\n/g) || []).length;
    }

    checkLineBreaks() {
        chatMessage.style.height = '';
        if (this.getLineBreaks(chatMessage.value) > 0 || chatMessage.value.length > 50) {
            chatMessage.setAttribute('rows', '2');
        }
    }

    collectMessages(time, from, msg, toId = 'all', toName = 'all') {
        this.chatMessages.push({
            time: time,
            from: from,
            msg: msg,
            toId: toId,
            toName: toName,
        });
    }

    speechMessage(newMsg = true, from, msg, elemId = '') {
        this.speechText((newMsg ? 'New' : '') + ' message from:' + from + '. The message is:' + msg, elemId);
    }

    speechElementText(elemId) {
        const element = this.getId(elemId);
        if ([...(this.speechMessageIds?.values() || [])].includes(elemId)) return this.stopSpeaking();
        if (element) this.speechText(element.innerText, elemId);
    }

    speechText(msg, elemId = '') {
        if (this.speechDisposed || !msg) return;
        if (this.speechCancelling) {
            this.syncSpeechMicrophone();
            if (this.speechCancelling) return;
        }
        const speech = new SpeechSynthesisUtterance(msg);
        speech.rate = 0.9;
        this.speechUtterances ??= new Set();
        this.speechUtterances.add(speech);
        this.speechMessageIds ??= new Map();
        this.speechMessageIds.set(speech, elemId);
        speech.onend = speech.onerror = () => {
            // Stale callbacks from a cancelled utterance must not change a new queue.
            if (!this.speechUtterances.delete(speech)) return;
            this.speechMessageIds.delete(speech);
            this.syncSpeechMicrophone();
            this.updateSpeechControls();
        };
        this.syncSpeechMicrophone();
        this.updateSpeechControls();
        try {
            window.speechSynthesis.speak(speech);
        } catch (error) {
            speech.onerror();
            console.warn('Local read-aloud unavailable');
        }
    }

    stopSpeaking() {
        if (this.speechDisposed || (!this.speechUtterances?.size && !this.speechCancelling)) return;
        // Hold the microphone silent while cancellation is in progress, even if
        // cancel() fires synchronous end callbacks, fails, or reports speech pending.
        this.speechCancelling = true;
        try { window.speechSynthesis.cancel(); } catch {}
        this.syncSpeechMicrophone();
        this.updateSpeechControls();
    }

    updateSpeechControls() {
        const active = !!(this.speechUtterances?.size || this.speechCancelling);
        this.getId?.('chatStopSpeakingButton')?.classList.toggle('hidden', !active);
        if (typeof document === 'undefined') return;
        const reading = new Set(this.speechMessageIds?.values() || []);
        document.querySelectorAll('button[id^="msg-speech-"]').forEach(button => {
            const isReading = reading.has(button.id.replace('msg-speech-', 'message-'));
            const label = isReading ? 'Stop read-aloud' : 'Read aloud';
            const translated = window.i18n?.t(label, 'tooltips') || label;
            button.classList.toggle('is-reading', isReading);
            button.innerHTML = isReading ? '<i class="fas fa-circle-stop" aria-hidden="true"></i>' : icons.speech;
            button.setAttribute('aria-label', translated);
            button.title = translated;
            if (button._tippy) button._tippy.setContent(translated);
        });
    }

    // Keep the user's microphone state separate from temporary local TTS silence.
    guardSpeechMicrophone(track, enabled) {
        if (!track) return;
        this.speechMicrophoneTracks ??= new Map();
        const previous = this.speechMicrophoneTracks.get(track);
        const wanted = enabled ?? previous ?? track.enabled;
        this.speechMicrophoneTracks.set(track, wanted);
        track.enabled = !this.speechDisposed && !this.speechCancelling && !this.speechUtterances?.size && wanted;
    }

    syncSpeechMicrophone() {
        const synthesis = typeof window !== 'undefined' ? window.speechSynthesis : null;
        if (this.speechCancelling && !synthesis?.speaking && !synthesis?.pending) {
            this.speechCancelling = false;
            this.speechUtterances?.clear();
            this.speechMessageIds?.clear();
        }
        const producer = this.producers?.get(this.producerLabel?.get(mediaType.audio));
        if (producer?.track) {
            const wanted = producer.paused ? false : this.speechMicrophoneTracks?.get(producer.track);
            this.guardSpeechMicrophone(producer.track, wanted);
        }
        for (const [track, wanted] of this.speechMicrophoneTracks || []) {
            if (track.readyState === 'ended') this.speechMicrophoneTracks.delete(track);
            else track.enabled = !this.speechDisposed && !this.speechCancelling && !this.speechUtterances?.size && wanted;
        }
        if (!this.speechUtterances?.size && !this.speechCancelling) {
            clearInterval(this.speechWatchdog);
            this.speechWatchdog = null;
        } else if (!this.speechWatchdog) {
            this.speechWatchdog = setInterval(() => {
                const synthesis = window.speechSynthesis;
                // Recover missing end/error callbacks after cancellation or a drained queue.
                // A stalled browser that still reports speech stays safely silenced.
                if (!synthesis.speaking && !synthesis.pending) {
                    this.speechUtterances.clear();
                    this.speechMessageIds?.clear();
                }
                this.syncSpeechMicrophone();
                this.updateSpeechControls();
            }, 1000);
        }
    }

    disposeSpeech() {
        this.speechDisposed = true;
        this.speechCancelling = false;
        this.speechUtterances?.clear();
        this.speechMessageIds?.clear();
        clearInterval(this.speechWatchdog);
        this.speechWatchdog = null;
        try { window.speechSynthesis?.cancel(); } catch {}
        this.syncSpeechMicrophone();
        this.speechMicrophoneTracks?.clear();
        this.updateSpeechControls();
    }

    chatToggleBg() {
        this.isChatBgTransparent = !this.isChatBgTransparent;
        const chatContainer = document.querySelector('.chat-container');
        if (this.isChatBgTransparent) {
            document.documentElement.style.setProperty('--msger-bg', 'rgba(0, 0, 0, 0.200)');
            if (chatContainer) {
                chatContainer.style.backdropFilter = 'blur(12px)';
                chatContainer.style.webkitBackdropFilter = 'blur(12px)';
            }
        } else {
            setTheme();
            if (chatContainer) {
                chatContainer.style.backdropFilter = 'none';
                chatContainer.style.webkitBackdropFilter = 'none';
            }
        }
    }

    chatClean() {
        if (this.chatMessages.length === 0) {
            return userLog('info', 'No chat messages to clean', 'top-end');
        }
        Swal.fire({
            background: swalBackground,
            position: 'center',
            title: 'Clean up all chat Messages?',
            imageUrl: image.delete,
            ...swalDestructiveOptions(),
            confirmButtonText: 'Clear chat',
            cancelButtonText: 'Cancel',
            showClass: { popup: 'animate__animated animate__fadeInDown' },
            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
        }).then((result) => {
            if (result.isConfirmed) {
                function removeAllChildNodes(parentNode) {
                    while (parentNode.firstChild) {
                        parentNode.removeChild(parentNode.firstChild);
                    }
                }
                // Remove child nodes from different message containers
                removeAllChildNodes(chatGPTMessages);
                removeAllChildNodes(deepSeekMessages);
                removeAllChildNodes(chatPublicMessages);
                removeAllChildNodes(chatPrivateMessages);
                this.chatMessages = [];
                this.chatGPTContext = [];
                this.deepSeekContext = [];
                updateChatEmptyNotice();
                this.sound('delete');
            }
        });
    }

    chatSave() {
        if (this.chatMessages.length === 0) {
            return userLog('info', 'No chat messages to save', 'top-end');
        }
        const grouped = {
            room: this.room_id,
            public: [],
            chatGPT: [],
            deepSeek: [],
            private: {},
        };
        for (const msg of this.chatMessages) {
            const entry = { time: msg.time, from: msg.from, msg: msg.msg };
            switch (msg.toId) {
                case 'all':
                    grouped.public.push(entry);
                    break;
                case 'ChatGPT':
                    grouped.chatGPT.push(entry);
                    break;
                case 'DeepSeek':
                    grouped.deepSeek.push(entry);
                    break;
                default:
                    const name = msg.toName || msg.toId;
                    if (!grouped.private[name]) grouped.private[name] = [];
                    grouped.private[name].push(entry);
                    break;
            }
        }
        // Remove empty sections
        if (grouped.public.length === 0) delete grouped.public;
        if (grouped.chatGPT.length === 0) delete grouped.chatGPT;
        if (grouped.deepSeek.length === 0) delete grouped.deepSeek;
        if (Object.keys(grouped.private).length === 0) delete grouped.private;
        saveObjToJsonFile(grouped, 'CHAT');
    }

    // ##############################################
    // POOLS
    // ##############################################

    togglePoll() {
        this.autoUnpinnedPanel = null;
        pollRoom.classList.toggle('show');
        if (!this.isPollOpen) {
            this.isPollMaximized = false;
            pollRoom.classList.remove('is-maximized');
            pollRoom.style.maxWidth = '600px';
            pollRoom.style.maxHeight = '700px';
            hide(pollMinButton);
            if (!this.isMobileDevice) {
                BUTTONS.poll.pollMaxButton && show(pollMaxButton);
            }
            this.pollCenter();
            this.sound('open');
        }
        this.isPollOpen = !this.isPollOpen;

        if (this.isPollPinned) this.pollUnpin();

        if (!this.isMobileDevice && this.isPollOpen && this.canBePinned()) {
            this.togglePollPin();
        }
    }

    togglePollPin() {
        this.autoUnpinnedPanel = null;
        if (transcription.isPin()) {
            return userLog('info', 'Please unpin the transcription that appears to be currently pinned', 'top-end');
        }
        if (this.isChatPinned) {
            return userLog('info', 'Please unpin the chat that appears to be currently pinned', 'top-end');
        }
        if (this.isEditorPinned) {
            return userLog('info', 'Please unpin the editor that appears to be currently pinned', 'top-end');
        }
        if (this.isBreakoutPinned) {
            return userLog('info', 'Please unpin the breakout rooms that appears to be currently pinned', 'top-end');
        }
        this.isPollPinned ? this.pollUnpin() : this.pollPin();
        this.sound('click');
    }

    setPollControlState(button, isActive) {
        button.classList.toggle('is-active', isActive);
        button.setAttribute('aria-pressed', String(isActive));
    }

    pollPin() {
        animateVideoLayout();
        if (!this.isVideoPinned) {
            this.videoMediaContainerPin();
        }
        this.isPollMaximized = false;
        pollRoom.classList.remove('is-maximized');
        hide(pollMinButton);
        BUTTONS.poll.pollMaxButton && show(pollMaxButton);
        this.pollPinned();
        this.isPollPinned = true;
        this.refreshVideoPinLayout();
        this.setPollControlState(pollTogglePin, true);
        resizeVideoMedia();
        pollRoom.style.resize = 'none';
        if (!this.isMobileDevice) this.makeUnDraggable(pollRoom, pollHeader);
    }

    pollUnpin() {
        animateVideoLayout();
        if (!this.isVideoPinned) {
            this.videoMediaContainerUnpin();
        }
        this.isPollMaximized = false;
        pollRoom.classList.remove('is-maximized');
        pollRoom.classList.remove('panel-slide-in');
        pollRoom.style.maxWidth = '600px';
        pollRoom.style.maxHeight = '700px';
        this.pollCenter();
        this.isPollPinned = false;
        this.refreshVideoPinLayout();
        this.setPollControlState(pollTogglePin, false);
        resizeVideoMedia();
        if (!this.isMobileDevice) this.makeDraggable(pollRoom, pollHeader);
    }

    pollPinned() {
        pollRoom.style.position = 'absolute';
        pollRoom.style.top = 0;
        pollRoom.style.right = 0;
        pollRoom.style.left = null;
        pollRoom.style.transform = null;
        pollRoom.style.maxWidth = '25%';
        pollRoom.style.maxHeight = '100%';
        pollRoom.classList.remove('panel-slide-in');
        void pollRoom.offsetWidth;
        pollRoom.classList.add('panel-slide-in');
    }

    pollCenter() {
        pollRoom.style.position = 'fixed';
        pollRoom.style.transform = 'translate(-50%, -50%)';
        pollRoom.style.top = '50%';
        pollRoom.style.left = '50%';
    }

    pollMaximize() {
        this.isPollMaximized = true;
        pollRoom.classList.remove('panel-slide-in');
        pollRoom.classList.add('is-maximized');
        pollRoom.style.maxHeight = '100vh';
        pollRoom.style.maxWidth = '100vw';
        this.pollCenter();
        this.isVideoPinned ? this.refreshVideoPinLayout() : this.videoMediaContainerUnpin();
        hide(pollMaxButton);
        BUTTONS.poll.pollMaxButton && show(pollMinButton);
    }

    pollMinimize() {
        this.isPollMaximized = false;
        pollRoom.classList.remove('is-maximized');
        this.pollCenter();
        hide(pollMinButton);
        BUTTONS.poll.pollMaxButton && show(pollMaxButton);
        if (this.isPollPinned) {
            this.pollPin();
        } else {
            pollRoom.style.maxWidth = '600px';
            pollRoom.style.maxHeight = '700px';
        }
    }

    // ####################################################
    // BREAKOUT ROOMS PIN
    // ####################################################

    toggleBreakoutPin() {
        if (transcription.isPin()) {
            return userLog('info', 'Please unpin the transcription that appears to be currently pinned', 'top-end');
        }
        if (this.isChatPinned) {
            return userLog('info', 'Please unpin the chat that appears to be currently pinned', 'top-end');
        }
        if (this.isPollPinned) {
            return userLog('info', 'Please unpin the poll that appears to be currently pinned', 'top-end');
        }
        if (this.isEditorPinned) {
            return userLog('info', 'Please unpin the editor that appears to be currently pinned', 'top-end');
        }
        this.isBreakoutPinned ? this.breakoutUnpin() : this.breakoutPin();
        this.sound('click');
    }

    setBreakoutControlState(button, isActive) {
        button.classList.toggle('is-active', isActive);
        button.setAttribute('aria-pressed', String(isActive));
    }

    breakoutPin() {
        animateVideoLayout();
        if (!this.isVideoPinned) {
            this.videoMediaContainer.style.top = 0;
            this.videoMediaContainer.style.width = '70%';
            this.videoMediaContainer.style.height = '100%';
        }
        this.isBreakoutMaximized = false;
        breakoutPanel.classList.remove('is-maximized');
        hide(breakoutMinButton);
        show(breakoutMaxButton);
        if (!this.isMobileDevice) this.makeUnDraggable(breakoutPanel, breakoutPanelHeader);
        this.breakoutPinned();
        this.isBreakoutPinned = true;
        this.refreshVideoPinLayout();
        this.setBreakoutControlState(breakoutTogglePin, true);
        resizeVideoMedia();
    }

    breakoutUnpin() {
        animateVideoLayout();
        if (!this.isVideoPinned) {
            this.videoMediaContainerUnpin();
        }
        breakoutPanel.classList.remove('panel-slide-in');
        this.breakoutCenter();
        this.isBreakoutPinned = false;
        this.refreshVideoPinLayout();
        this.setBreakoutControlState(breakoutTogglePin, false);
        resizeVideoMedia();
        if (!this.isMobileDevice) this.makeDraggable(breakoutPanel, breakoutPanelHeader);
    }

    breakoutMaximize() {
        if (this.isBreakoutPinned) this.breakoutUnpin();
        this.isBreakoutMaximized = true;
        breakoutPanel.classList.remove('panel-slide-in');
        breakoutPanel.classList.add('is-maximized');
        breakoutPanel.style.position = 'fixed';
        breakoutPanel.style.inset = '';
        breakoutPanel.style.top = '50%';
        breakoutPanel.style.right = '';
        breakoutPanel.style.left = '50%';
        breakoutPanel.style.transform = 'translate(-50%, -50%)';
        breakoutPanel.style.width = '100%';
        breakoutPanel.style.height = '100%';
        breakoutPanel.style.maxWidth = '100%';
        breakoutPanel.style.maxHeight = '100%';
        breakoutPanel.style.borderRadius = '0';
        hide(breakoutMaxButton);
        show(breakoutMinButton);
        if (!this.isMobileDevice) this.makeUnDraggable(breakoutPanel, breakoutPanelHeader);
    }

    breakoutMinimize() {
        this.isBreakoutMaximized = false;
        breakoutPanel.classList.remove('is-maximized');
        breakoutPanel.style.inset = '';
        hide(breakoutMinButton);
        show(breakoutMaxButton);
        this.breakoutCenter();
        if (!this.isMobileDevice) this.makeDraggable(breakoutPanel, breakoutPanelHeader);
    }

    getBreakoutPanelLayoutElements() {
        const body = breakoutPanel.querySelector('.breakout-panel-body');
        const sections = breakoutPanel.querySelectorAll('.breakout-section');

        return {
            body,
            roomsSection: sections[0],
            participantsSection: sections[1],
            roomsList: breakoutPanel.querySelector('.breakout-rooms-list'),
            participantsList: breakoutPanel.querySelector('.breakout-participants-list'),
        };
    }

    breakoutPinned() {
        const { body, roomsSection, participantsSection, roomsList, participantsList } =
            this.getBreakoutPanelLayoutElements();

        breakoutPanel.style.position = 'absolute';
        breakoutPanel.style.top = '0';
        breakoutPanel.style.right = '0';
        breakoutPanel.style.left = 'auto';
        breakoutPanel.style.transform = null;
        breakoutPanel.style.width = '30%';
        breakoutPanel.style.height = '100%';
        breakoutPanel.style.maxWidth = '30%';
        breakoutPanel.style.maxHeight = '100%';
        breakoutPanel.style.borderRadius = '14px 0 0 14px';

        if (body) {
            body.style.maxHeight = 'calc(100vh - 55px)';
            body.style.height = 'calc(100vh - 55px)';
            body.style.display = 'grid';
            body.style.flex = '1 1 auto';
            body.style.gridTemplateRows = 'auto minmax(0, 1fr) auto minmax(0, 1fr)';
            body.style.gap = '0';
            body.style.minHeight = '0';
            body.style.overflowY = 'hidden';
            body.style.overscrollBehavior = 'contain';
            body.style.scrollbarGutter = '';
        }
        if (roomsSection) {
            roomsSection.style.display = 'flex';
            roomsSection.style.flexDirection = 'column';
            roomsSection.style.minHeight = '0';
            roomsSection.style.overflow = 'hidden';
        }
        if (roomsList) {
            roomsList.style.flex = '1 1 auto';
            roomsList.style.minHeight = '0';
            roomsList.style.maxHeight = 'none';
            roomsList.style.overflowY = 'auto';
            roomsList.style.scrollbarGutter = '';
        }
        if (participantsSection) {
            participantsSection.style.display = 'flex';
            participantsSection.style.flexDirection = 'column';
            participantsSection.style.minHeight = '0';
            participantsSection.style.overflow = 'hidden';
            participantsSection.style.flex = '1 1 auto';
            participantsSection.style.alignSelf = 'stretch';
        }
        if (participantsList) {
            participantsList.style.maxHeight = 'none';
            participantsList.style.flex = '1 1 auto';
            participantsList.style.minHeight = '0';
            participantsList.style.overflowY = 'auto';
            participantsList.style.scrollbarGutter = '';
        }
        breakoutPanel.classList.remove('panel-slide-in');
        void breakoutPanel.offsetWidth;
        breakoutPanel.classList.add('panel-slide-in');
    }

    breakoutCenter() {
        const { body, roomsSection, participantsSection, roomsList, participantsList } =
            this.getBreakoutPanelLayoutElements();

        breakoutPanel.style.position = 'fixed';
        breakoutPanel.style.inset = '';
        breakoutPanel.style.transform = 'translate(-50%, -50%)';
        breakoutPanel.style.top = '50%';
        breakoutPanel.style.left = '50%';
        breakoutPanel.style.right = '';
        breakoutPanel.style.width = '420px';
        breakoutPanel.style.height = '';
        breakoutPanel.style.maxWidth = '95vw';
        breakoutPanel.style.maxHeight = '85vh';
        breakoutPanel.style.borderRadius = '16px';

        if (body) {
            body.style.maxHeight = 'calc(85vh - 55px)';
            body.style.height = '';
            body.style.display = '';
            body.style.flex = '';
            body.style.gridTemplateRows = '';
            body.style.gap = '';
            body.style.minHeight = '';
            body.style.overflowY = '';
            body.style.overscrollBehavior = '';
            body.style.scrollbarGutter = '';
        }
        if (roomsSection) {
            roomsSection.style.display = '';
            roomsSection.style.flexDirection = '';
            roomsSection.style.minHeight = '';
            roomsSection.style.overflow = '';
        }
        if (roomsList) {
            roomsList.style.flex = '';
            roomsList.style.minHeight = '';
            roomsList.style.maxHeight = '';
            roomsList.style.overflowY = '';
            roomsList.style.scrollbarGutter = '';
        }
        if (participantsSection) {
            participantsSection.style.display = '';
            participantsSection.style.flexDirection = '';
            participantsSection.style.minHeight = '';
            participantsSection.style.overflow = '';
            participantsSection.style.flex = '';
            participantsSection.style.alignSelf = '';
        }
        if (participantsList) {
            participantsList.style.maxHeight = '';
            participantsList.style.flex = '';
            participantsList.style.minHeight = '';
            participantsList.style.overflowY = '';
            participantsList.style.scrollbarGutter = '';
        }
    }

    pollsUpdate(polls) {
        this.pollsCount = polls.length;
        if (polls.length && !this.isPollOpen) this.togglePoll();

        pollsContainer.innerHTML = '';
        polls.forEach((poll, index) => {
            const choice = Object.hasOwn(poll.voters || {}, this.peer_name) ? poll.voters[this.peer_name] : undefined;
            if (typeof choice === 'string' && poll.options.includes(choice)) this.pollSelectedOptions[index] = choice;
            else delete this.pollSelectedOptions[index];
            const pollDiv = document.createElement('div');
            pollDiv.className = 'poll';

            const question = document.createElement('p');
            question.className = 'poll-question';
            question.textContent = poll.question;
            pollDiv.appendChild(question);

            const options = document.createElement('div');
            options.className = 'options';

            poll.options.forEach((option, optionIndex) => {
                const optionDiv = document.createElement('div');
                optionDiv.className = 'poll-option-row';
                const input = document.createElement('input');
                input.type = 'radio';
                input.name = `poll${index}`;
                input.value = option;
                input.id = `poll-${index}-option-${optionIndex}`;
                if (this.pollSelectedOptions[index] === option) {
                    input.checked = true;
                }

                input.addEventListener('change', () => {
                    this.pollSelectedOptions[index] = option;
                    this.pollAction('vote', { pollIndex: index, option });
                });

                const label = document.createElement('label');
                label.textContent = option;
                label.htmlFor = input.id;

                optionDiv.appendChild(input);
                optionDiv.appendChild(label);
                options.appendChild(optionDiv);
            });
            pollDiv.appendChild(options);

            // Only the presenters
            // if (isPresenter) {
            const pollButtonsDiv = document.createElement('div');
            pollButtonsDiv.className = 'poll-card-actions';

            // Toggle voters button
            const toggleButton = document.createElement('button');
            const toggleButtonIcon = document.createElement('i');
            toggleButtonIcon.className = 'fas fa-users';
            // Append the icon to the button
            toggleButton.insertBefore(toggleButtonIcon, toggleButton.firstChild);
            toggleButton.addEventListener('click', () => {
                votersList.style.display === 'none'
                    ? (votersList.style.display = 'block')
                    : (votersList.style.display = 'none');
            });
            toggleButton.type = 'button';
            toggleButton.id = `toggleVoters-${index}`;
            toggleButton.className = 'poll-card-action';
            toggleButton.setAttribute('aria-label', 'Toggle voters');
            pollButtonsDiv.appendChild(toggleButton);

            // Edit poll button using swal
            const editPollButton = document.createElement('button');
            const editPollButtonIcon = document.createElement('i');
            editPollButtonIcon.className = 'fas fa-pen-to-square';
            editPollButton.type = 'button';
            editPollButton.id = `editPoll-${index}`;
            editPollButton.className = 'poll-card-action';
            editPollButton.setAttribute('aria-label', 'Edit poll');
            editPollButton.insertBefore(editPollButtonIcon, editPollButton.firstChild);
            editPollButton.addEventListener('click', () => {
                Swal.fire({
                    allowOutsideClick: false,
                    allowEscapeKey: false,
                    background: swalBackground,
                    title: 'Edit Poll',
                    html: this.createPollInputs(poll),
                    focusConfirm: false,
                    showCancelButton: true,
                    confirmButtonText: 'Save',
                    cancelButtonText: 'Cancel',
                    preConfirm: async () => {
                        const newQuestion = document.getElementById('swal-input-question').value;
                        const newOptions = this.getPollOptions(poll.options.length);
                        return await this.pollAction('editPoll', {
                            index,
                            question: newQuestion,
                            options: newOptions,
                            peer_name: this.peer_name,
                            peer_uuid: this.peer_uuid,
                        });
                    },
                    showClass: { popup: 'animate__animated animate__fadeInDown' },
                    hideClass: { popup: 'animate__animated animate__fadeOutUp' },
                });
            });
            pollButtonsDiv.appendChild(editPollButton);

            // Delete poll button
            const deletePollButton = document.createElement('button');
            const deletePollButtonIcon = document.createElement('i');
            deletePollButtonIcon.className = 'fas fa-trash';
            deletePollButton.type = 'button';
            deletePollButton.id = `delPoll-${index}`;
            deletePollButton.className = 'poll-card-action poll-card-action-danger';
            deletePollButton.setAttribute('aria-label', 'Delete poll');
            deletePollButton.insertBefore(deletePollButtonIcon, deletePollButton.firstChild);
            deletePollButton.addEventListener('click', () => {
                // confirm before delete poll
                Swal.fire({
                    background: swalBackground,
                    position: 'center',
                    title: 'Delete this poll?',
                    imageUrl: image.delete,
                    ...swalDestructiveOptions(),
                    confirmButtonText: 'Delete poll',
                    cancelButtonText: 'Cancel',
                    showClass: { popup: 'animate__animated animate__fadeInDown' },
                    hideClass: { popup: 'animate__animated animate__fadeOutUp' },
                }).then((result) => {
                    if (result.isConfirmed) {
                        this.pollAction('deletePoll', { index });
                    }
                });
            });
            pollButtonsDiv.appendChild(deletePollButton);

            const pollFooter = document.createElement('div');
            pollFooter.className = 'poll-card-footer';

            // Add thematic break
            const hr = document.createElement('hr');
            pollFooter.appendChild(hr);

            // Append buttons to poll
            pollFooter.appendChild(pollButtonsDiv);
            pollDiv.appendChild(pollFooter);

            // Create voter lists
            const votersList = document.createElement('ul');
            votersList.className = 'poll-voters-list';
            votersList.style.display = 'none';
            for (const [user, vote] of Object.entries(poll.voters)) {
                const voter = document.createElement('li');
                voter.textContent = `${user}: ${vote}`;
                votersList.appendChild(voter);
            }
            pollDiv.appendChild(votersList);
            // }

            pollsContainer.appendChild(pollDiv);

            if (!this.isMobileDevice) {
                setTippy(toggleButton.id, 'Toggle voters', 'top');
                setTippy(deletePollButton.id, 'Delete poll', 'top');
                setTippy(editPollButton.id, 'Edit poll', 'top');
            }
        });
    }

    pollAction(event, data) {
        if (['createPoll', 'editPoll'].includes(event) &&
            (typeof data.question !== 'string' || !data.question.trim() || data.question.length > POLL_LIMITS.MAX_QUESTION_LENGTH ||
             !Array.isArray(data.options) || data.options.length < 2 || data.options.length > POLL_LIMITS.MAX_OPTIONS ||
             !data.options.every(option => typeof option === 'string' && option.trim() && option.length <= POLL_LIMITS.MAX_OPTION_LENGTH))) {
            this.pollFailure('POLL_INVALID');
            return Promise.resolve(false);
        }
        return new Promise(resolve => {
            this.socket.timeout(5000).emit(event, data, (error, response) => {
                if (!error && response?.ok) return resolve(true);
                this.pollFailure(error ? 'POLL_UNAVAILABLE' : response?.error);
                // Restore authoritative choices without replacing the unsent form draft.
                this.socket.emit('updatePoll');
                resolve(false);
            });
        });
    }

    pollFailure(code) {
        const messages = {
            POLL_LIMIT: 'Poll limit reached. Delete a poll before creating another.',
            POLL_INVALID: 'Polls need a question of up to 300 characters and 2–10 options of up to 120 characters each.',
            POLL_RATE_LIMIT: 'Too many poll actions. Please wait a moment and try again.',
            POLL_FORBIDDEN: 'Poll changes are not permitted in this meeting.',
        };
        userLog('warning', messages[code] || 'Could not update the poll. Please try again.', 'top-end', 6000);
    }

    async pollCreateNewForm(e) {
        e.preventDefault();
        if (this._moderator.polls_cant_create) return this.pollFailure('POLL_FORBIDDEN');
        if (this.pollsCount >= POLL_LIMITS.MAX_POLLS_PER_ROOM) return this.pollFailure('POLL_LIMIT');
        const question = e.target.question.value;
        const options = Array.from(document.querySelectorAll('.option-input')).map(input => input.value.trim());
        if (!await this.pollAction('createPoll', { question, options })) return;
        e.target.reset();
        optionsContainer.innerHTML = '';
        optionsContainer.appendChild(this.createPollOptionInput(1));
        optionsContainer.appendChild(this.createPollOptionInput(2));
    }

    pollAddOptions() {
        const optionIndex = document.querySelectorAll('.option-input').length + 1;
        if (optionIndex > POLL_LIMITS.MAX_OPTIONS) return this.pollFailure('POLL_INVALID');
        optionsContainer.appendChild(this.createPollOptionInput(optionIndex));
    }

    createPollOptionInput(optionIndex) {
        const optionInput = document.createElement('input');
        optionInput.type = 'text';
        optionInput.name = 'option';
        optionInput.className = 'option-input';
        optionInput.maxLength = POLL_LIMITS.MAX_OPTION_LENGTH;
        optionInput.placeholder = `Option ${optionIndex}`;
        optionInput.required = true;
        return optionInput;
    }

    pollDeleteOptions() {
        const optionInputs = document.querySelectorAll('.option-input');
        if (optionInputs.length > 2) {
            optionsContainer.removeChild(optionInputs[optionInputs.length - 1]);
        }
    }

    createPollInputs(poll) {
        const container = document.createElement('div');
        [poll.question, ...poll.options].forEach((value, index) => {
            const input = document.createElement('input');
            input.id = index ? `swal-input-option${index - 1}` : 'swal-input-question';
            input.className = 'swal2-input';
            input.maxLength = index ? POLL_LIMITS.MAX_OPTION_LENGTH : POLL_LIMITS.MAX_QUESTION_LENGTH;
            input.setAttribute('value', String(value ?? ''));
            container.appendChild(input);
        });
        return container.innerHTML;
    }

    getPollOptions(optionCount) {
        const options = [];
        for (let i = 0; i < optionCount; i++) {
            options.push(document.getElementById(`swal-input-option${i}`).value);
        }
        return options;
    }

    pollSaveResults() {
        const polls = document.querySelectorAll('.poll');
        const results = [];

        polls.forEach((poll, index) => {
            const question = poll.querySelector('.poll-question').textContent;
            const options = poll.querySelectorAll('.options div label');

            const optionsText = Array.from(options).reduce((acc, option, index) => {
                acc[index + 1] = option.textContent.trim();
                return acc;
            }, {});

            const votersList = poll.querySelector('ul');
            const voters = Array.from(votersList.querySelectorAll('li')).reduce((acc, li) => {
                const [name, vote] = li.textContent.split(':').map((item) => item.trim());
                acc[name] = vote;
                return acc;
            }, {});

            results.push({
                Poll: `${index + 1}`,
                question: question,
                options: optionsText,
                voters: voters,
            });
        });

        results.length > 0
            ? saveObjToJsonFile(results, 'Poll')
            : this.userLog('info', 'No polling data available to save', 'top-end');
    }

    getPollFileName() {
        const dateTime = getDataTimeStringFormat();
        const roomName = this.room_id.trim();
        return `Poll_${roomName}_${dateTime}.txt`;
    }

    // ####################################################
    // EDITOR
    // ####################################################

    toggleEditor() {
        this.autoUnpinnedPanel = null;
        editorRoom.classList.toggle('show');
        if (!this.isEditorOpen) {
            this.editorCenter();
            this.sound('open');
        }
        this.isEditorOpen = !this.isEditorOpen;

        if (this.isEditorPinned) this.editorUnpin();

        if (!this.isMobileDevice && this.isEditorOpen && this.canBePinned()) {
            this.toggleEditorPin();
        }
    }

    toggleLockUnlockEditor() {
        this.isEditorLocked = !this.isEditorLocked;

        const btnToShow = this.isEditorLocked ? editorLockBtn : editorUnlockBtn;
        const btnToHide = this.isEditorLocked ? editorUnlockBtn : editorLockBtn;
        const action = this.isEditorLocked ? 'lock' : 'unlock';

        show(btnToShow);
        hide(btnToHide);
        this.setEditorControlState(editorLockBtn, this.isEditorLocked);

        this.editorSendAction(action);

        if (this.isEditorLocked) {
            userLog('info', 'The Editor is locked. \n The participants cannot interact with it.', 'top-right');
            sound('locked');
        }
    }

    editorCenter() {
        editorRoom.style.position = 'fixed';
        editorRoom.style.transform = 'translate(-50%, -50%)';
        editorRoom.style.top = '50%';
        editorRoom.style.left = '50%';
    }

    setEditorControlState(button, isActive) {
        button.classList.toggle('is-active', isActive);
        button.setAttribute('aria-pressed', String(isActive));
    }

    toggleEditorPin() {
        this.autoUnpinnedPanel = null;
        if (transcription.isPin()) {
            return userLog('info', 'Please unpin the transcription that appears to be currently pinned', 'top-end');
        }
        if (this.isPollPinned) {
            return userLog('info', 'Please unpin the poll that appears to be currently pinned', 'top-end');
        }
        if (this.isChatPinned) {
            return userLog('info', 'Please unpin the chat that appears to be currently pinned', 'top-end');
        }
        if (this.isBreakoutPinned) {
            return userLog('info', 'Please unpin the breakout rooms that appears to be currently pinned', 'top-end');
        }
        this.isEditorPinned ? this.editorUnpin() : this.editorPin();
        this.sound('click');
    }

    editorPin() {
        animateVideoLayout();
        if (!this.isVideoPinned) {
            this.videoMediaContainer.style.top = 0;
            this.videoMediaContainer.style.width = '70%';
            this.videoMediaContainer.style.height = '100%';
        }
        this.editorPinned();
        this.isEditorPinned = true;
        this.refreshVideoPinLayout();
        this.setEditorControlState(editorTogglePin, true);
        resizeVideoMedia();
        document.documentElement.style.setProperty('--editor-height', '80vh');
        //if (!this.isMobileDevice) this.makeUnDraggable(editorRoom, editorHeader);
    }

    editorUnpin() {
        animateVideoLayout();
        if (!this.isVideoPinned) {
            this.videoMediaContainerUnpin();
        }
        editorRoom.style.maxWidth = '100%';
        editorRoom.style.maxHeight = '100%';
        this.pollCenter();
        this.isEditorPinned = false;
        this.refreshVideoPinLayout();
        editorRoom.classList.remove('panel-slide-in');
        this.setEditorControlState(editorTogglePin, false);
        resizeVideoMedia();
        document.documentElement.style.setProperty('--editor-height', '85vh');
        //if (!this.isMobileDevice) this.makeDraggable(editorRoom, editorHeader);
    }

    editorPinned() {
        editorRoom.style.position = 'absolute';
        editorRoom.style.top = 0;
        editorRoom.style.right = 0;
        editorRoom.style.left = null;
        editorRoom.style.transform = null;
        editorRoom.style.maxWidth = '30%';
        editorRoom.style.maxHeight = '100%';
        editorRoom.classList.remove('panel-slide-in');
        void editorRoom.offsetWidth;
        editorRoom.classList.add('panel-slide-in');
    }

    editorUpdate() {
        // Full snapshots are sent only in response to a server-scoped request.
    }


    handleEditorUpdateData(data) {
        if (this.isEditorPrivate) {
            // In private mode: keep collab buffer up to date but do NOT touch the visible editor
            this.collabEditorDelta = data;
            return;
        }
        this.editorOpen();
        quill.setContents(data);
    }

    handleEditorData(data) {
        if (this.isEditorPrivate) {
            // In private mode: compose incoming delta into the cached collab buffer
            try {
                const Delta = Quill.import('delta');
                const base = new Delta(this.collabEditorDelta || { ops: [] });
                this.collabEditorDelta = base.compose(new Delta(data));
            } catch (e) {
                console.warn('handleEditorData (private) compose failed', e);
            }
            return;
        }
        this.editorOpen();
        quill.updateContents(data);
    }

    editorOpen() {
        if (!this.isEditorOpen) {
            this.sound('open');
            this.toggleEditor();
        }
    }

    handleEditorActionsData(data) {
        const { peer_name, action } = data;
        switch (action) {
            case 'open':
                if (this.isEditorOpen) return;
                this.toggleEditor();
                this.userLog('info', `${icons.editor} ${peer_name} open editor`, 'top-end', 6000);
                break;
            case 'close':
                if (!this.isEditorOpen) return;
                this.toggleEditor();
                this.userLog('info', `${icons.editor} ${peer_name} close editor`, 'top-end', 6000);
                break;
            case 'clean':
                if (this.isEditorPrivate) {
                    // Don't wipe private notes when others clean the collaborative editor
                    this.collabEditorDelta = null;
                    this.userLog('info', `${icons.editor} ${peer_name} cleared editor`, 'top-end', 6000);
                    break;
                }
                quill.setText('');
                this.userLog('info', `${icons.editor} ${peer_name} cleared editor`, 'top-end', 6000);
                break;
            case 'lock':
                if (this.isEditorPrivate) {
                    this.isEditorLocked = true;
                    this.userLog('info', `${icons.editor} ${peer_name} locked the editor`, 'top-end', 6000);
                    break;
                }
                this.isEditorLocked = true;
                quill.enable(false);
                this.userLog('info', `${icons.editor} ${peer_name} locked the editor`, 'top-end', 6000);
                break;
            case 'unlock':
                if (this.isEditorPrivate) {
                    this.isEditorLocked = false;
                    this.userLog('info', `${icons.editor} ${peer_name} unlocked the editor`, 'top-end', 6000);
                    break;
                }
                this.isEditorLocked = false;
                quill.enable(true);
                this.userLog('info', `${icons.editor} ${peer_name} unlocked the editor`, 'top-end', 6000);
                break;
            default:
                break;
        }
    }

    editorIsLocked() {
        return this.isEditorLocked;
    }

    // ####################################################
    // EDITOR PRIVATE NOTE MODE (local-only, never broadcasted, never persisted)
    // Notes live only in memory for the current session. The user is
    // prompted to Save or Discard when switching back to collaborative mode.
    // ####################################################

    // No-op kept for backward compatibility with existing callers (e.g. quill 'text-change').
    persistPrivateEditor() {
        /* intentionally empty: private notes are not persisted */
    }

    async toggleEditorPrivate() {
        if (this.isEditorPrivate) {
            await this._promptExitEditorPrivateMode();
            return;
        }

        // Entering private mode -> cache collab buffer, start with an empty private buffer
        this.collabEditorDelta = quill.getContents();
        this.isEditorPrivate = true;
        quill.setContents({ ops: [] });
        quill.enable(true); // always editable in private mode
        show(editorPrivateBtn);
        hide(editorCollabBtn);
        editorRoom.classList.add('editor-private-mode');
        this.setEditorControlState(editorCollabBtn, false);
        this.setEditorControlState(editorPrivateBtn, true);
        this.userLog(
            'info',
            `${icons.editor} Private Note mode: your edits are NOT shared and NOT saved`,
            'top-end',
            6000
        );
        this.sound('click');
    }

    async _promptExitEditorPrivateMode() {
        // If the buffer is empty there is nothing to lose, exit silently.
        if (quill.getText().trim().length === 0) {
            this._exitEditorPrivateMode();
            return;
        }

        const result = await Swal.fire({
            background: swalBackground,
            position: 'center',
            imageUrl: image.editor || image.delete,
            title: 'Exit Private Note mode?',
            text: 'Your private note will be lost unless you save it to a file.',
            showDenyButton: true,
            showCancelButton: true,
            confirmButtonText: 'Save as Text',
            denyButtonText: 'Save as HTML',
            cancelButtonText: 'Discard',
            customClass: { cancelButton: 'swal-destructive' },
            allowOutsideClick: false,
            showClass: { popup: 'animate__animated animate__fadeInDown' },
            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
        });

        if (result.isConfirmed) {
            this.saveEditorAsText();
            this._exitEditorPrivateMode();
        } else if (result.isDenied) {
            this.saveEditorAsHtml();
            this._exitEditorPrivateMode();
        } else if (result.dismiss === Swal.DismissReason.cancel) {
            // User chose Discard
            this._exitEditorPrivateMode();
        }
        // Any other dismissal: stay in private mode (no-op)
    }

    _exitEditorPrivateMode() {
        this.isEditorPrivate = false;
        quill.setContents(this.collabEditorDelta || { ops: [] });
        // Re-apply presenter lock state if any
        if (!isPresenter && this.isEditorLocked) {
            quill.enable(false);
        } else {
            quill.enable(true);
        }
        show(editorCollabBtn);
        hide(editorPrivateBtn);
        editorRoom.classList.remove('editor-private-mode');
        this.setEditorControlState(editorCollabBtn, false);
        this.setEditorControlState(editorPrivateBtn, false);
        this.userLog('info', `${icons.editor} Collaborative editor restored`, 'top-end', 4000);
        this.sound('click');
    }

    editorUndo() {
        quill.history.undo();
    }

    editorRedo() {
        quill.history.redo();
    }

    editorCopy() {
        const content = quill.getText();
        if (content.trim().length === 0) {
            return this.userLog('info', 'Nothing to copy', 'top-end');
        }
        copyToClipboard(content, false);
    }

    editorClean() {
        if (!isPresenter && this.editorIsLocked() && !this.isEditorPrivate) {
            userLog('info', 'The Editor is locked. \n You cannot interact with it.', 'top-right');
            return;
        }
        const content = quill.getText();
        if (content.trim().length === 0) {
            return this.userLog('info', 'Nothing to clear', 'top-end');
        }
        Swal.fire({
            background: swalBackground,
            position: 'center',
            title: this.isEditorPrivate ? 'Clear your private note?' : 'Clear the editor content?',
            imageUrl: image.delete,
            ...swalDestructiveOptions(),
            confirmButtonText: 'Clear editor',
            cancelButtonText: 'Cancel',
            showClass: { popup: 'animate__animated animate__fadeInDown' },
            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
        }).then((result) => {
            if (result.isConfirmed) {
                quill.setText('');
                if (!this.isEditorPrivate) {
                    this.editorSendAction('clean');
                }
                this.sound('delete');
            }
        });
    }

    editorSave() {
        Swal.fire({
            background: swalBackground,
            position: 'center',
            imageUrl: image.save,
            title: 'Editor save options',
            showDenyButton: true,
            showCancelButton: true,
            confirmButtonText: 'Save as Text',
            denyButtonText: 'Save as HTML',
            cancelButtonText: `Cancel`,
            showClass: { popup: 'animate__animated animate__fadeInDown' },
            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
        }).then((result) => {
            this.handleEditorSaveResult(result);
        });
    }

    handleEditorSaveResult(result) {
        if (result.isConfirmed) {
            this.saveEditorAsText();
        } else if (result.isDenied) {
            this.saveEditorAsHtml();
        }
    }

    saveEditorAsText() {
        const content = quill.getText().trim();
        if (content.length === 0) {
            return this.userLog('info', 'No data to save!', 'top-end');
        }
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const fileName = this.generateFileName('editor.txt');
        this.saveBlobToFile(blob, fileName);
        this.sound('download');
    }

    saveEditorAsHtml() {
        const content = quill.root.innerHTML.trim();
        if (content === '<p><br></p>') {
            return this.userLog('info', 'No data to save!', 'top-end');
        }
        const fileName = this.generateFileName('editor.html');
        this.saveAsHtml(content, fileName);
        this.sound('download');
    }

    generateFileName(extension) {
        return `Room_${this.room_id}_${getDataTimeString()}_${extension}`;
    }

    saveAsHtml(content, file) {
        const blob = new Blob([content], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = file;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        }, 100);
    }

    editorSendAction(action) {
        this.socket.emit('editorActions', { peer_name: this.peer_name, action: action });
    }

    // ####################################################
    // RECORDING
    // ####################################################

    popupRecordingOnLeaveRoom() {
        return Swal.fire({
            background: swalBackground,
            position: 'center',
            imageUrl: image.recording,
            title: 'Saving recording',
            html: renderRoomTemplate('popupRecordingOnLeaveRoomTemplate'),
            showConfirmButton: false,
            allowOutsideClick: false,
            allowEscapeKey: false,
            didOpen: () => Swal.showLoading(),
            showClass: { popup: 'animate__animated animate__fadeInDown' },
            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
        });
    }

    showRecServerSideAdvice() {
        Swal.fire({
            background: swalBackground,
            position: 'center',
            imageUrl: image.recording,
            title: 'Server Sync Recording Enabled',
            html: renderRoomTemplate('popupRecordingServerAdviceTemplate'),
            showDenyButton: true,
            confirmButtonText: 'OK',
            denyButtonText: 'Switch Off',
            showClass: { popup: 'animate__animated animate__fadeInDown' },
            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
        }).then((result) => {
            if (result.isDenied) {
                switchServerRecording.checked = false;
            }
        });
    }

    toggleVideoAudioTabs(disabled = false) {
        tabAudioDevicesBtn.disabled = disabled;
        tabVideoDevicesBtn.disabled = disabled;
    }

    handleRecordingError(error, popupLog = true) {
        this.toggleVideoAudioTabs(false);
        console.error('Recording error', error);
        if (popupLog) this.userLog('error', error, 'top-end', 6000);
    }

    getSupportedMimeTypes() {
        const possibleTypes = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/mp4'];
        console.log('POSSIBLE CODECS', possibleTypes);
        return possibleTypes.filter((mimeType) => {
            return MediaRecorder.isTypeSupported(mimeType);
        });
    }

    startRecording() {
        if (this._recordingStarting) return;
        if (!this.recordingAllowed) {
            this.userLog('info', 'Recording is disabled for this meeting', 'top-end');
            return;
        }
        if (
            this._recordingSave?.pending ||
            this._forcedExitPending ||
            this.hasActiveRecorder() ||
            (typeof isLeavingRoom !== 'undefined' && isLeavingRoom) ||
            (typeof isExiting !== 'undefined' && isExiting)
        ) {
            this.userLog('warning', 'Please wait while your recording is saved.', 'top-end', 6000);
            return;
        }
        recordedBlobs = [];

        // Toggle Video/Audio tabs
        this.toggleVideoAudioTabs(true);

        // Get supported MIME types and set options
        const supportedMimeTypes = this.getSupportedMimeTypes();
        console.log('MediaRecorder supported options', supportedMimeTypes);
        const options = { mimeType: supportedMimeTypes[0] };

        recCodecs = supportedMimeTypes[0];

        try {
            this.audioRecorder = new MixedAudioRecorder();
            const audioStreams = this.getAudioStreamFromAudioElements();
            console.log('Audio streams tracks --->', audioStreams.getTracks());

            const audioMixerStreams = this.audioRecorder.getMixedAudioStream(
                audioStreams
                    .getTracks()
                    .filter((track) => track.kind === 'audio')
                    .map((track) => new MediaStream([track]))
            );

            const audioMixerTracks = audioMixerStreams.getTracks();
            console.log('Audio mixer tracks --->', audioMixerTracks);

            const recordingType = this.isMobileDevice ? 'camera' : document.getElementById('recordingTypeSelect').value;
            recordingType === 'screen'
                ? this.startDesktopRecording(options, audioMixerTracks)
                : this.startMobileRecording(options, audioMixerTracks);
        } catch (err) {
            this.releaseRecordingAudioMixer();
            this.handleRecordingError('Exception while creating MediaRecorder: ' + err);
        }
    }

    startMobileRecording(options, audioMixerTracks) {
        try {
            // Combine audioMixerTracks and videoTracks into a single array
            const combinedTracks = [];

            if (Array.isArray(audioMixerTracks)) {
                combinedTracks.push(...audioMixerTracks);
            }

            if (this.localVideoStream !== null) {
                const videoTracks = this.localVideoStream.getVideoTracks();
                console.log('Cam video tracks --->', videoTracks);

                if (Array.isArray(videoTracks)) {
                    combinedTracks.push(...videoTracks);
                }
            }

            const recCamStream = new MediaStream(combinedTracks);
            console.log('New Cam Media Stream tracks  --->', recCamStream.getTracks());

            this.mediaRecorder = new MediaRecorder(recCamStream, options);
            console.log('Created MediaRecorder', this.mediaRecorder, 'with options', options);

            this.getId('swapCameraButton').className = 'hidden';

            this.initRecording();
        } catch (err) {
            this.releaseRecordingAudioMixer();
            this.handleRecordingError('Unable to record the camera + audio: ' + err, false);
        }
    }

    startDesktopRecording(options, audioMixerTracks) {
        // On desktop devices, record camera or screen/window... + all audio tracks
        const constraints = { video: true, audio: true }; // audio: allow capturing system/tab audio when the user shares it
        navigator.mediaDevices
            .getDisplayMedia(constraints)
            .then((screenStream) => {
                const screenTracks = screenStream.getVideoTracks();
                console.log('Screen video tracks --->', screenTracks);

                // Get system/tab audio tracks the user chose to share (if any)
                const screenAudioTracks = screenStream.getAudioTracks();
                console.log('Screen audio tracks --->', screenAudioTracks);

                const combinedTracks = [];

                if (Array.isArray(screenTracks)) {
                    combinedTracks.push(...screenTracks);
                }

                // Determine the audio to record: participant mix, plus system/tab audio if shared
                let recordAudioTracks = [];
                if (Array.isArray(audioMixerTracks)) {
                    recordAudioTracks = [...audioMixerTracks];
                }
                if (screenAudioTracks.length > 0) {
                    // MediaRecorder encodes only one audio track, so mix participant + system/tab audio into one
                    this.screenAudioRecorder = new MixedAudioRecorder();
                    const streamsToMix = [
                        ...recordAudioTracks.map((track) => new MediaStream([track])),
                        ...screenAudioTracks.map((track) => new MediaStream([track])),
                    ];
                    recordAudioTracks = this.screenAudioRecorder.getMixedAudioStream(streamsToMix).getTracks();
                    this.recScreenAudioTracks = screenAudioTracks; // keep raw tracks to stop them on recording end
                }
                combinedTracks.push(...recordAudioTracks);

                const recScreenStream = new MediaStream(combinedTracks);
                console.log('New Screen/Window Media Stream tracks  --->', recScreenStream.getTracks());

                this.recScreenStream = recScreenStream;
                this.mediaRecorder = new MediaRecorder(recScreenStream, options);
                console.log('Created MediaRecorder', this.mediaRecorder, 'with options', options);

                this.initRecording();
            })
            .catch((err) => {
                this.releaseRecordingAudioMixer();
                this.handleRecordingError('Unable to record the screen + audio: ' + err, false);
            });
    }

    initRecording() {
        if (this.recording.recSyncServerRecording) {
            const recorder = this.mediaRecorder;
            const generation = this._recordingStartGeneration = (this._recordingStartGeneration || 0) + 1;
            this._recordingStarting = true;
            return this.socket.request('getRecUploadToken').then((capability) => {
                if (!capability?.fileName || !capability?.token) throw new Error('Recording not authorized');
                if (this.mediaRecorder !== recorder || this._recordingStartGeneration !== generation || this.socket.connected === false) throw new Error('Recording cancelled');
                this.recServerFileName = capability.fileName;
                this.recUploadToken = capability.token;
                this.beginRecording();
            }).catch(() => {
                if (this.mediaRecorder !== recorder) return;
                this.releaseRecordingAudioMixer();
                this.recScreenStream?.getVideoTracks?.().forEach(track => track.stop());
                this.recScreenAudioTracks?.forEach(track => track.stop());
                this.recScreenAudioTracks = [];
                this.screenAudioRecorder?.stopMixedAudioStream();
                this.screenAudioRecorder = null;
                this.mediaRecorder = null;
                this._isRecording = false;
                this.handleRecordingError('Unable to start server recording', false);
            }).finally(() => { this._recordingStarting = false; });
        }
        this.beginRecording();
    }

    beginRecording() {
        this._isRecording = true;
        this.handleMediaRecorder();
        this.event(_EVENTS.startRec);
        this.recordingAction(enums.recording.start);
        this.sound('recStart');
    }

    hasAudioTrack(mediaStream) {
        if (!mediaStream) return false;
        const audioTracks = mediaStream.getAudioTracks();
        return audioTracks.length > 0;
    }

    hasVideoTrack(mediaStream) {
        if (!mediaStream) return false;
        const videoTracks = mediaStream.getVideoTracks();
        return videoTracks.length > 0;
    }

    getAudioTracksFromAudioElements() {
        const audioElements = document.querySelectorAll('audio');
        const audioTracks = [];
        audioElements.forEach((audio) => {
            // Exclude avatar Preview Audio and local producer audio (already captured via mic)
            if (audio.id !== 'avatarPreviewAudio' && audio.getAttribute('name') !== 'LOCAL-AUDIO') {
                const audioTrack = audio.srcObject?.getAudioTracks()[0];
                if (audioTrack) {
                    audioTracks.push(audioTrack);
                }
            }
        });
        return audioTracks;
    }

    getAudioStreamFromAudioElements() {
        const audioElements = document.querySelectorAll('audio');
        const audioStream = new MediaStream();
        audioElements.forEach((audio) => {
            // Exclude avatar Preview Audio
            if (audio.id === 'avatarPreviewAudio') return;
            const audioTrack = audio.srcObject?.getAudioTracks()[0];
            if (audioTrack) {
                audioStream.addTrack(audioTrack);
            }
        });
        // Also include the local microphone track so solo recordings have audio
        if (this.localAudioStream) {
            const micTrack = this.localAudioStream.getAudioTracks()[0];
            if (micTrack) {
                audioStream.addTrack(micTrack);
            }
        }
        return audioStream;
    }

    // The recording mix is built at start: keep it in sync with participants who join later,
    // consumers re-created (mic change, screen audio, transport recovery) and local mic replacements.
    syncRecordingAudio() {
        if (!this.audioRecorder?.audioDestination) return;
        try {
            this.audioRecorder.syncTracks(this.getAudioStreamFromAudioElements().getAudioTracks());
        } catch (err) {
            console.warn('Recording audio sync failed', err);
        }
    }

    releaseRecordingAudioMixer() {
        if (!this.audioRecorder) return;
        try {
            this.audioRecorder.stopMixedAudioStream();
        } catch (err) {
            console.warn('Recording audio mixer release failed', err);
        }
        this.audioRecorder = null;
    }

    handleMediaRecorder() {
        if (this.mediaRecorder) {
            const session = {
                pending: true,
                uploadQueue: Promise.resolve(),
                uploadError: null,
                fileName: this.recServerFileName,
                token: this.recUploadToken,
            };
            session.promise = new Promise((resolve, reject) => {
                session.resolve = resolve;
                session.reject = reject;
            });
            session.promise.catch((error) => {
                this.handleRecordingError('Recording save failed: ' + error.message);
            });
            this._recordingSave = session;
            if (!this.recording.recSyncServerRecording) this.recServerFileName = this.getServerRecFileName();
            this.mediaRecorder.addEventListener('start', this.handleMediaRecorderStart);
            this.mediaRecorder.addEventListener('dataavailable', (evt) => this.handleMediaRecorderData(evt, session));
            this.mediaRecorder.addEventListener('stop', (evt) => this.handleMediaRecorderStop(evt, session));
            // Always pass a timeslice so the browser flushes encoded chunks periodically
            // instead of buffering the entire recording in renderer memory.
            // - Server sync: 4 s chunks → fewer HTTP POSTs to /recSync.
            // - Local blob: 1 s chunks → faster internal flush, lighter recorder buffer.
            try {
                this.recording.recSyncServerRecording
                    ? this.mediaRecorder.start(this.recSyncTime)
                    : this.mediaRecorder.start(1000);
            } catch (error) {
                session.pending = false;
                session.reject(error);
                this.mediaRecorder = null;
                this._isRecording = false;
                throw error;
            }
        }
    }

    generateUUIDv4() {
        return ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, (c) =>
            (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16)
        );
    }

    getServerRecFileName() {
        const recordingKey = this.sessionId;
        if (!recordingKey) throw new Error('No authorized recording reference');
        const dateTime = getDataTimeStringFormat();
        // Prefer the server-side session ID so recordings correlate with join/exit webhook
        // events for the same conference instance; fall back to a client UUID if unavailable.
        const uuid = this.sessionId || this.generateUUIDv4();
        return `Rec_${recordingKey}_${dateTime}_${uuid}.webm`;
    }

    handleMediaRecorderStart(evt) {
        console.log('MediaRecorder started: ', evt);
        rc.cleanLastRecordingInfo();
        rc.disableRecordingOptions();
        rc._recStartTs = performance.now();
    }

    handleMediaRecorderData(evt, session = this._recordingSave) {
        // console.log('MediaRecorder data: ', evt);
        if (evt.data && evt.data.size > 0) {
            if (this.recording.recSyncServerRecording) {
                // Serialize complete blobs as well as their chunks to preserve the encoded byte order.
                session.uploadQueue = session.uploadQueue
                    .then(() => {
                        if (!session.uploadError) return this.syncRecordingInCloud(evt.data, session);
                    })
                    .catch((error) => {
                        session.uploadError = error;
                        console.error('Recording upload failed:', error);
                        this.stopRecording();
                    });
            } else {
                recordedBlobs.push(evt.data);
            }
        }
    }

    async syncRecordingInCloud(data, session = this._recordingSave) {
        const arrayBuffer = await data.arrayBuffer();
        const chunkSize = this.recSyncChunkSize;
        const totalChunks = Math.ceil(arrayBuffer.byteLength / chunkSize);
        for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
            const chunk = arrayBuffer.slice(chunkIndex * chunkSize, (chunkIndex + 1) * chunkSize);
            try {
                const response = await axios.post(
                    `${this.recording.recSyncServerEndpoint}/recSync?fileName=` + session.fileName,
                    chunk,
                    {
                        headers: {
                            'Content-Type': 'application/octet-stream',
                            Authorization: `Bearer ${session.token}`,
                        },
                    }
                );
                console.log('Chunk synced successfully:', response.data);
            } catch (error) {
                let errorMessage = 'Recording stopped! ';
                if (error.response) {
                    errorMessage += error.response.data.message;
                    console.error('Error syncing chunk', {
                        status_code: error.response.status,
                        response_data: error.response.data,
                        response_headers: error.response.headers,
                    });
                } else if (error.request) {
                    console.error('Error syncing chunk: No response received', { request_details: error.request });
                } else {
                    errorMessage += error.message;
                    console.error('Error syncing chunk:', error.message);
                }
                userLog('warning', errorMessage, 'top-end', 3000);
                this.saveLastRecordingInfo('<br/><span class="red">' + errorMessage + '.</span>');
                throw error;
            }
        }
    }

    async handleMediaRecorderStop(evt, session = this._recordingSave) {
        try {
            console.log('MediaRecorder stopped: ', evt);
            this.stopRecording();
            await session.uploadQueue;
            if (session.uploadError) throw session.uploadError;

            // If cloud sync is enabled, patch duration on the server
            if (this.recording.recSyncServerRecording) {
                const durationMs = this._lastRecDurationMs;

                // Option S3: pass duration to your existing finalize endpoint (preferred if it uploads to S3)
                if (this.recording.recSyncServerToS3) {
                    await axios.post(`${this.recording.recSyncServerEndpoint}/recSyncFinalize`, null, {
                        params: { fileName: session.fileName, durationMs },
                        headers: { Authorization: `Bearer ${session.token}` },
                    });
                    console.log('Finalized (with duration fix) and uploaded to S3');
                    if (recShowInfo) userLog('success', 'Recording successfully uploaded to S3.', 'top-end', 3000);
                } else {
                    // Option Disk: if you don’t use S3 finalize, call a dedicated “fix” endpoint
                    await axios.post(`${this.recording.recSyncServerEndpoint}/recSyncFixWebm`, null, {
                        params: { fileName: session.fileName, durationMs },
                        headers: { Authorization: `Bearer ${session.token}` },
                    });
                    console.log('Server-side WEBM duration fixed for', session.fileName);
                }
                this.handleServerRecordingStop();
            } else {
                await this.handleLocalRecordingStop();
            }
            session.resolve();
        } catch (err) {
            session.reject(err);
        } finally {
            this._recStartTs = null;
            session.pending = false;
            this.disableRecordingOptions(false);
        }
    }

    async handleMediaRecorderStopOLD(evt) {
        try {
            console.log('MediaRecorder stopped: ', evt);
            rc.recording.recSyncServerRecording ? rc.handleServerRecordingStop() : rc.handleLocalRecordingStop();
            rc.disableRecordingOptions(false);

            // Only do this if cloud sync was enabled and upload to s3
            if (rc.recording.recSyncServerRecording && rc.recording.recSyncServerToS3) {
                try {
                    const response = await axios.post(
                        `${rc.recording.recSyncServerEndpoint}/recSyncFinalize?fileName=` + rc.recServerFileName
                    );
                    console.log('Finalized and uploaded to S3:', response.data);
                    userLog('success', 'Recording successfully uploaded to S3.', 'top-end', 3000);
                } catch (error) {
                    let errorMessage = 'Finalization failed! ';
                    if (error.response) {
                        errorMessage += error.response.data?.message || 'Server error';
                        console.error('Finalization error response:', error.response);
                    } else if (error.request) {
                        errorMessage += 'No response from server';
                        console.error('Finalization error: No response', error.request);
                    } else {
                        errorMessage += error.message;
                        console.error('Finalization error:', error.message);
                    }
                    userLog('warning', errorMessage, 'top-end', 3000);
                }
            }
        } catch (err) {
            console.error('Recording save failed', err);
        }
    }

    disableRecordingOptions(disabled = true) {
        recordingTypeSelect.disabled = disabled;
        switchServerRecording.disabled = disabled;
        switchHostOnlyRecording.disabled = disabled;
    }

    getWebmFixerFn() {
        const fn = window.FixWebmDuration;
        return typeof fn === 'function' ? fn : null;
    }

    async handleLocalRecordingStop() {
        console.log('MediaRecorder Blobs: ', recordedBlobs);
        if (!recordedBlobs.length) throw new Error('No data was recorded');

        const dateTime = getDataTimeString();
        const type = recordedBlobs[0].type.includes('mp4') ? 'mp4' : 'webm';
        const rawBlob = new Blob(recordedBlobs, { type: 'video/' + type });
        const recFileName = `Rec_${dateTime}.${type}`;
        const currentDevice = this.isMobileDevice ? 'MOBILE' : 'PC';
        const blobFileSize = bytesToSize(rawBlob.size);
        const recTimeText = this._lastRecTimeText || '0s';
        const recType = 'Locally';
        const recordingInfo = `
        <br/><br/>
        <ul>
            <li>Stored: ${recType}</li>
            <li>Time: ${recTimeText}</li>
            <li>File: ${recFileName}</li>
            <li>Codecs: ${recCodecs}</li>
            <li>Size: ${blobFileSize}</li>
        </ul>
        <br/>
        `;
        const recordingMsg = `Please wait to be processed, then will be downloaded to your ${currentDevice} device.`;

        this.saveLastRecordingInfo(recordingInfo);
        this.showRecordingInfo(recType, recordingInfo, recordingMsg);

        // Fix WebM duration to make it seekable
        const fixWebmDuration = async (blob) => {
            if (type !== 'webm') return blob;
            try {
                const fix = this.getWebmFixerFn();
                const durationMs = this._recStartTs ? performance.now() - this._recStartTs : undefined;
                const fixed = await fix(blob, durationMs);
                return fixed || blob;
            } catch (e) {
                console.warn('WEBM duration fix failed, saving original blob:', e);
                return blob;
            } finally {
                this._recStartTs = null;
            }
        };

        const finalBlob = await fixWebmDuration(rawBlob);
        await this.saveRecordingInLocalDevice(finalBlob, recFileName);
    }

    handleServerRecordingStop() {
        console.log('MediaRecorder Stop');
        const recTimeText = this._lastRecTimeText || '0s';
        const recType = 'Server';
        const recordingInfo = `
        <br/><br/>
        <ul>
            <li>Stored: ${recType}</li>
            <li>Time: ${recTimeText}</li>
            <li>File: ${this.recServerFileName}</li>
            <li>Codecs: ${recCodecs}</li>
        </ul>
        <br/>
        `;
        this.saveLastRecordingInfo(recordingInfo);
        this.showRecordingInfo(recType, recordingInfo);
    }

    saveLastRecordingInfo(recordingInfo) {
        const lastRecordingInfo = document.getElementById('lastRecordingInfo');
        lastRecordingInfo.style.color = '#FFFFFF';
        lastRecordingInfo.innerHTML = renderRoomTemplate('lastRecordingInfoTemplate', {
            html: {
                recordingInfo,
            },
        });
        show(lastRecordingInfo);
    }

    cleanLastRecordingInfo() {
        const lastRecordingInfo = document.getElementById('lastRecordingInfo');
        lastRecordingInfo.innerHTML = '';
        hide(lastRecordingInfo);
    }

    showRecordingInfo(recType, recordingInfo, recordingMsg = '') {
        if (!recShowInfo) return;
        if (window.localStorage.isReconnected === 'false') {
            Swal.fire({
                background: swalBackground,
                position: 'center',
                title: 'Recording',
                html: renderRoomTemplate('popupRecordingInfoTemplate', {
                    text: {
                        indicator: '🔴',
                        recType: recType,
                        recordingMsg: recordingMsg,
                    },
                    html: {
                        recordingInfo: recordingInfo,
                    },
                }),
                showClass: { popup: 'animate__animated animate__fadeInDown' },
                hideClass: { popup: 'animate__animated animate__fadeOutUp' },
            });
        }
    }

    async saveRecordingInLocalDevice(blob, recFileName) {
        console.log('MediaRecorder Download Blobs');
        const url = window.URL.createObjectURL(blob);

        const downloadLink = document.createElement('a');
        downloadLink.style.display = 'none';
        downloadLink.href = url;
        downloadLink.download = recFileName;
        document.body.appendChild(downloadLink);
        try {
            if (this.isMobileDevice) {
                // Mobile browsers may require a fresh gesture and an interactive save/share sheet.
                downloadLink.target = '_blank';
                downloadLink.rel = 'noopener';
                this._recordingSave.awaitingDownload = true;
                let downloadRequested = false;
                const leavingRoom = isLeavingRoom || this._forcedExitPending;
                const result = await Swal.fire({
                    background: swalBackground,
                    title: 'Recording',
                    text: leavingRoom
                        ? 'Download your recording, finish saving it, then continue leaving.'
                        : 'Tap Download recording and save the file on your device, then tap Done saving. The meeting will stay open until you are done.',
                    confirmButtonText: 'Download recording',
                    denyButtonText: leavingRoom ? 'Continue leaving' : 'Done saving',
                    showDenyButton: true,
                    allowOutsideClick: false,
                    allowEscapeKey: false,
                    preConfirm: () => {
                        try {
                            downloadLink.click();
                            downloadRequested = true;
                        } catch (error) {
                            console.error('Recording download failed:', error);
                            Swal.showValidationMessage('Recording download failed. Please try again.');
                        }
                        return false;
                    },
                    preDeny: () => {
                        if (downloadRequested) return true;
                        Swal.showValidationMessage('Please download the recording before continuing.');
                        return false;
                    },
                });
                if (!result.isDenied) throw new Error('Recording download was not confirmed');
            } else {
                downloadLink.click();
                await new Promise((resolve) => setTimeout(resolve, 100));
            }
        } finally {
            if (this._recordingSave) this._recordingSave.awaitingDownload = false;
            try {
                document.body.removeChild(downloadLink);
            } finally {
                window.URL.revokeObjectURL(url);
            }
        }
        console.log(`🔴 Recording FILE: ${recFileName} done 👍`);
        recordedBlobs = [];
    }

    pauseRecording() {
        if (this.mediaRecorder) {
            this._isRecording = false;
            this.mediaRecorder.pause();
            this.event(_EVENTS.pauseRec);
            this.recordingAction('Pause recording');
        }
    }

    resumeRecording() {
        if (this.mediaRecorder) {
            this._isRecording = true;
            this.mediaRecorder.resume();
            this.event(_EVENTS.resumeRec);
            this.recordingAction('Resume recording');
        }
    }

    stopRecording() {
        this._recordingStartGeneration = (this._recordingStartGeneration || 0) + 1;
        if (this.mediaRecorder) {
            this.toggleVideoAudioTabs(false);
            // Capture the elapsed time text BEFORE stopRec event resets it to '0s'
            const recTimeEl = document.getElementById('recordingStatus');
            this._lastRecTimeText = recTimeEl ? recTimeEl.innerText : '0s';
            this._lastRecDurationMs = this._recStartTs ? Math.round(performance.now() - this._recStartTs) : undefined;
            this._isRecording = false;
            if (this.mediaRecorder.state !== 'inactive') this.mediaRecorder.stop();
            this.mediaRecorder = null;
            if (this.recScreenStream) {
                this.recScreenStream.getTracks().forEach((track) => {
                    if (track.kind === 'video') track.stop();
                });
            }
            // Stop system/tab audio capture and its mixer, if used
            if (this.recScreenAudioTracks.length) {
                this.recScreenAudioTracks.forEach((track) => track.stop());
                this.recScreenAudioTracks = [];
            }
            if (this.screenAudioRecorder) {
                this.screenAudioRecorder.stopMixedAudioStream();
                this.screenAudioRecorder = null;
            }
            if (this.isMobileDevice) this.getId('swapCameraButton').className = '';
            this.event(_EVENTS.stopRec);
            this.releaseRecordingAudioMixer();
            this.recordingAction(enums.recording.stop);
            this.sound('recStop');
        }
        return this._recordingSave?.promise;
    }

    recordingAction(action) {
        if (!this.thereAreParticipants()) return;
        this.socket.emit('recordingAction', {
            peer_name: this.peer_name,
            peer_id: this.peer_id,
            action: action,
        });
    }

    handleRecordingAction(data) {
        console.log('Handle recording action', data);

        const { peer_name, peer_avatar, peer_id, action } = data;

        const recAction = {
            side: 'left',
            img: this.leftMsgAvatar,
            peer_name: peer_name,
            peer_avatar: peer_avatar,
            peer_id: peer_id,
            peer_msg: `🔴 ${action}`,
            to_peer_id: 'all',
            to_peer_name: 'all',
        };
        this.showMessage(recAction, false);

        const recData = {
            type: 'recording',
            action: action,
            peer_name: peer_name,
        };

        this.msgHTML(
            recData,
            null,
            image.recording,
            null,
            `${icons.user} ${peer_name}
            <br /><br />
            <span>🔴 ${action}</span>
            <br />`
        );
    }

    saveRecording(reason) {
        if (this._isRecording || this.hasActiveRecorder()) {
            console.log(`Save recording: ${reason}`);
            return this.stopRecording();
        }
        return this._recordingSave?.promise;
    }

    // ####################################################
    // ACTIVE ROOMS
    // ####################################################

    showActiveRooms() {
        openURL('/activeRooms', true);
    }

    // ####################################################
    // FILE SHARING
    // ####################################################

    handleSF(uid, peer_name, peer_id) {
        let btnSf = this.getId(uid);
        if (btnSf) {
            btnSf.addEventListener('click', () => {
                this.selectFileToShare(peer_id, false, peer_name);
            });
        }
    }

    handleDD(uid, peer_id, itsMe = false) {
        if (!BUTTONS.settings.fileSharing) return;
        let videoPlayer = this.getId(uid);
        if (videoPlayer) {
            videoPlayer.addEventListener('dragover', function (e) {
                e.preventDefault();
                e.stopPropagation();
                e.target.parentElement.style.outline = `2px dashed var(--dd-color)`;
            });

            videoPlayer.addEventListener('dragleave', function (e) {
                e.preventDefault();
                e.stopPropagation();
                e.target.parentElement.style.outline = 'none';
            });

            videoPlayer.addEventListener('drop', function (e) {
                e.preventDefault();
                e.stopPropagation();
                e.target.parentElement.style.outline = 'none';
                if (itsMe) {
                    return userLog('warning', 'You cannot send files to yourself.', 'top-end');
                }
                if (this.sendInProgress) {
                    return userLog('warning', 'Please wait for the previous file to be sent.', 'top-end');
                }
                if (e.dataTransfer.items && e.dataTransfer.items.length > 1) {
                    return userLog('warning', 'Please drag and drop a single file.', 'top-end');
                }
                if (e.dataTransfer.items) {
                    let item = e.dataTransfer.items[0].webkitGetAsEntry();
                    console.log('Drag and drop', item);
                    if (item.isDirectory) {
                        return userLog('warning', 'Please drag and drop a single file not a folder.', 'top-end');
                    }
                    var file = e.dataTransfer.items[0].getAsFile();
                    const peerNameEl = rc.getId(peer_id + '__name');
                    const peerName = peerNameEl ? peerNameEl.innerText : 'all';
                    rc.sendFileInformations(file, peer_id, false, peerName);
                } else {
                    const peerNameEl = rc.getId(peer_id + '__name');
                    const peerName = peerNameEl ? peerNameEl.innerText : 'all';
                    rc.sendFileInformations(e.dataTransfer.files[0], peer_id, false, peerName);
                }
            });
        }
    }

    formatAcceptedFileTypes(accept = '*') {
        // Native (human) translation for dynamically-built strings; falls back to English when inactive.
        const t = (s) => (window.i18n && typeof window.i18n.t === 'function' ? window.i18n.t(s) : s);

        if (!accept || accept === '*') {
            return t('any file type');
        }

        return accept
            .split(',')
            .map((type) => type.trim())
            .filter(Boolean)
            .map((type) => {
                if (type === '*') return t('any file');
                if (type.endsWith('/*')) return `${type.slice(0, -2).toUpperCase()} ${t('files')}`;
                if (type.startsWith('.')) return `${type.slice(1).toUpperCase()} ${t('files')}`;
                if (type.includes('/')) return type.split('/')[1].toUpperCase();
                return type.toUpperCase();
            })
            .join(', ');
    }

    async openFilePickerModal({ title = 'Share file', accept = '*', confirmButtonText = 'Send', imageUrl } = {}) {
        // Native (human) translation for dynamically-set strings; falls back to English when inactive.
        const t = (s) => (window.i18n && typeof window.i18n.t === 'function' ? window.i18n.t(s) : s);

        const acceptedFileTypes = this.formatAcceptedFileTypes(accept);
        const helperText = `${t('Accepted:')} ${acceptedFileTypes}`;
        const emptyStateTitle = t('Drag and drop a file');
        const emptyStateSubtitle = t('or click to browse from your device');
        let selectedFile = null;

        const result = await Swal.fire({
            allowOutsideClick: false,
            background: swalBackground,
            position: 'center',
            title,
            input: 'file',
            html: renderRoomTemplate('popupMirotalkFilePickerTemplate', {
                text: {
                    emptyStateTitle,
                    emptyStateSubtitle,
                    helperText,
                },
            }),
            inputAttributes: {
                accept,
                'aria-label': title,
            },
            customClass: {
                htmlContainer: 'mirotalk-file-picker-html',
            },
            didOpen: () => {
                const input = Swal.getInput();
                const confirmButton = Swal.getConfirmButton();
                const dropzone = document.getElementById('mirotalkFileDropzone');
                const dropzoneTitle = document.getElementById('mirotalkFileDropzoneTitle');
                const dropzoneSubtitle = document.getElementById('mirotalkFileDropzoneSubtitle');
                const browseBtn = document.getElementById('mirotalkFileBrowseBtn');
                const preview = document.getElementById('mirotalkFilePreview');
                const fileName = document.getElementById('mirotalkFileName');
                const fileDetails = document.getElementById('mirotalkFileDetails');
                const removeBtn = document.getElementById('mirotalkFileRemoveBtn');

                if (!input || !dropzone || !confirmButton) return;

                input.classList.add('mirotalk-hidden-file-input');
                confirmButton.disabled = true;

                const resetSelection = () => {
                    selectedFile = null;
                    input.value = '';
                    preview.hidden = true;
                    dropzone.classList.remove('has-file', 'is-dragover');
                    dropzoneTitle.textContent = emptyStateTitle;
                    dropzoneSubtitle.textContent = emptyStateSubtitle;
                    browseBtn.textContent = t('Browse files');
                    fileName.textContent = t('No file selected');
                    fileDetails.textContent = '';
                    confirmButton.disabled = true;
                    Swal.resetValidationMessage();
                };

                const applySelection = (file) => {
                    if (!file) {
                        resetSelection();
                        return;
                    }

                    if (file.size <= 0) {
                        resetSelection();
                        return Swal.showValidationMessage(t('The selected file is empty.'));
                    }

                    selectedFile = file;
                    fileName.textContent = file.name;
                    fileDetails.textContent = `${this.bytesToSize(file.size)}${file.type ? ` • ${file.type}` : ''}`;
                    preview.hidden = false;
                    dropzone.classList.add('has-file');
                    dropzone.classList.remove('is-dragover');
                    dropzoneTitle.textContent = t('File ready');
                    dropzoneSubtitle.textContent = t('Drop another file here or browse to replace it');
                    browseBtn.textContent = t('Browse another file');
                    Swal.resetValidationMessage();
                    confirmButton.disabled = false;
                };

                const openSystemPicker = (event) => {
                    if (event) {
                        event.preventDefault();
                        event.stopPropagation();
                    }
                    input.click();
                };

                const handleDragState = (event, isDragOver) => {
                    event.preventDefault();
                    event.stopPropagation();
                    dropzone.classList.toggle('is-dragover', isDragOver);
                    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
                };

                browseBtn.addEventListener('click', openSystemPicker);
                dropzone.addEventListener('click', openSystemPicker);
                removeBtn.addEventListener('click', (event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    resetSelection();
                });

                input.addEventListener('change', () => {
                    applySelection(input.files && input.files.length ? input.files[0] : null);
                });

                dropzone.addEventListener('dragenter', (event) => handleDragState(event, true));
                dropzone.addEventListener('dragover', (event) => handleDragState(event, true));
                dropzone.addEventListener('dragleave', (event) => {
                    if (event.target === dropzone) {
                        handleDragState(event, false);
                    }
                });
                dropzone.addEventListener('drop', (event) => {
                    handleDragState(event, false);

                    const transfer = event.dataTransfer;
                    if (!transfer) return;

                    if (transfer.items && transfer.items.length > 1) {
                        resetSelection();
                        return Swal.showValidationMessage(t('Please choose a single file.'));
                    }

                    const item = transfer.items && transfer.items.length ? transfer.items[0] : null;
                    const entry = item && typeof item.webkitGetAsEntry === 'function' ? item.webkitGetAsEntry() : null;

                    if (entry && entry.isDirectory) {
                        resetSelection();
                        return Swal.showValidationMessage(t('Folders are not supported.'));
                    }

                    if (item && item.kind && item.kind !== 'file') {
                        resetSelection();
                        return Swal.showValidationMessage(t('Only files can be uploaded here.'));
                    }

                    const file = item && typeof item.getAsFile === 'function' ? item.getAsFile() : transfer.files[0];

                    if (!file) {
                        resetSelection();
                        return Swal.showValidationMessage(t('Could not read the selected file.'));
                    }

                    applySelection(file);
                });
            },
            showCancelButton: true,
            confirmButtonText,
            cancelButtonText: 'Cancel',
            preConfirm: () => {
                if (!selectedFile) {
                    Swal.showValidationMessage(t('Choose a file before continuing.'));
                    return false;
                }
                return selectedFile;
            },
            ...(imageUrl
                ? {
                      imageAlt: 'Shared file',
                      imageUrl,
                  }
                : {}),
            showClass: { popup: 'animate__animated animate__fadeInDown' },
            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
        });

        return result.isConfirmed ? result.value : null;
    }

    async selectFileToShare(peer_id, broadcast = false, peer_name = 'all') {
        if (!BUTTONS.settings.fileSharing) return;
        this.sound('open');

        const file = await this.openFilePickerModal({
            title: 'Share file',
            accept: this.fileSharingInput,
            confirmButtonText: 'Send',
        });

        if (file) {
            this.sendFileInformations(file, peer_id, broadcast, peer_name);
        }
    }

    sendFileInformations(file, peer_id, broadcast = false, peer_name = 'all') {
        if (!BUTTONS.settings.fileSharing) return;
        if (this.isFileReaderRunning()) {
            return this.userLog('warning', 'File transfer in progress. Please wait until it completes', 'top-end');
        }
        this.fileToSend = file;
        //
        if (this.fileToSend && this.fileToSend.size > 0) {
            if (!this.thereAreParticipants()) {
                return userLog('info', 'No participants detected', 'top-end');
            }
            // prevent XSS injection
            if (this.isHtml(this.fileToSend.name) || !this.isValidFileName(this.fileToSend.name))
                return userLog('warning', 'Invalid file name!', 'top-end', 5000);

            const isPrivate = !broadcast && peer_id !== 'all' && peer_id !== this.peer_id;
            const toId = isPrivate ? peer_id : 'all';
            const toName = isPrivate ? peer_name : 'all';

            const fileInfo = {
                peer_id: peer_id,
                sender_id: this.peer_id,
                broadcast: broadcast,
                peer_name: this.peer_name,
                peer_avatar: this.peer_avatar,
                fileName: this.fileToSend.name,
                fileSize: this.fileToSend.size,
                fileType: this.fileToSend.type,
            };
            this.setMsgAvatar('left', this.peer_name, this.peer_avatar);
            this.appendMessage(
                'left',
                this.leftMsgAvatar,
                this.peer_name,
                this.peer_id,
                `${icons.fileSend} File send:<br>Name: ${this.fileToSend.name}<br>Size: ${this.bytesToSize(this.fileToSend.size)}`,
                toId,
                toName
            );
            // send some metadata about our file to peers in the room
            this.socket.emit('fileInfo', fileInfo);
            setTimeout(() => {
                this.sendFileData(peer_id, broadcast);
            }, 1000);
        } else {
            userLog('error', 'File not selected or empty.', 'top-end');
        }
    }

    handleFileInfo(data) {
        this.incomingFileInfo = data;
        this.incomingFileData = [];
        this.receiveBuffer = [];
        this.receivedSize = 0;
        let fileToReceiveInfo =
            ' From: ' +
            this.incomingFileInfo.peer_name +
            html.newline +
            ' Incoming file: ' +
            this.incomingFileInfo.fileName +
            html.newline +
            ' File type: ' +
            this.incomingFileInfo.fileType +
            html.newline +
            ' File size: ' +
            this.bytesToSize(this.incomingFileInfo.fileSize);
        const isPrivateFile = !this.incomingFileInfo.broadcast;
        const fileSenderId = this.incomingFileInfo.sender_id;
        const fileToId = isPrivateFile ? fileSenderId : 'all';
        const fileToName = isPrivateFile ? this.incomingFileInfo.peer_name : 'all';

        this.setMsgAvatar('right', this.incomingFileInfo.peer_name, this.incomingFileInfo.peer_avatar);
        this.appendMessage(
            'right',
            this.rightMsgAvatar,
            this.incomingFileInfo.peer_name,
            fileSenderId,
            `${icons.fileReceive} File receive:<br>From: ${this.incomingFileInfo.peer_name}<br>Name: ${this.incomingFileInfo.fileName}<br>Size: ${this.bytesToSize(this.incomingFileInfo.fileSize)}`,
            fileToId,
            fileToName
        );
        receiveFileInfo.innerText = fileToReceiveInfo;
        receiveFileDiv.style.display = 'block';
        receiveProgress.max = this.incomingFileInfo.fileSize;
        this.userLog('info', fileToReceiveInfo, 'top-end');
        this.receiveInProgress = true;
    }

    sendFileData(peer_id, broadcast) {
        if (!BUTTONS.settings.fileSharing) return;
        console.log('Send file ', {
            name: this.fileToSend.name,
            size: this.bytesToSize(this.fileToSend.size),
            type: this.fileToSend.type,
        });

        this.sendInProgress = true;

        sendFileInfo.innerText =
            'File name: ' +
            this.fileToSend.name +
            html.newline +
            'File type: ' +
            this.fileToSend.type +
            html.newline +
            'File size: ' +
            this.bytesToSize(this.fileToSend.size) +
            html.newline;

        sendFileDiv.style.display = 'block';
        sendProgress.max = this.fileToSend.size;

        this.fileReader = new FileReader();
        let offset = 0;

        this.fileReader.addEventListener('error', (err) => console.error('fileReader error', err));
        this.fileReader.addEventListener('abort', (e) => console.log('fileReader aborted', e));
        this.fileReader.addEventListener('load', (e) => {
            if (!this.sendInProgress) return;

            let data = {
                peer_id: peer_id,
                broadcast: broadcast,
                fileData: e.target.result,
            };
            this.sendFSData(data);
            offset += data.fileData.byteLength;

            sendProgress.value = offset;
            sendFilePercentage.innerText = 'Send progress: ' + ((offset / this.fileToSend.size) * 100).toFixed(2) + '%';

            // send file completed
            if (offset === this.fileToSend.size) {
                this.sendInProgress = false;
                sendFileDiv.style.display = 'none';
                userLog('success', 'The file ' + this.fileToSend.name + ' was sent successfully.', 'top-end');
            }

            if (offset < this.fileToSend.size) readSlice(offset);
        });
        const readSlice = (o) => {
            const slice = this.fileToSend.slice(offset, o + this.chunkSize);
            this.fileReader.readAsArrayBuffer(slice);
        };
        readSlice(0);
    }

    sendFSData(data) {
        if (data) this.socket.emit('file', data);
    }

    abortFileTransfer() {
        if (this.isFileReaderRunning()) {
            this.fileReader.abort();
            sendFileDiv.style.display = 'none';
            this.sendInProgress = false;
            this.socket.emit('fileAbort', {
                peer_name: this.peer_name,
            });
        }
    }

    abortReceiveFileTransfer() {
        const data = { peer_id: this.incomingFileInfo?.sender_id, peer_name: this.peer_name };
        this.socket.emit('receiveFileAbort', data);
        this.handleFileAbort(data);
    }

    hideFileTransfer() {
        receiveFileDiv.style.display = 'none';
    }

    isFileReaderRunning() {
        return this.fileReader && this.fileReader.readyState === 1;
    }

    handleReceiveFileAbort(data) {
        if (this.isFileReaderRunning()) {
            this.userLog('info', data.peer_name + ' ⚠️ aborted file transfer', 'top-end');
            this.fileReader.abort();
            sendFileDiv.style.display = 'none';
            this.sendInProgress = false;
        } else {
            this.handleFileAbort(data);
        }
    }

    handleFileAbort(data) {
        this.receiveBuffer = [];
        this.incomingFileData = [];
        this.receivedSize = 0;
        this.receiveInProgress = false;
        receiveFileDiv.style.display = 'none';
        console.log(data.peer_name + ' aborted the file transfer');
        this.userLog('info', data.peer_name + ' ⚠️ aborted the file transfer', 'top-end');
    }

    handleFile(data) {
        if (!this.receiveInProgress) return;
        this.receiveBuffer.push(data.fileData);
        this.receivedSize += data.fileData.byteLength;
        receiveProgress.value = this.receivedSize;
        receiveFilePercentage.innerText =
            'Receive progress: ' + ((this.receivedSize / this.incomingFileInfo.fileSize) * 100).toFixed(2) + '%';
        if (this.receivedSize === this.incomingFileInfo.fileSize) {
            receiveFileDiv.style.display = 'none';
            this.incomingFileData = this.receiveBuffer;
            this.receiveBuffer = [];
            this.endFileDownload();
        }
    }

    endFileDownload() {
        this.sound('download');

        // save received file into Blob
        const blob = new Blob(this.incomingFileData);
        const file = this.incomingFileInfo.fileName;

        this.incomingFileData = [];

        // if file is image, show the preview
        if (isImageURL(this.incomingFileInfo.fileName)) {
            const reader = new FileReader();
            reader.onload = (e) => {
                Swal.fire({
                    allowOutsideClick: false,
                    background: swalBackground,
                    position: 'center',
                    title: 'Received file',
                    text: this.incomingFileInfo.fileName + ' size ' + this.bytesToSize(this.incomingFileInfo.fileSize),
                    imageUrl: e.target.result,
                    imageAlt: 'Shared image',
                    customClass: { popup: 'received-image-preview' },
                    showCancelButton: true,
                    confirmButtonText: `Save`,
                    cancelButtonText: 'Cancel',
                    showClass: { popup: 'animate__animated animate__fadeInDown' },
                    hideClass: { popup: 'animate__animated animate__fadeOutUp' },
                }).then((result) => {
                    if (result.isConfirmed) this.saveBlobToFile(blob, file);
                });
            };
            // blob where is stored downloaded file
            reader.readAsDataURL(blob);
        } else {
            // not img file
            Swal.fire({
                allowOutsideClick: false,
                background: swalBackground,
                position: 'center',
                title: 'Received file',
                text: this.incomingFileInfo.fileName + ' size ' + this.bytesToSize(this.incomingFileInfo.fileSize),
                showCancelButton: true,
                confirmButtonText: `Save`,
                cancelButtonText: 'Cancel',
                showClass: { popup: 'animate__animated animate__fadeInDown' },
                hideClass: { popup: 'animate__animated animate__fadeOutUp' },
            }).then((result) => {
                if (result.isConfirmed) this.saveBlobToFile(blob, file);
            });
        }
    }

    saveBlobToFile(blob, file) {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = file;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        }, 100);
    }

    bytesToSize(bytes) {
        let sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        if (bytes == 0) return '0 Byte';
        let i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)));
        return Math.round(bytes / Math.pow(1024, i), 2) + ' ' + sizes[i];
    }

    toHtmlJson(obj) {
        return '<pre>' + JSON.stringify(obj, null, 4) + '</pre>';
    }

    isValidFileName(fileName) {
        const invalidChars = /[\\\/\?\*\|:"<>]/;
        return !invalidChars.test(fileName);
    }

    // ####################################################
    // SHARE VIDEO YOUTUBE - MP4 - WEBM - OGG or AUDIO mp3
    // ####################################################

    handleSV(uid, peer_name, peer_id) {
        let btnSv = this.getId(uid);
        if (btnSv) {
            btnSv.addEventListener('click', () => {
                this.shareVideo(peer_id, peer_name);
            });
        }
    }

    shareVideo(peer_id = 'all', peer_name = 'all') {
        if (this._moderator.media_cant_sharing) {
            return userLog('warning', 'The moderator does not allow you to share any media', 'top-end', 6000);
        }

        this.sound('open');

        Swal.fire({
            background: swalBackground,
            position: 'center',
            imageUrl: image.videoShare,
            title: 'Share a Video or Audio',
            text: 'Paste a Video or Audio URL',
            input: 'text',
            showCancelButton: true,
            confirmButtonText: `Share`,
            showClass: { popup: 'animate__animated animate__fadeInDown' },
            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
        }).then((result) => {
            if (result.value) {
                this.shareVideoUrl(result.value, peer_id, peer_name);
            }
        });

        // Take URL from clipboard ex:
        // https://www.youtube.com/watch?v=1ZYbU82GVz4

        navigator.clipboard
            .readText()
            .then((clipboardText) => {
                if (!clipboardText) return false;
                const sanitizedText = filterXSS(clipboardText);
                const inputElement = Swal.getInput();
                if (this.isVideoTypeSupported(sanitizedText) && inputElement) {
                    inputElement.value = sanitizedText;
                }
                return false;
            })
            .catch(() => {
                return false;
            });
    }

    prefillShareMediaUrlFromClipboard() {
        if (shareMediaUrlInput.value.trim() || !navigator.clipboard?.readText) return;
        navigator.clipboard
            .readText()
            .then((clipboardText) => {
                if (!clipboardText) return;
                const sanitizedText = filterXSS(clipboardText.trim());
                if (this.isVideoTypeSupported(sanitizedText)) shareMediaUrlInput.value = sanitizedText;
            })
            .catch(() => {});
    }

    shareVideoFromSettings() {
        if (this._moderator.media_cant_sharing) {
            return userLog('warning', 'The moderator does not allow you to share any media', 'top-end', 6000);
        }
        const mediaUrl = shareMediaUrlInput.value.trim();
        if (!mediaUrl) return userLog('warning', 'Please paste a Video or audio URL to share');
        if (this.shareVideoUrl(mediaUrl, 'all')) shareMediaUrlInput.value = '';
    }

    shareVideoUrl(url, peer_id = 'all', peer_name = 'all') {
        const mediaUrl = filterXSS(url.trim());
        if (!mediaUrl) return false;
        if (!this.isLocalMediaURL(mediaUrl)) {
            this.userLog('warning', 'Only media hosted on this site can be shared', 'top-end', 6000);
            return false;
        }
        // if (!this.thereAreParticipants()) {
        //     return userLog('info', 'No participants detected', 'top-end');
        // }
        if (!this.isVideoTypeSupported(mediaUrl)) {
            userLog('warning', 'Something wrong, try with another Video or audio URL');
            return false;
        }
        const is_youtube = this.getVideoType(mediaUrl) == 'na';
        const video_url = is_youtube ? this.getYoutubeEmbed(mediaUrl) : mediaUrl;
        if (!video_url) {
            this.userLog('error', 'Not valid video URL', 'top-end', 6000);
            return false;
        }
        const data = {
            peer_id: peer_id,
            peer_name: this.peer_name,
            video_url: video_url,
            is_youtube: is_youtube,
            action: 'open',
        };
        console.log('Video URL: ', video_url, peer_name);
        this.socket.emit('shareVideoAction', data);
        this.openVideo(data);
        return true;
    }

    getVideoType(input) {
        try {
            const path = new URL(input, window.location.origin).pathname.toLowerCase();
            if (path.endsWith('.mp4')) return 'video/mp4';
            if (path.endsWith('.mp3')) return 'audio/mpeg';
            if (path.endsWith('.webm')) return 'video/webm';
            if (path.endsWith('.ogg')) return 'video/ogg';
        } catch {}
        return 'na';
    }

    isLocalMediaURL(input) {
        try {
            const url = new URL(input, window.location.origin);
            return url.origin === window.location.origin && ['http:', 'https:'].includes(url.protocol);
        } catch (_) {
            return false;
        }
    }

    isVideoTypeSupported(url) {
        return this.isLocalMediaURL(url) && this.getVideoType(url) !== 'na';
    }

    getYoutubeEmbed(url) {
        let regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
        let match = url.match(regExp);
        return match && match[7].length == 11 ? 'https://www.youtube.com/embed/' + match[7] + '?autoplay=1' : false;
    }

    shareVideoAction(data) {
        const { peer_name, action } = data;

        switch (action) {
            case 'open':
                this.userLog('info', `${peer_name} ${icons.youtube} opened the video`, 'top-end');
                this.openVideo(data);
                break;
            case 'close':
                this.userLog('info', `${peer_name} ${icons.youtube} closed the video`, 'top-end');
                this.closeVideo();
                break;
            default:
                break;
        }
    }

    openVideo(data) {
        // Check received socket messages as well as the local sharing form.
        if (!data || !this.isVideoTypeSupported(data.video_url) || data.is_youtube) return;
        let d, vb, e, video, pn, fsBtn;
        let peer_name = data.peer_name;
        let video_url = data.video_url;
        let is_youtube = data.is_youtube;
        let video_type = this.getVideoType(video_url);
        const audioShare = video_type === 'audio/mpeg';
        this.closeVideo();
        show(videoCloseBtn);
        d = document.createElement('div');
        d.className = 'Camera';
        d.id = '__shareVideo';
        vb = document.createElement('div');
        vb.setAttribute('id', '__videoBar');
        vb.className = 'videoMenuBarShare fadein';
        e = this.createButton('__videoExit', 'fas fa-times');
        e.type = 'button';
        e.setAttribute('aria-label', window.i18n?.t('Close video player', 'buttons') || 'Close video player');
        pn = this.createButton('__pinUnpin', html.pin);
        fsBtn = this.createButton('__videoFS', html.fullScreen);

        if (is_youtube) {
            video = document.createElement('iframe');
            video.setAttribute('title', peer_name);
            video.setAttribute(
                'allow',
                'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'
            );
            video.setAttribute('frameborder', '0');
            video.setAttribute('allowfullscreen', true);

            // Safari on Mobile needs user interaction to unmute video
            if (this.isMobileSafari) {
                Swal.fire({
                    allowOutsideClick: false,
                    allowEscapeKey: false,
                    background: swalBackground,
                    position: 'center',
                    imageUrl: image.videoShare,
                    title: 'Unmute Video',
                    text: 'Tap the button below to unmute and play the video with sound.',
                    confirmButtonText: 'Unmute',
                    didOpen: () => {
                        const unmuteButton = Swal.getConfirmButton();
                        if (unmuteButton) unmuteButton.focus();
                    },
                }).then((result) => {
                    if (result.isConfirmed) {
                        if (video && video.contentWindow) {
                            video.contentWindow.postMessage('{"event":"command","func":"unMute","args":""}', '*');
                            video.contentWindow.postMessage('{"event":"command","func":"playVideo","args":""}', '*');
                        }
                    }
                });
            }
        } else {
            video = document.createElement(audioShare ? 'audio' : 'video');
            video.type = video_type;
            video.autoplay = true;
            video.controls = true;
            video.preload = 'metadata';
            if (audioShare) {
                const poster = document.createElement('img');
                poster.src = image.audio;
                poster.alt = '';
                poster.className = 'shared-media-poster';
                d.appendChild(poster);
                video.className = 'shared-media-audio';
            } else {
                video.playsInline = true;
                video.setAttribute('playsinline', '');
                video.setAttribute('webkit-playsinline', '');
            }
        }
        video.setAttribute('id', '__videoShare');
        video.setAttribute('src', video_url);
        if (!audioShare) {
            video.setAttribute('width', '100%');
            video.setAttribute('height', '100%');
        }
        vb.appendChild(e);
        BUTTONS.videoShare.fullScreenButton && !audioShare && vb.appendChild(fsBtn);
        if (BUTTONS.videoShare.pinVideoButton) this.appendPinButton(vb, pn);
        d.appendChild(video);
        d.appendChild(vb);
        this.videoMediaContainer.appendChild(d);

        if (!audioShare) this.bindSharedMediaFullscreen(d, video, fsBtn);

        const exitVideoBtn = this.getId(e.id);
        exitVideoBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (this._moderator.media_cant_sharing) {
                return userLog('warning', 'The moderator does not allow you close this media', 'top-end', 6000);
            }
            this.closeVideo(true);
        });

        this.handlePN(video.id, pn.id, d.id);
        if (!this.isMobileDevice) {
            this.refreshPinLabels();
            this.setTippy(e.id, 'Close video player', 'bottom');
            if (!audioShare) this.setTippy(fsBtn.id, 'Full screen', 'bottom');
        }

        this.playSharedMedia(video, d);
        handleAspectRatio();
        console.log('[openVideo] Video-element-count', this.videoMediaContainer.childElementCount);
        this.sound('joined');
    }

    toggleShareMediaMaximize(tile, button, maximize) {
        // Only the owning tile changes its host; stale requests cannot lower a new player.
        if (maximize && (!tile.isConnected || this.getId('__shareVideo') !== tile)) return;
        tile.classList.toggle('share-media-maximized', maximize);
        tile.parentElement?.classList.toggle('share-media-maximized-host', maximize);
        const icon = button?.querySelector('i') || button;
        if (icon) icon.className = maximize ? html.fullScreenOn : html.fullScreen;
        button?.setAttribute('aria-pressed', String(maximize));
    }

    bindSharedMediaFullscreen(tile, video, button) {
        let generation = 0, timer;
        const current = () => tile.isConnected && this.getId('__shareVideo') === tile;
        const nativeElement = () => document.fullscreenElement || document.webkitFullscreenElement ||
            document.mozFullScreenElement || document.msFullscreenElement;
        const native = () => nativeElement() === tile || nativeElement() === video;
        const cancel = () => { generation++; clearTimeout(timer); timer = null; };
        const sync = () => {
            if (!current()) return;
            if (native()) {
                cancel();
                this.toggleShareMediaMaximize(tile, button, false);
                const icon = button.querySelector('i') || button;
                icon.className = html.fullScreenOn;
                button.setAttribute('aria-pressed', 'true');
            } else if (!tile.classList.contains('share-media-maximized')) {
                this.toggleShareMediaMaximize(tile, button, false);
            }
        };
        const escape = (event) => {
            if (event.key === 'Escape' && tile.classList.contains('share-media-maximized')) {
                cancel();
                this.toggleShareMediaMaximize(tile, button, false);
                button.focus();
            }
        };
        button.type = 'button';
        button.setAttribute('aria-label', window.i18n?.t('Full screen', 'buttons') || 'Full screen');
        button.setAttribute('aria-pressed', 'false');
        button.addEventListener('click', () => {
            cancel();
            if (!current()) return;
            if (tile.classList.contains('share-media-maximized')) {
                return this.toggleShareMediaMaximize(tile, button, false);
            }
            if (native()) {
                try { Promise.resolve(this.goOutFullscreen(document)).catch(() => {}); } catch (_) { /* retryable */ }
                return;
            }
            const request = generation;
            const maximize = () => {
                if (request !== generation || !current() || native()) return;
                clearTimeout(timer);
                this.toggleShareMediaMaximize(tile, button, true);
            };
            if (!(tile.requestFullscreen || tile.webkitRequestFullscreen ||
                tile.mozRequestFullScreen || tile.msRequestFullscreen)) return maximize();
            timer = setTimeout(maximize, 500);
            try {
                // Maximize the whole tile so its restore/close controls remain available.
                const result = this.goInFullscreen(tile);
                if (result?.then) Promise.resolve(result).then(sync, maximize);
            } catch (_) { maximize(); }
        });
        for (const event of ['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange', 'MSFullscreenChange']) {
            document.addEventListener(event, sync);
        }
        document.addEventListener('keydown', escape);
        tile.cleanupSharedMediaFullscreen = () => {
            cancel();
            for (const event of ['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange', 'MSFullscreenChange']) {
                document.removeEventListener(event, sync);
            }
            document.removeEventListener('keydown', escape);
            this.toggleShareMediaMaximize(tile, button, false);
        };
    }

    playSharedMedia(video, container) {
        let button;
        const current = () => video.isConnected && this.getId('__videoShare') === video;
        const attempt = () => {
            if (!current()) return;
            let playback;
            try { playback = video.play(); } catch (error) { failed(error); return; }
            Promise.resolve(playback).then(() => button?.remove()).catch(failed);
        };
        const failed = error => {
            if (!current()) return;
            if (error?.name !== 'NotAllowedError') {
                this.userLog('warning', 'Unable to play shared media. Check the file and try again.', 'top-end', 6000);
                return;
            }
            if (button) return;
            button = document.createElement('button');
            button.type = 'button';
            button.className = 'shared-media-play';
            const label = 'Play shared media';
            const caption = document.createTextNode(window.i18n?.t(label, 'buttons') || label);
            caption.__i18nSrc = label;
            button.appendChild(caption);
            button.addEventListener('click', attempt);
            container.appendChild(button);
        };
        attempt();
    }

    closeVideo(emit = false, peer_id = 'all') {
        if (emit) {
            let data = {
                peer_id: peer_id,
                peer_name: this.peer_name,
                action: 'close',
            };
            this.socket.emit('shareVideoAction', data);
        }
        let shareVideoDiv = this.getId('__shareVideo');
        if (shareVideoDiv) {
            shareVideoDiv.cleanupSharedMediaFullscreen?.();
            const media = shareVideoDiv.querySelector('audio, video');
            if (media) {
                media.pause();
                media.removeAttribute('src');
                media.load();
            }
            hide(videoCloseBtn);
            shareVideoDiv.parentNode.removeChild(shareVideoDiv);
            //alert(this.isVideoPinned + ' - ' + this.pinnedVideoPlayerId);
            if (this.isVideoPinned && this.pinnedVideoPlayerId == '__videoShare') {
                this.removeVideoPinMediaContainer();
                console.log('Remove pin container due the Video player close');
                this.scheduleParticipantViewRestore();
            }
            handleAspectRatio();
            console.log('[closeVideo] Video-element-count', this.videoMediaContainer.childElementCount);
            this.sound('left');
        }
    }

    // ####################################################
    // ROOM ACTION
    // ####################################################

    roomAction(action, emit = true, popup = true) {
        const data = {
            room_broadcasting: isBroadcastingEnabled,
            room_id: this.room_id,
            peer_id: this.peer_id,
            peer_name: this.peer_name,
            peer_uuid: this.peer_uuid,
            action: action,
            password: null,
        };
        if (emit) {
            switch (action) {
                case 'broadcasting':
                    this.socket.emit('roomAction', data);
                    if (popup) this.roomStatus(action, 1800);
                    break;
                case 'lock':
                    if (room_password) {
                        this.socket
                            .request('getPeerCounts')
                            .then(async (res) => {
                                // Only the presenter can lock the room
                                if (isPresenter || res.peerCounts == 1) {
                                    isPresenter = true;
                                    this.peer_info.peer_presenter = isPresenter;
                                    this.getId('isUserPresenter').dataset.presenter = String(!!isPresenter);
                                    data.password = room_password;
                                    this.socket.emit('roomAction', data);
                                    if (popup) this.roomStatus(action);
                                }
                            })
                            .catch((err) => {
                                console.log('Get peer counts:', err);
                            });
                    } else {
                        Swal.fire({
                            allowOutsideClick: false,
                            allowEscapeKey: false,
                            showCancelButton: true,
                            background: swalBackground,
                            imageUrl: image.locked,
                            input: 'text',
                            inputPlaceholder: 'Set room password',
                            confirmButtonText: 'Lock room',
                            cancelButtonText: 'Cancel',
                            showClass: { popup: 'animate__animated animate__fadeInDown' },
                            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
                            inputValidator: (pwd) => {
                                if (!pwd) return 'Please enter the Room password';
                                this.RoomPassword = pwd;
                            },
                        }).then((result) => {
                            if (result.isConfirmed) {
                                data.password = this.RoomPassword;
                                this.socket.emit('roomAction', data);
                                this.roomStatus(action);
                            }
                        });
                    }
                    break;
                case 'unlock':
                    this.socket.emit('roomAction', data);
                    if (popup) this.roomStatus(action);
                    break;
                case 'lobbyOn':
                    this.socket.emit('roomAction', data);
                    if (popup) this.roomStatus(action, 1800);
                    break;
                case 'lobbyOff':
                    this.socket.emit('roomAction', data);
                    if (popup) this.roomStatus(action, 1800);
                    break;
                case 'joinLockOn':
                    this.socket.emit('roomAction', data);
                    if (popup) this.roomStatus(action, 1800);
                    break;
                case 'joinLockOff':
                    this.socket.emit('roomAction', data);
                    if (popup) this.roomStatus(action, 1800);
                    break;
                case 'hostOnlyRecordingOn':
                    this.socket.emit('roomAction', data);
                    if (popup) this.roomStatus(action, 1800);
                    break;
                case 'hostOnlyRecordingOff':
                    this.socket.emit('roomAction', data);
                    if (popup) this.roomStatus(action, 1800);
                    break;
                case 'isBanned':
                    this.socket.emit('roomAction', data);
                    this.isBanned();
                    break;
                default:
                    break;
            }
        } else {
            this.roomStatus(action);
        }
    }

    roomStatus(action, timer = 5000) {
        switch (action) {
            case 'broadcasting':
                this.userLog(
                    timer === 1800 && isBroadcastingEnabled ? 'success' : 'info',
                    `${icons.room} BROADCASTING ${isBroadcastingEnabled ? 'On' : 'Off'}`,
                    'top-end',
                    timer
                );
                break;
            case 'lock':
                if (!isPresenter) return;
                this.sound('locked');
                this.event(_EVENTS.roomLock);
                this.userLog('info', `${icons.lock} Room password set`, 'top-end');
                break;
            case 'unlock':
                if (!isPresenter) return;
                this.userLog('info', `${icons.unlock} Room password removed`, 'top-end');
                this.event(_EVENTS.roomUnlock);
                break;
            case 'lobbyOn':
                this.event(_EVENTS.lobbyOn);
                this.userLog(timer === 1800 ? 'success' : 'info', `${icons.lobby} Lobby is enabled`, 'top-end', timer);
                break;
            case 'lobbyOff':
                this.event(_EVENTS.lobbyOff);
                this.userLog('info', `${icons.lobby} Lobby is disabled`, 'top-end', timer);
                break;
            case 'joinLockOn':
                this.event(_EVENTS.joinLockOn);
                this.userLog(
                    timer === 1800 ? 'success' : 'info',
                    `${icons.lock} The room is locked, no new participants can join`,
                    'top-end',
                    timer
                );
                break;
            case 'joinLockOff':
                this.event(_EVENTS.joinLockOff);
                this.userLog(
                    'info',
                    `${icons.unlock} The room is unlocked, new participants can join`,
                    'top-end',
                    timer
                );
                break;
            case 'hostOnlyRecordingOn':
                this.event(_EVENTS.hostOnlyRecordingOn);
                this.userLog(
                    timer === 1800 ? 'success' : 'info',
                    `${icons.recording} Host only recording is enabled`,
                    'top-end',
                    timer
                );
                break;
            case 'hostOnlyRecordingOff':
                this.event(_EVENTS.hostOnlyRecordingOff);
                this.userLog('info', `${icons.recording} Host only recording is disabled`, 'top-end', timer);
                break;
            default:
                break;
        }
    }

    roomMessage(action, active = false) {
        const status = active ? 'ON' : 'OFF';
        const notifySwitch = (message) => this.userLog(active ? 'success' : 'info', message, 'top-end', 1800);
        this.sound('switch');
        switch (action) {
            case 'toggleVideoMirror':
                notifySwitch(`${icons.mirror} Video mirror ${status}`);
                break;
            case 'pitchBar':
                notifySwitch(`${icons.pitchBar} Audio pitch bar ${status}`);
                break;
            case 'speakingHighlight': {
                const source = active ? 'Active speaker highlight enabled' : 'Active speaker highlight disabled';
                notifySwitch(window.i18n?.t(source, 'dialogs') || source);
                break;
            }
            case 'sounds':
                notifySwitch(`${icons.sounds} Sounds notification ${status}`);
                break;
            case 'ptt':
                notifySwitch(`${icons.ptt} Push to talk ${status}`);
                break;
            case 'notify':
                notifySwitch(`${icons.share} Share room on join ${status}`);
                break;
            case 'hostOnlyRecording':
                notifySwitch(`${icons.recording} Only host recording ${status}`);
                break;
            case 'showChat':
                notifySwitch(`${icons.chat} Auto-open chat ${status}`);
                break;
            case 'speechMessages':
                notifySwitch(`${icons.speech} Read incoming messages aloud ${status}`);
                break;
            case 'transcriptShowOnMsg':
                active
                    ? notifySwitch(`${icons.transcript} Transcript will be shown, when you receive a message`)
                    : notifySwitch(`${icons.transcript} Transcript not will be shown, when you receive a message`);
                break;
            case 'transcriptSendToAll':
                active
                    ? notifySwitch(`${icons.transcript} Transcription will be sent to all participants`)
                    : notifySwitch(`${icons.transcript} Transcription will not be sent to participants`);
                break;
            case 'video_start_privacy':
                notifySwitch(`${icons.moderator} Moderator: everyone starts in privacy mode ${status}`);
                break;
            case 'audio_start_muted':
                notifySwitch(`${icons.moderator} Moderator: everyone starts muted ${status}`);
                break;
            case 'video_start_hidden':
                notifySwitch(`${icons.moderator} Moderator: everyone starts hidden ${status}`);
                break;
            case 'noise_suppression_start_off':
                notifySwitch(`${icons.moderator} Moderator: everyone starts without noise suppression ${status}`);
                break;
            case 'audio_cant_unmute':
                notifySwitch(`${icons.moderator} Moderator: everyone can't unmute themselves ${status}`);
                break;
            case 'video_cant_unhide':
                notifySwitch(`${icons.moderator} Moderator: everyone can't unhide themselves ${status}`);
                break;
            case 'screen_cant_share':
                notifySwitch(`${icons.moderator} Moderator: everyone can't share the screen ${status}`);
                break;
            case 'screen_annotations_cant_draw':
                notifySwitch(`${icons.moderator} Moderator: only presenters can draw screen annotations ${status}`);
                break;
            case 'chat_cant_privately':
                notifySwitch(`${icons.moderator} Moderator: everyone can't chat privately ${status}`);
                break;
            case 'chat_cant_publicly':
                notifySwitch(`${icons.moderator} Moderator: everyone can't chat publicly ${status}`);
                break;
            case 'chat_cant_chatgpt':
                notifySwitch(`${icons.moderator} Moderator: everyone can't chat with ChatGPT ${status}`);
                break;
            case 'chat_cant_deep_seek':
                notifySwitch(`${icons.moderator} Moderator: everyone can't chat with DeepSeek ${status}`);
                break;
            case 'media_cant_sharing':
                notifySwitch(`${icons.moderator} Moderator: everyone can't share media ${status}`);
                break;
            case 'polls_cant_create':
                notifySwitch(`${icons.moderator} Moderator: only presenter can create/edit/delete polls ${status}`);
                break;
            case 'disconnect_all_on_leave':
                notifySwitch(`${icons.moderator} Moderator: disconnect all on leave room ${status}`);
                break;
            case 'everyone_follows_me':
                notifySwitch(`${icons.moderator} Moderator: everyone follows me ${status}`);
                break;
            case 'recSyncServer':
                active
                    ? this.showRecServerSideAdvice()
                    : notifySwitch(`${icons.recording} Server sync recording ${status}`);
                break;
            case 'customThemeKeep':
                notifySwitch(`${icons.theme} Custom theme keep ${status}`);
                break;
            case 'save_room_notifications':
                this.userLog('success', 'Room notifications saved successfully', 'top-end');
                break;
            default:
                break;
        }
    }

    async roomPassword(data) {
        switch (data.password) {
            case 'OK':
                this.RoomPasswordValid = true;
                // The server admits the peer only on 'join', the password just unlocks it for this socket
                await this.join(this.joinData);
                break;
            case 'KO':
                this.RoomPasswordValid = false;
                this.roomIsLocked();
                break;
            default:
                break;
        }
    }

    // ####################################################
    // ROOM LOBBY
    // ####################################################

    async roomLobby(data) {
        console.log('LOBBY--->', data);
        switch (data.lobby_status) {
            case 'waiting':
                if (!isRulesActive || isPresenter) {
                    const { peer_id, peer_name, peer_avatar } = data;
                    this.lobbyAddPear({ peer_id, peer_name, peer_avatar });
                    this.userLog('info', peer_name + ' wants to join the meeting', 'top-end');
                }
                break;
            case 'accept':
                if (this.lobbyRemovePearForPresenter(data)) {
                    return;
                }
                this.RoomLobbyAccepted = true;
                // Close the waiting popup, otherwise it stays open and blocks the toast queue
                Swal.close();
                await this.joinAllowed(data.room);
                bottomButtons.style.display = 'flex';
                this.showLobbyDecision('accept');
                break;
            case 'reject':
                if (this.lobbyRemovePearForPresenter(data)) {
                    return;
                }
                this.RoomLobbyAccepted = false;
                this.showLobbyDecision('reject');
                break;
            default:
                break;
        }
    }

    lobbyRemovePearForPresenter(data) {
        const peers_id = data.peers_id?.length > 0 ? data.peers_id : [data.peer_id];

        // This current pear is in lobby accept request
        // It means that most probably we this pear is eaitin in lobby right now
        // so no need to update lobby list UI modal since there is no one
        if (peers_id.includes(this.peer_id)) {
            return false;
        }

        for (const peer_id of peers_id) {
            this.lobbyRemovePear(peer_id);
        }
        return true;
    }

    lobbyAction(button, lobby_status) {
        const peer_id = button.dataset.peerId;
        const lobbyPeer = this.lobbyPears[peer_id];
        if (!lobbyPeer) return;

        const data = {
            room_id: this.room_id,
            peer_id: peer_id,
            peer_name: lobbyPeer.peer_name,
            lobby_status: lobby_status,
            broadcast: true,
        };
        this.socket.emit('roomLobby', data);
        this.lobbyRemovePear(peer_id);
    }

    lobbyAcceptAll() {
        const lobbyPearsIds = this.lobbyGetPeerIds();
        console.log('lobbyAcceptAll', lobbyPearsIds, lobbyPearsIds.length);
        if (lobbyPearsIds.length > 0) {
            const data = this.lobbyGetData('accept', lobbyPearsIds);
            this.socket.emit('roomLobby', data);
            this.lobbyRemoveAll();
        } else {
            this.userLog('info', 'No participants in lobby detected', 'top-end');
        }
    }

    lobbyRejectAll() {
        const lobbyPearsIds = this.lobbyGetPeerIds();
        if (lobbyPearsIds.length > 0) {
            const data = this.lobbyGetData('reject', lobbyPearsIds);
            this.socket.emit('roomLobby', data);
            this.lobbyRemoveAll();
        } else {
            this.userLog('info', 'No participants in lobby detected', 'top-end');
        }
    }

    lobbyRemoveAll() {
        this.lobbyPears = {};
        this.lobbyRefreshUi();
    }

    lobbyRemoveMe(peer_id) {
        this.lobbyRemovePear(peer_id);
    }

    lobbyAddPear(data) {
        this.lobbyPears[data.peer_id] = data;
        this.lobbyRefreshUi();
    }

    lobbyRemovePear(peer_id) {
        delete this.lobbyPears[peer_id];
        this.lobbyRefreshUi();
    }

    lobbyRefreshUi() {
        let lobbyTr = this.getId('lobbyTbTemplate').innerHTML;
        const lobbyTb = this.getId('lobbyTb');

        for (const peer_id of Object.keys(this.lobbyPears)) {
            const { peer_name, peer_avatar } = this.lobbyPears[peer_id];
            // Security: escape for HTML attribute/text contexts (filterXSS does not encode quotes).
            const displayName = this.sanitizeHtml(peer_name);
            const safePeerId = this.sanitizeHtml(peer_id);

            const avatarImg =
                peer_avatar && this.isValidAvatarURL(peer_avatar)
                    ? peer_avatar
                    : this.isValidEmail(peer_name)
                      ? this.genGravatar(peer_name, 32)
                      : this.genAvatarSvg(peer_name, 32);

            const lobbyAcceptId = `${displayName}___${safePeerId}___lobbyAccept`;
            const lobbyRejectId = `${displayName}___${safePeerId}___lobbyReject`;

            lobbyTr += `
            <tr id='${safePeerId}' class='lobby-row'>
                <td class='lobby-cell lobby-cell--avatar'>
                    <img class='lobby-avatar-img' src="${avatarImg}" alt="${displayName}" />
                </td>
                <td class='lobby-cell lobby-cell--user'>
                    <div class='lobby-user-meta'>
                        <span class='lobby-user-name'>${displayName}</span>
                        <span class='lobby-user-status'>Waiting in lobby</span>
                    </div>
                </td>
                <td class='lobby-cell lobby-cell--action'>
                    <button
                        id='${lobbyAcceptId}'
                        data-peer-id='${safePeerId}'
                        class='lobby-action-btn lobby-action-btn--accept'
                        onclick="rc.lobbyAction(this, 'accept')"
                        aria-label='Accept ${displayName}'
                    >${_PEER.acceptPeer}</button>
                </td>
                <td class='lobby-cell lobby-cell--action'>
                    <button
                        id='${lobbyRejectId}'
                        data-peer-id='${safePeerId}'
                        class='lobby-action-btn lobby-action-btn--reject'
                        onclick="rc.lobbyAction(this, 'reject')"
                        aria-label='Reject ${displayName}'
                    >${icons.times}</button>
                </td>
            </tr>
            `;

            if (!this.isMobileDevice) {
                setTippy(lobbyAcceptId, 'Accept', 'top');
                setTippy(lobbyRejectId, 'Reject', 'top');
            }
        }
        lobbyTb.innerHTML = lobbyTr;
        lobbyHeaderTitle.innerText = 'Lobby users (' + this.lobbyParticipantsCount() + ')';
        this.lobbyToggle();
    }

    lobbyParticipantsCount() {
        return Object.keys(this.lobbyPears).length;
    }

    lobbyGetPeerIds() {
        return Object.keys(this.lobbyPears);
    }

    lobbyGetData(status, peers_id = []) {
        return {
            room_id: this.room_id,
            peer_id: this.peer_id,
            peer_name: this.peer_name,
            peers_id: peers_id,
            lobby_status: status,
            broadcast: true,
        };
    }

    lobbyToggle() {
        const isAllowed = !isRulesActive || isPresenter;
        if (this.lobbyParticipantsCount() > 0 && isAllowed) {
            lobby.style.display = 'block';
            lobby.style.top = '50%';
            lobby.style.left = '50%';
            if (this.isMobileDevice) {
                lobby.style.width = '100%';
                lobby.style.height = '100%';
            }
            this.sound('lobby');
        } else {
            lobby.style.display = 'none';
        }
    }

    // ####################################################
    // HANDLE ROOM ACTION
    // ####################################################

    roomInvalid() {
        this.sound('alert');
        Swal.fire({
            allowOutsideClick: false,
            allowEscapeKey: false,
            background: swalBackground,
            imageUrl: image.forbidden,
            title: 'Oops, Room not valid',
            text: 'Invalid Room name! Path traversal pattern detected!',
            confirmButtonText: `OK`,
            showClass: { popup: 'animate__animated animate__fadeInDown' },
            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
        }).then(() => {
            openURL(`/`);
        });
    }

    userRoomNotAllowed() {
        this.sound('alert');
        Swal.fire({
            allowOutsideClick: false,
            allowEscapeKey: false,
            background: swalBackground,
            imageUrl: image.forbidden,
            title: 'Oops, Room not allowed',
            text: 'This room is not allowed for this user',
            confirmButtonText: `OK`,
            showClass: { popup: 'animate__animated animate__fadeInDown' },
            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
        }).then(() => {
            openURL(`/`); // Select the new allowed room name for this user and login to join
        });
    }

    userUnauthorized() {
        this.sound('alert');
        Swal.fire({
            allowOutsideClick: false,
            allowEscapeKey: false,
            background: swalBackground,
            imageUrl: image.forbidden,
            title: 'Oops, Unauthorized',
            text: 'The host has user authentication enabled',
            confirmButtonText: `Log in`,
            showClass: { popup: 'animate__animated animate__fadeInDown' },
            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
        }).then(() => {
            // Login required to join room
            endRoomSession();
            openURL('/?select=1');
        });
    }

    unlockTheRoom() {
        if (room_password) {
            this.RoomPassword = room_password;
            let data = {
                action: 'checkPassword',
                password: this.RoomPassword,
            };
            this.socket.emit('roomAction', data);
        } else {
            Swal.fire({
                allowOutsideClick: false,
                allowEscapeKey: false,
                background: swalBackground,
                imageUrl: image.locked,
                title: 'Oops, Room is Locked',
                input: 'text',
                inputPlaceholder: 'Enter the Room password',
                confirmButtonText: `OK`,
                showClass: { popup: 'animate__animated animate__fadeInDown' },
                hideClass: { popup: 'animate__animated animate__fadeOutUp' },
                inputValidator: (pwd) => {
                    if (!pwd) return 'Please enter the Room password';
                    this.RoomPassword = pwd;
                },
            }).then(() => {
                let data = {
                    action: 'checkPassword',
                    password: this.RoomPassword,
                };
                this.socket.emit('roomAction', data);
            });
        }
    }

    roomJoinLocked() {
        this.sound('alert');
        Swal.fire({
            allowOutsideClick: false,
            allowEscapeKey: false,
            background: swalBackground,
            imageUrl: image.locked,
            title: 'Oops, Room is Locked',
            text: 'The host has locked the room, new participants are not allowed to join.',
            confirmButtonText: `OK`,
            showClass: { popup: 'animate__animated animate__fadeInDown' },
            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
        }).then(() => {
            openURL('/');
        });
    }

    roomIsLocked() {
        this.sound('eject');
        this.event(_EVENTS.roomLock);
        console.log('Room is Locked, try with another one');
        Swal.fire({
            allowOutsideClick: false,
            background: swalBackground,
            position: 'center',
            imageUrl: image.locked,
            title: 'Oops, Wrong Room Password',
            text: 'The room is locked, try with another one.',
            showDenyButton: false,
            confirmButtonText: `Ok`,
            showClass: { popup: 'animate__animated animate__fadeInDown' },
            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
        }).then((result) => {
            if (result.isConfirmed) this.exit();
        });
    }

    presenterNotInRoom() {
        this.sound('lobby');
        Swal.fire({
            allowOutsideClick: false,
            allowEscapeKey: false,
            showDenyButton: true,
            showConfirmButton: false,
            background: swalBackground,
            icon: 'warning',
            title: 'Lobby enabled and no presenter available',
            text: 'A presenter is required to start the meeting. Please try joining again later.',
            denyButtonText: `Leave meeting`,
            showClass: { popup: 'animate__animated animate__fadeInDown' },
            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
            timer: 6000,
            timerProgressBar: true,
        }).then(() => {
            this.exit();
        });
    }

    waitJoinConfirm() {
        this.sound('lobby');
        Swal.fire({
            allowOutsideClick: false,
            allowEscapeKey: false,
            showDenyButton: true,
            showConfirmButton: false,
            background: swalBackground,
            title: 'Room has lobby enabled',
            html: renderRoomTemplate('popupLobbyWaitJoinTemplate'),
            confirmButtonText: `Ok`,
            denyButtonText: `Leave meeting`,
            customClass: {
                popup: 'lobby-join-popup',
                htmlContainer: 'lobby-join-popup-html',
                denyButton: 'lobby-join-popup-deny',
            },
            showClass: { popup: 'animate__animated animate__fadeInDown' },
            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
        }).then((result) => {
            if (result.isConfirmed) {
                bottomButtons.style.display = 'none';
            } else if (result.isDenied) {
                this.exit();
            }
        });
    }

    showLobbyDecision(status) {
        const isAccepted = status === 'accept';

        if (isAccepted) {
            return showSwalToast({
                toast: true,
                position: 'top',
                showCloseButton: true,
                showConfirmButton: false,
                timer: 2800,
                timerProgressBar: true,
                background: swalBackground,
                html: renderRoomTemplate('popupLobbyAcceptTemplate'),
                customClass: {
                    popup: 'lobby-join-toast lobby-join-toast--accept',
                    htmlContainer: 'lobby-join-toast-html',
                },
                showClass: { popup: 'animate__animated animate__fadeInDown' },
                hideClass: { popup: 'animate__animated animate__fadeOutUp' },
            });
        }

        this.sound('eject');
        Swal.fire({
            allowOutsideClick: false,
            allowEscapeKey: true,
            showDenyButton: false,
            showConfirmButton: true,
            background: swalBackground,
            title: 'Request declined',
            html: renderRoomTemplate('popupLobbyRejectTemplate'),
            confirmButtonText: `Leave meeting`,
            customClass: {
                popup: 'lobby-join-popup lobby-join-popup--reject',
                htmlContainer: 'lobby-join-popup-html lobby-join-outcome-html',
                confirmButton: 'lobby-join-popup-confirm lobby-join-popup-confirm--reject',
            },
            showClass: { popup: 'animate__animated animate__fadeInDown' },
            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
        }).then((result) => {
            if (result.isConfirmed) {
                this.exit();
            }
        });
    }

    isBanned() {
        this.sound('alert');
        Swal.fire({
            allowOutsideClick: false,
            allowEscapeKey: false,
            showDenyButton: false,
            showConfirmButton: true,
            background: swalBackground,
            imageUrl: image.forbidden,
            title: 'Banned',
            text: 'You are banned from this room!',
            confirmButtonText: `Ok`,
            showClass: { popup: 'animate__animated animate__fadeInDown' },
            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
        }).then(() => {
            this.exit();
        });
    }

    // ####################################################
    // HANDLE AUDIO VOLUME
    // ####################################################

    getAudioVolumeColor(volume) {
        if (volume >= 80) return 'red';
        if (volume >= 50) return 'orange';
        return 'lime';
    }

    handleAudioVolume(data) {
        //console.log('Active speaker', data);

        const { peer_id, peer_name, audioVolume } = data;
        const audioVolumeTmp = audioVolume * 10; //10-100
        const audioColorTmp = this.getAudioVolumeColor(audioVolumeTmp);

        if (isSpeakingHighlightEnabled) {
            this.handleSpeakingTile(peer_id);
            this.handleSpeakingParticipant(peer_id);
        }

        if (!isPitchBarEnabled) {
            const peerVideo = this.getName(peer_id);
            const peerAvatarImg = this.getId(peer_id + '__img');
            if (peerAvatarImg) {
                this.applyBoxShadowEffect(peerAvatarImg, audioColorTmp, 200);
            }
            if (peerVideo && peerVideo.classList.contains('videoCircle')) {
                this.applyBoxShadowEffect(peerVideo, audioColorTmp, 200);
            }
            return;
        }
        const producerAudioBtn = this.getId(peer_id + '_audio');
        const consumerAudioBtn = this.getId(peer_id + '__audio');
        const pbProducer = this.getId(peer_id + '_pitchBar');
        const pbConsumer = this.getId(peer_id + '__pitchBar');
        if (producerAudioBtn) producerAudioBtn.style.color = audioColorTmp;
        if (consumerAudioBtn) consumerAudioBtn.style.color = audioColorTmp;
        if (pbProducer) pbProducer.style.backgroundColor = audioColorTmp;
        if (pbConsumer) pbConsumer.style.backgroundColor = audioColorTmp;
        if (pbProducer) pbProducer.style.height = audioVolumeTmp + '%';
        if (pbConsumer) pbConsumer.style.height = audioVolumeTmp + '%';

        if (!this._audioVolumeTimers) this._audioVolumeTimers = new Map();
        if (this._audioVolumeTimers.has(peer_id)) {
            clearTimeout(this._audioVolumeTimers.get(peer_id));
        }
        this._audioVolumeTimers.set(
            peer_id,
            setTimeout(() => {
                if (producerAudioBtn) producerAudioBtn.style.color = 'white';
                if (consumerAudioBtn) consumerAudioBtn.style.color = 'white';
                if (pbProducer) pbProducer.style.height = '0%';
                if (pbConsumer) pbConsumer.style.height = '0%';
                this._audioVolumeTimers.delete(peer_id);
            }, 200)
        );
    }

    // Camera tiles of a peer: grid (.Camera), pinned (.pinned-video-container) or screen-share overlay; screen tiles skipped
    getSpeakingTiles(peerId) {
        const tiles = [];
        [this.videoMediaContainer, this.videoPinMediaContainer].forEach((container) => {
            container?.querySelectorAll('[data-peer-id]').forEach((tile) => {
                if (tile.dataset.peerId === peerId && tile.dataset.mediaType !== mediaType.screen &&
                    !tile.classList.contains('local-screen-share-notice') && !tile.hidden &&
                    tile.getAttribute('aria-hidden') !== 'true' && tile.style.display !== 'none') tiles.push(tile);
            });
        });
        return tiles;
    }

    // audioVolume arrives every ~100ms while a peer talks: hold the border briefly so short pauses don't flicker it
    handleSpeakingTile(peerId, holdMs = 600) {
        if (!peerId) return;
        if (!this._speakingTileTimers) this._speakingTileTimers = new Map();
        this.getSpeakingTiles(peerId).forEach((tile) => tile.classList.add('speaking'));
        clearTimeout(this._speakingTileTimers.get(peerId));
        this._speakingTileTimers.set(
            peerId,
            setTimeout(() => {
                this.getSpeakingTiles(peerId).forEach((tile) => tile.classList.remove('speaking'));
                this._speakingTileTimers.delete(peerId);
            }, holdMs)
        );
    }

    clearSpeakingTiles() {
        this._speakingTileTimers?.forEach((timer) => clearTimeout(timer));
        this._speakingTileTimers?.clear();
        document.querySelectorAll('[data-peer-id].speaking').forEach((tile) => tile.classList.remove('speaking'));
        this._speakingParticipantTimers?.forEach(timer => clearTimeout(timer));
        this._speakingParticipantTimers?.clear();
        document.querySelectorAll('#participantsList .speaking').forEach(node => node.classList.remove('speaking'));
    }

    clearSpeakingPeer(peerId) {
        for (const timers of [this._speakingTileTimers, this._speakingParticipantTimers]) {
            clearTimeout(timers?.get(peerId));
            timers?.delete(peerId);
        }
        this.getSpeakingTiles(peerId).forEach(tile => tile.classList.remove('speaking'));
        this.setParticipantSpeaking(peerId, false);
    }

    // Participants list: ring around the avatar and mixer bars in place of the mic icon, held like the tile border
    handleSpeakingParticipant(peerId, holdMs = 600) {
        if (!peerId) return;
        if (!this._speakingParticipantTimers) this._speakingParticipantTimers = new Map();
        this.setParticipantSpeaking(peerId, true);
        clearTimeout(this._speakingParticipantTimers.get(peerId));
        this._speakingParticipantTimers.set(
            peerId,
            setTimeout(() => {
                this._speakingParticipantTimers.delete(peerId);
                this.setParticipantSpeaking(peerId, false);
            }, holdMs)
        );
    }

    setParticipantSpeaking(peerId, speaking) {
        const list = this.getId('participantsList');
        const item = Array.from(list?.children || []).find(node => node.id === peerId);
        if (item) item.classList.toggle('speaking', speaking);

        // Spans, not <i>: mute handling reads the mic state from the button's first <i>
        const audioIcon = this.getId(peerId + '___pAudio')?.querySelector('.participant-action-icon');
        if (!audioIcon) return;
        audioIcon.classList.toggle('speaking', speaking);
        if (speaking && !audioIcon.querySelector('.participant-speaking-bars')) {
            const bars = document.createElement('span');
            bars.className = 'participant-speaking-bars';
            bars.setAttribute('aria-hidden', 'true');
            for (let i = 0; i < 4; i++) bars.appendChild(document.createElement('span'));
            audioIcon.appendChild(bars);
        }
    }

    // The participants list is re-rendered via innerHTML: restore peers that are still speaking
    refreshSpeakingParticipants() {
        this._speakingParticipantTimers?.forEach((_, peerId) => this.setParticipantSpeaking(peerId, true));
    }

    applyBoxShadowEffect(element, color, delay = 200) {
        if (element) {
            element.style.boxShadow = `0 0 20px ${color}`;
            setTimeout(() => {
                element.style.boxShadow = 'none';
            }, delay);
        }
    }

    // ####################################################
    // HANDLE PEERS AUDIO VOLUME
    // ####################################################

    handleCV(volumeInputId) {
        this.handleVolumeControl(null, volumeInputId, true); // Consumer
    }

    handlePV(audioElementId, volumeInputId) {
        this.handleVolumeControl(audioElementId, volumeInputId, false); // Producer
    }

    // Local-only volume for a peer's shared tab/system audio (not broadcast, unlike the mic volume)
    handleScreenAudioVolume(volumeInput) {
        const updateVolume = () => {
            const audioPlayer = this.getId(this.audioConsumers.get(volumeInput.id));
            if (audioPlayer) this.setAudioVolume(audioPlayer, volumeInput.value / 100);
        };
        this.addVolumeEventListeners(volumeInput, updateVolume);
        this.syncScreenAudioVolume(volumeInput.id);
    }

    // The screen video and its audio are separate consumers that can arrive or leave in any order
    syncScreenAudioVolume(volumeInputId) {
        const volumeInput = this.getId(volumeInputId);
        const audioPlayer = this.getId(this.audioConsumers.get(volumeInputId));
        if (audioPlayer) this.setAudioVolume(audioPlayer, volumeInput ? volumeInput.value / 100 : 1);
        if (!volumeInput) return;
        const toggle = audioPlayer ? show : hide;
        [volumeInput, volumeInput._barItem, volumeInput._dropdownItem].forEach((elem) => elem && toggle(elem));
        const proxy = volumeInput._dropdownItem?.querySelector('input');
        if (proxy) proxy.value = volumeInput.value;
    }

    setAV(audioElementId, volumeElementId, volumeValue, isConsumer = false) {
        const volumeInput = this.getId(volumeElementId);
        const audioPlayer = this.getId(audioElementId);
        const volume = volumeValue / 100;

        if (volumeInput && audioPlayer) {
            console.log('Setting audio volume:', volumeValue);
            volumeInput.value = volumeValue;
            if (!audioPlayer.muted) {
                if (isConsumer) {
                    this.toggleVolumeInput(volumeInput, volumeValue);
                }
                this.setAudioVolume(audioPlayer, volume);
            } else {
                console.log('Audio player is muted, volume not adjusted.');
            }
        }
    }

    toggleVolumeInput(volumeInput, volumeValue) {
        /*
            If the producer has changed the volume from the default value of 100,
            disable the volume input control on the consumer side to prevent further adjustments.
            Otherwise, keep the input enabled if the volume is still at 100.
        */
        volumeInput.disabled = volumeValue < 100;
    }

    handleVolumeControl(audioElementId, volumeInputId, isConsumer = true) {
        const audioPlayer = this.getId(isConsumer ? this.audioConsumers.get(volumeInputId) : audioElementId);
        const inputElement = this.getId(volumeInputId);

        if (inputElement && audioPlayer) {
            //
            // Check if audio is enabled/disabled
            const isAudioEnabled = isConsumer
                ? !audioPlayer.muted && audioPlayer.volume > 0
                : this.peer_info.peer_audio;

            isAudioEnabled ? show(inputElement) : hide(inputElement);
            inputElement.value = 100;

            let volumeUpdateTimeout;

            const updateVolume = () => {
                const volume = inputElement.value / 100;
                this.setAudioVolume(audioPlayer, volume);

                // Update producer audio volume
                if (!isConsumer) this.peer_info.peer_audio_volume = inputElement.value;

                // Clear any existing timeout to prevent sending too frequently
                if (volumeUpdateTimeout) {
                    clearTimeout(volumeUpdateTimeout);
                }

                // Set a timeout to send the update after 0.5 second
                volumeUpdateTimeout = setTimeout(() => {
                    // Prepare the command to update peer volume
                    const cmd = {
                        type: 'peerAudio',
                        peer_name: this.peer_name,
                        [isConsumer ? 'audioConsumerId' : 'audioProducerId']: isConsumer
                            ? this.audioConsumers.get(volumeInputId)
                            : this.audioProducerId,
                        volumeInputId: volumeInputId,
                        volume: volume,
                        broadcast: true,
                    };
                    this.emitCmd(cmd);
                }, 500); // 0.5 second delay
            };

            this.addVolumeEventListeners(inputElement, updateVolume);
        }
    }

    setAudioVolume(audioPlayer, volume) {
        if (audioPlayer) {
            // Never unmute local producer audio elements (prevents echo/feedback)
            const isLocalProducer = audioPlayer.getAttribute('name') === 'LOCAL-AUDIO';
            if (isLocalProducer) {
                audioPlayer.muted = true;
                audioPlayer.volume = 0;
                return;
            }
            audioPlayer.dataset.peerVolume = volume;
            this.applyOutputVolume(audioPlayer);
        }
    }

    // ####################################################
    // MASTER OUTPUT (SPEAKER) VOLUME
    // ####################################################

    getOutputAudioElements() {
        const elements = Array.from(this.remoteAudioEl?.querySelectorAll('audio') || []);
        return elements;
    }

    setMasterOutputVolume(volume) {
        const value = Number(volume);
        this.masterOutputVolume = Math.min(1, Math.max(0, isNaN(value) ? 1 : value));
        this.getOutputAudioElements().forEach((elem) => this.applyOutputVolume(elem));
    }

    applyOutputVolume(audioPlayer) {
        if (!audioPlayer) return;

        const peerVolume = audioPlayer.dataset.peerVolume !== undefined ? Number(audioPlayer.dataset.peerVolume) : 1;
        const volume = Math.min(1, Math.max(0, (isNaN(peerVolume) ? 1 : peerVolume) * this.masterOutputVolume));

        const gainNode = this.getOutputGainNode(audioPlayer, volume);
        if (gainNode) {
            gainNode.gain.value = volume;
            return;
        }

        if (this.isMobileDevice) {
            audioPlayer.muted = volume === 0;
            if (!audioPlayer.muted) {
                // Adjust playback rate as volume on mobile devices
                audioPlayer.playbackRate = Math.max(0.1, volume);
            }
        } else {
            // Set volume directly on desktop devices
            audioPlayer.volume = volume;
        }
    }

    canSetElementVolume() {
        if (this._elementVolumeWritable === undefined) {
            const probe = document.createElement('audio');
            try {
                probe.volume = 0.5;
            } catch {
                // ignore, handled by the read back below
            }
            this._elementVolumeWritable = probe.volume === 0.5;
        }
        return this._elementVolumeWritable;
    }

    getOutputAudioContext() {
        if (!this._outputAudioContext) {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (!AudioContextClass) return null;
            this._outputAudioContext = new AudioContextClass();
        }
        if (this._outputAudioContext.state === 'suspended') {
            this._outputAudioContext.resume().catch((err) => console.warn('Output AudioContext resume', err));
        }
        return this._outputAudioContext;
    }

    getOutputGainNode(elem, volume) {
        if (elem._outputGainNode) return elem._outputGainNode;

        // Web Audio routing is engaged lazily and only where HTMLMediaElement.volume is
        // read-only (iOS), so the default full-volume output path stays untouched elsewhere.
        if (volume >= 1 || elem._outputGainUnavailable || this.canSetElementVolume()) return null;

        const audioContext = this.getOutputAudioContext();
        if (!audioContext) {
            elem._outputGainUnavailable = true;
            return null;
        }

        try {
            const source = audioContext.createMediaElementSource(elem);
            const gainNode = audioContext.createGain();
            source.connect(gainNode);
            gainNode.connect(audioContext.destination);
            elem._outputGainNode = gainNode;
            return gainNode;
        } catch (err) {
            console.error('Create output gain node error', err);
            elem._outputGainUnavailable = true;
            return null;
        }
    }

    handlePeerAudio(cmd) {
        console.log('handlePeerAudio', { cmd });

        const { volumeInputId, audioProducerId, audioConsumerId, volume } = cmd;

        const volumeInput = this.getId(volumeInputId);

        if (!volumeInput) return;

        volumeInput.value = volume * 100;

        if (audioProducerId) {
            this.handleConsumerAudio(audioProducerId, volume);
            this.toggleVolumeInput(volumeInput, volumeInput.value);
        }

        if (audioConsumerId) this.handleProducerAudio(audioConsumerId, volume);
    }

    handleConsumerAudio(audioProducerId, volume) {
        const consumerAudioId = this.getConsumerIdByProducerId(audioProducerId);
        if (!consumerAudioId) return;

        const consumerAudioPlayer = this.getId(consumerAudioId);
        if (!consumerAudioPlayer) return;

        this.setAudioVolume(consumerAudioPlayer, volume);

        console.log('handleConsumerPeerAudio', { consumerAudioId, consumerAudioPlayer });
    }

    handleProducerAudio(audioConsumerId, volume) {
        const producerAudioId = this.getProducerIdByConsumerId(audioConsumerId);
        if (!producerAudioId) return;

        const producerAudioPlayer = this.getId(producerAudioId);
        if (!producerAudioPlayer) return;

        this.setAudioVolume(producerAudioPlayer, volume);

        console.log('handleProducerPeerAudio', { producerAudioId, producerAudioPlayer });
    }

    addVolumeEventListeners(inputElement, updateVolumeCallback) {
        inputElement.addEventListener('input', updateVolumeCallback);
        inputElement.addEventListener('change', updateVolumeCallback);

        if (this.isMobileDevice) {
            inputElement.addEventListener('touchstart', updateVolumeCallback);
            inputElement.addEventListener('touchmove', updateVolumeCallback);
        }
    }

    // ####################################################
    // HANDLE DOMINANT SPEAKER
    // ###################################################

    handleDominantSpeakerHighlight(peer_id) {
        // Highlight the peer name
        const peerNameElement = this.getId(peer_id + '__name');
        if (peerNameElement) {
            peerNameElement.style.color = 'lime';
            setTimeout(function () {
                peerNameElement.style.color = '#FFFFFF';
            }, 5000);
        }
    }

    handleDominantSpeakerFocus(peerId, timeout = 10000) {
        const mediaElement = this.getParticipantMediaElementByPeerId(peerId);
        const videoContainer = mediaElement?.closest('.Camera');

        console.log('handleDominantSpeakerFocus', { peerId, mediaElementId: mediaElement?.id });

        if (!mediaElement || !videoContainer) return;

        // Track the currently focused video container
        if (!this._dominantSpeakerState) {
            this._dominantSpeakerState = { prevMediaElementId: null, timeout: null };
        }

        // Remove focus mode from previous dominant speaker if any
        if (
            this._dominantSpeakerState.prevMediaElementId &&
            this._dominantSpeakerState.prevMediaElementId !== mediaElement.id
        ) {
            const prevMediaElement = this.getId(this._dominantSpeakerState.prevMediaElementId);
            const prevVideoContainer = prevMediaElement?.closest('.Camera');
            const prevFocusBtn = this.getId(this._dominantSpeakerState.prevMediaElementId + '__hideALL');
            if (prevVideoContainer?.hasAttribute('focus-mode')) {
                this.toggleFocusMode(prevVideoContainer.id, prevFocusBtn);
            }
        }

        // Set focus mode for the new dominant speaker
        const focusBtn = this.getId(mediaElement.id + '__hideALL');
        if (!videoContainer.hasAttribute('focus-mode')) {
            this.toggleFocusMode(videoContainer.id, focusBtn);
        }

        // Update the state
        this._dominantSpeakerState.prevMediaElementId = mediaElement.id;

        // Clear any previous timeout
        if (this._dominantSpeakerState.timeout) {
            clearTimeout(this._dominantSpeakerState.timeout);
        }

        // Set a timeout to remove focus after 'timeout' seconds of inactivity
        this._dominantSpeakerState.timeout = setTimeout(() => {
            // Remove focus mode if still focused
            if (this._dominantSpeakerState.prevMediaElementId) {
                const prevMediaElement = this.getId(this._dominantSpeakerState.prevMediaElementId);
                const prevVideoContainer = prevMediaElement?.closest('.Camera');
                const prevFocusBtn = this.getId(this._dominantSpeakerState.prevMediaElementId + '__hideALL');
                if (prevVideoContainer?.hasAttribute('focus-mode')) {
                    this.toggleFocusMode(prevVideoContainer.id, prevFocusBtn);
                }
                this._dominantSpeakerState.prevMediaElementId = null;
            }
        }, timeout); // 10 seconds
    }

    handleDominantSpeakerPin(peerId) {
        const mediaElement = this.getParticipantMediaElementByPeerId(peerId);
        const pinButton = mediaElement ? this.getId(`${mediaElement.id}__pin`) : null;
        if (!pinButton || this.pinnedVideoPlayerId === mediaElement.id) return;

        this.isApplyingDominantSpeaker = true;
        this.isApplyingParticipantViewMode = true;
        try {
            this.clearVideoFocusMode();

            if (this.isVideoPinned && this.pinnedVideoPlayerId) {
                const pinnedButton = this.getId(`${this.pinnedVideoPlayerId}__pin`);
                if (pinnedButton) pinnedButton.click();
            }
            pinButton.click();
            this.toggleVideoPin(participantViewMode.value);
        } finally {
            this.isApplyingParticipantViewMode = false;
            this.isApplyingDominantSpeaker = false;
        }
    }

    handleDominantSpeaker(data) {
        console.log('Dominant Speaker', data);
        const { peer_id } = data;
        this.handleDominantSpeakerHighlight(peer_id);
        if (this.dominantSpeaker && switchDominantSpeakerFocus.checked) {
            const viewMode = participantViewMode.value;
            viewMode.startsWith('speaker-') || viewMode === 'livestream'
                ? this.handleDominantSpeakerPin(peer_id)
                : this.handleDominantSpeakerFocus(peer_id);
        }
    }

    // ####################################################
    // HANDLE BAN
    // ###################################################



    // ####################################################
    // HANDLE BAN
    // ###################################################

    handleBAN(uid, peer_id) {
        let btnBan = this.getId(uid);
        if (btnBan) {
            btnBan.addEventListener('click', () => {
                isPresenter
                    ? this.peerAction('me', peer_id, 'ban')
                    : this.userLog('warning', 'Only the presenter can ban the participants', 'top-end');
            });
        }
    }

    // ####################################################
    // HANDLE KICK-OUT
    // ###################################################

    handleKO(uid, peer_id) {
        let btnKo = this.getId(uid);
        if (btnKo) {
            btnKo.addEventListener('click', () => {
                isPresenter
                    ? this.peerAction('me', peer_id, 'eject')
                    : this.userLog('warning', 'Only the presenter can eject the participants', 'top-end');
            });
        }
    }

    // ####################################################
    // HANDLE PRESENTER ROLE
    // ###################################################

    handleRole(uid, peer_id, peerIsPresenter) {
        const btnRole = this.getId(uid);
        if (btnRole) {
            btnRole.dataset.peerPresenter = String(!!peerIsPresenter);
            btnRole.addEventListener('click', () => {
                const current = btnRole.dataset.peerPresenter === 'true';
                this.setPresenterRole(peer_id, !current);
            });
        }
    }

    // Keep the role button icon/label in sync across the video tiles after a role change
    updatePeerRoleButtons(peer_id, is_presenter) {
        const buttons = document.querySelectorAll(`[id$="___${peer_id}___role"]`);
        buttons.forEach((btn) => {
            btn.dataset.peerPresenter = String(is_presenter);
            btn.className = is_presenter ? html.presenterRoleRemove : html.presenterRole;
            btn.classList.toggle('presenter-role-active', is_presenter);
            const label = btn.nextElementSibling;
            if (label && label.tagName === 'SPAN') {
                label.textContent = is_presenter ? 'Remove presenter role' : 'Set as presenter';
            }
        });
    }

    setPresenterRole(peer_id, grant) {
        if (!isPresenter) {
            return this.userLog('warning', 'Only the presenter can change participant roles', 'top-end');
        }
        if (peer_id === this.peer_id) {
            return this.userLog('warning', 'You cannot change your own role', 'top-end');
        }
        const data = {
            room_id: this.room_id,
            from_peer_name: this.peer_name,
            from_peer_uuid: this.peer_uuid,
            peer_id: peer_id,
            action: grant ? 'grant' : 'revoke',
        };
        console.log('setPresenterRole', data);
        this.socket.emit('setPresenterRole', data);
    }

    handlePresenterRole(data) {
        const { peer_id, peer_name, is_presenter, from_peer_name } = data;

        // Keep the cached peer info in sync so list/video re-renders reflect the new role
        if (this.peers.has(peer_id)) {
            this.peers.get(peer_id).peer_info.peer_presenter = is_presenter;
        }

        // Update the presenter shield badge on the peer video tile name
        this.updatePeerPresenterBadge(peer_id, is_presenter);

        // Keep the per-video role buttons (icon/label) in sync
        this.updatePeerRoleButtons(peer_id, is_presenter);

        // My own role changed
        if (peer_id === this.peer_id) {
            isPresenter = is_presenter;
            this.peer_info.peer_presenter = is_presenter;
            const presenterEl = this.getId('isUserPresenter');
            if (presenterEl) presenterEl.dataset.presenter = String(!!is_presenter);
            // Apply presenter/guest permissions without re-running the room auto-setup, so the
            // room state (broadcasting, lobby, recording, moderator) set by the original presenter
            // is preserved instead of being reset to this peer's local defaults.
            handleRules(is_presenter, false);
            // Existing remote tiles were built with the previous role's flags; add/remove the
            // presenter-only moderation items so their menus reflect the new role.
            this.refreshRemoteVideoMenus();
            this.userLog(
                'info',
                is_presenter
                    ? `${from_peer_name} promoted you to presenter`
                    : `${from_peer_name} removed your presenter role`,
                'top-end',
                6000
            );
        } else {
            this.userLog(
                'info',
                is_presenter ? `${peer_name} is now a presenter` : `${peer_name} is no longer a presenter`,
                'top-end',
                6000
            );
        }

        if (isParticipantsListOpen) getRoomParticipants();
    }

    createPresenterNameBadge() {
        const badge = document.createElement('i');
        badge.className = 'fa-solid fa-user-shield presenter-name-badge';
        return badge;
    }

    createSelfNameLabel() {
        const label = document.createElement('span');
        label.className = 'username-self';
        const text = document.createTextNode(window.i18n?.t('(You)', 'labels') || '(You)');
        text.__i18nSrc = '(You)';
        label.append(' ', text);
        return label;
    }

    setPeerNameWithPresenter(nameEl, is_presenter, displayName) {
        nameEl.textContent = '';
        if (is_presenter) nameEl.appendChild(this.createPresenterNameBadge());
        const name = document.createElement('span');
        name.className = 'username-text';
        name.textContent = displayName;
        name.setAttribute('data-i18n-skip', '');
        nameEl.appendChild(name);
    }

    updatePeerPresenterBadge(peer_id, is_presenter) {
        const nameEl = this.getId(peer_id + '__name');
        if (!nameEl) return;
        const existing = nameEl.querySelector('.presenter-name-badge');
        if (is_presenter && !existing) {
            nameEl.insertBefore(this.createPresenterNameBadge(), nameEl.firstChild);
        } else if (!is_presenter && existing) {
            existing.remove();
        }
    }

    // Add or remove a presenter-only moderation control on an already-rendered tile menu,
    // without re-consuming media. `container` is the dropdown (consumer) or menu bar (videoOff).
    reconcilePresenterMenuItem(container, btnId, shouldExist, createFn) {
        const existing = this.getId(btnId);
        if (shouldExist && !existing) {
            createFn();
        } else if (!shouldExist && existing) {
            const wrapper = existing.closest('.navbar-dropdown-item') || existing;
            wrapper.remove();
        }
    }

    // After a mid-session role change, reconcile the presenter-only moderation controls
    // (set/remove presenter, geo location, ban, kick out) on every existing remote tile so
    // the video-feed dropdowns and video-off tiles match the local user's new role.
    refreshRemoteVideoMenus() {
        const canModerate = isPresenter;

        // Remote camera/screen tiles: controls live in a navbar dropdown (eVc)


        // Remote video-off tiles: moderation controls live in the dropdown

    }

    // ####################################################
    // HANDLE VIDEO
    // ###################################################

    toggleFocusMode(videoContainerId, btnHa = null, restore = true) {
        if (isHideMeActive) {
            this.userLog('warning', 'To use this feature, please toggle Hide self view before', 'top-end', 6000);
            return;
        }
        const videoContainer = this.getId(videoContainerId);
        if (!videoContainer) return;
        if (!isHideALLVideosActive && this.isVideoPinned) {
            const wasApplying = this.isApplyingParticipantViewMode;
            this.isApplyingParticipantViewMode = true;
            try { this.getId(this.pinnedVideoPlayerId + '__pin')?.click(); }
            finally { this.isApplyingParticipantViewMode = wasApplying; }
        }
        isHideALLVideosActive = !isHideALLVideosActive;
        if (btnHa) btnHa.style.color = isHideALLVideosActive ? 'lime' : 'white';
        if (isHideALLVideosActive) {
            videoContainer.style.width = '100%';
            videoContainer.style.height = '100%';
            videoContainer.setAttribute('focus-mode', 'true');
        } else {
            videoContainer.removeAttribute('focus-mode');
        }
        const children = this.videoMediaContainer.children;
        for (let child of children) {
            if (child.id != videoContainerId) {
                child.style.display = isHideALLVideosActive ? 'none' : 'block';
            }
        }
        // Recompute the grid AFTER visibility changes so feeds lay out immediately
        // instead of only after a manual window resize.
        if (!isHideALLVideosActive) {
            typeof applyParticipantGridVisibility === 'function'
                ? applyParticipantGridVisibility()
                : resizeVideoMedia();
            if (restore) this.scheduleParticipantViewRestore();
        }
        if (this.isFollowMeActive && isPresenter && !this.isApplyingDominantSpeaker) {
            const videoEl = videoContainer ? videoContainer.querySelector('video[name]') : null;
            const peerId = videoEl ? videoEl.getAttribute('name') : null;
            if (peerId) {
                this.emitFollowMe({ action: isHideALLVideosActive ? 'focus' : 'unfocus', peerId: peerId });
            }
        }
    }

    clearVideoFocusMode(restore = true) {
        if (!isHideALLVideosActive) return;
        const focused = this.videoMediaContainer.querySelector('[focus-mode]');
        if (!focused) return;

        const focusButtonId = focused.id.replace(/__video$/, '__hideALL');
        this.toggleFocusMode(focused.id, this.getId(focusButtonId), restore);

        if (this._dominantSpeakerState?.timeout) clearTimeout(this._dominantSpeakerState.timeout);
        if (this._dominantSpeakerState) {
            this._dominantSpeakerState.timeout = null;
            this._dominantSpeakerState.prevMediaElementId = null;
        }
    }

    handleHA(uid, videoContainerId) {
        let btnHa = this.getId(uid);
        if (btnHa) {
            btnHa.addEventListener('click', (e) => {
                this.toggleFocusMode(videoContainerId, btnHa);
            });
        }
    }

    handleHFG(uid, peerId) {
        const btnHfg = this.getId(uid);
        if (btnHfg) {
            btnHfg.addEventListener('click', () => {
                if (typeof toggleParticipantGridVisibility === 'function') toggleParticipantGridVisibility(peerId);
            });
        }
    }

    handleCM(uid, peer_id) {
        let btnCm = this.getId(uid);
        if (btnCm) {
            btnCm.addEventListener('click', (e) => {
                if (e.target.className === html.videoOn) {
                    isPresenter
                        ? this.peerAction('me', peer_id, 'hide')
                        : this.userLog('warning', 'Only the presenter can hide the participants', 'top-end');
                } else {
                    isPresenter
                        ? this.peerAction('me', peer_id, 'unhide')
                        : this.userLog('warning', 'Only the presenter can unhide the participants', 'top-end');
                }
            });
        }
    }

    // ####################################################
    // HANDLE AUDIO
    // ###################################################

    handleAU(uid, peer_id) {
        let btnAU = this.getId(uid);
        if (btnAU) {
            btnAU.addEventListener('click', (e) => {
                if (e.target.className === html.audioOn) {
                    isPresenter
                        ? this.peerAction('me', peer_id, 'mute')
                        : this.userLog('warning', 'Only the presenter can mute the participants', 'top-end');
                } else {
                    isPresenter
                        ? this.peerAction('me', peer_id, 'unmute')
                        : this.userLog('warning', 'Only the presenter can unmute the participants', 'top-end');
                }
            });
        }
    }

    // ####################################################
    // HANDLE COMMANDS
    // ####################################################

    emitCmd(cmd) {
        if (['transcript', 'transcriptionAll'].includes(cmd?.type)) return;
        this.socket.emit('cmd', cmd);
    }

    handleCmd(cmd) {
        if (['transcript', 'transcriptionAll'].includes(cmd?.type)) return;
        switch (cmd.type) {
            case 'privacy':
                this.setVideoPrivacyStatus(cmd.peer_id, cmd.active);
                break;
            case 'roomEmoji':
                this.handleRoomEmoji(cmd);
                break;
            case 'transcriptionAll':
                this.transcription.handleTranscriptionAll(cmd);
                break;
            case 'transcript':
                this.transcription.handleTranscript(cmd);
                break;
            case 'ejectAll':
                this.handleEjectAllFromRoom(cmd);
                break;
            case 'peerAudio':
                this.handlePeerAudio(cmd);
                break;
            default:
                break;
            //...
        }
    }

    async handleEjectAllFromRoom(cmd) {
        const message = typeof cmd.message === 'string' ? cmd.message.trim() : '';
        if (message) {
            if (this._forcedExitPending || isExiting || isLeavingRoom) return;
            this._forcedExitPending = true;
            this.detachReconnectHandlers();
            try {
                this.sound('eject');
                await this.showMeetingEndedNotice(cmd.peer_name, message);
            } finally {
                this._forcedExitPending = false;
            }
        }
        if (cmd.redirect && this.isSafeRedirectURL(cmd.redirect)) return completeRoomExit(false, false, cmd.redirect);
        // Detach disconnect / reconnect handlers BEFORE exiting.
        this.detachReconnectHandlers();
        if (typeof leaveRoom === 'function') {
            leaveRoom(false);
        } else {
            this.exit();
        }
    }

    detachReconnectHandlers() {
        if (!this.socket) return;
        this.socket.off('disconnect');
        this.socket.off('connect_error');
        if (this.socket.io) {
            this.socket.io.off('reconnect_attempt');
            this.socket.io.off('reconnect');
            this.socket.io.off('reconnect_failed');
        }
    }

    showMeetingEndedNotice(fromPeerName, message) {
        const byApi = !fromPeerName || fromPeerName === 'API';
        const title = byApi ? 'Meeting ended' : `${this.sanitizeHtml(String(fromPeerName))} ended the meeting`;
        return Swal.fire({
            allowOutsideClick: false,
            allowEscapeKey: false,
            background: swalBackground,
            icon: 'warning',
            title: title,
            html: `The meeting has been closed for everyone<br><br><span class="red">Reason: ${this.sanitizeHtml(message)}</span>`,
            timer: 6000,
            timerProgressBar: true,
            didOpen: () => {
                Swal.showLoading();
            },
        });
    }

    getRoomEmojiPlacement() {
        const viewportWidth = Math.max(window.innerWidth || 0, 320);
        const viewportHeight = Math.max(window.innerHeight || 0, 320);
        const isCompactViewport = viewportWidth < 640;
        const now = Date.now();
        const burstWindow = 900;
        const maxBurstSize = isCompactViewport ? 4 : 6;
        const marginX = isCompactViewport ? 18 : 34;
        const marginY = isCompactViewport ? 96 : 124;
        const minAnchorX = viewportWidth * 0.2;
        const maxAnchorX = viewportWidth * 0.8;
        const minAnchorY = viewportHeight * 0.42;
        const maxAnchorY = viewportHeight * 0.76;

        if (now - this.roomEmojiBurstState.startedAt > burstWindow || this.roomEmojiBurstState.count >= maxBurstSize) {
            this.roomEmojiBurstState.startedAt = now;
            this.roomEmojiBurstState.count = 0;
            this.roomEmojiBurstState.anchorX = minAnchorX + Math.random() * Math.max(1, maxAnchorX - minAnchorX);
            this.roomEmojiBurstState.anchorY = minAnchorY + Math.random() * Math.max(1, maxAnchorY - minAnchorY);
        }

        const burstIndex = this.roomEmojiBurstState.count;
        this.roomEmojiBurstState.count += 1;

        const baseAngle = -90 + (burstIndex - (maxBurstSize - 1) / 2) * (isCompactViewport ? 24 : 18);
        const jitterAngle = Math.random() * 12 - 6;
        const angle = ((baseAngle + jitterAngle) * Math.PI) / 180;
        const radius = (isCompactViewport ? 18 : 24) + burstIndex * (isCompactViewport ? 14 : 18) + Math.random() * 14;
        const left = Math.min(
            viewportWidth - marginX,
            Math.max(marginX, this.roomEmojiBurstState.anchorX + Math.cos(angle) * radius)
        );
        const top = Math.min(
            viewportHeight - marginY,
            Math.max(marginY, this.roomEmojiBurstState.anchorY + Math.sin(angle) * radius * 0.6)
        );
        const drift = `${(Math.cos(angle) * (radius * 0.95) + (Math.random() * 18 - 9)).toFixed(0)}px`;
        const rise = `-${(Math.abs(Math.sin(angle)) * 70 + Math.random() * 70 + (isCompactViewport ? 120 : 165)).toFixed(0)}px`;
        const rotation = `${(Math.random() * 16 - 8).toFixed(1)}deg`;

        return {
            left,
            top,
            drift,
            rise,
            rotation,
        };
    }

    handleRoomEmoji(cmd, duration = 5000) {
        const userEmoji = document.getElementById(`userEmoji`);
        if (userEmoji) {
            const emojiDisplay = document.createElement('div');
            const placement = this.getRoomEmojiPlacement();
            const label = cmd.peer_name || 'Guest';
            const emojiIcon = document.createElement('span');
            const emojiName = document.createElement('span');

            emojiDisplay.className = 'user-emoji-burst';
            emojiDisplay.style.left = `${placement.left}px`;
            emojiDisplay.style.top = `${placement.top}px`;
            emojiDisplay.style.setProperty('--emoji-drift', placement.drift);
            emojiDisplay.style.setProperty('--emoji-rise', placement.rise);
            emojiDisplay.style.setProperty('--emoji-rotation', placement.rotation);

            emojiIcon.className = 'user-emoji-burst__icon';
            emojiIcon.textContent = cmd.emoji;
            emojiName.className = 'user-emoji-burst__name';
            emojiName.textContent = label;

            emojiDisplay.appendChild(emojiIcon);
            emojiDisplay.appendChild(emojiName);
            userEmoji.appendChild(emojiDisplay);

            setTimeout(() => {
                emojiDisplay.remove();
            }, duration);

            this.handleEmojiSound(cmd);
        }
    }

    handleEmojiSound(cmd) {
        const path = '../sounds/emoji/';
        const ext = '.mp3';
        const force = false; // respect the participant's sound preference

        switch (cmd.shortcodes) {
            case ':+1:':
            case ':ok_hand:':
                this.sound('ok', force, path, ext);
                break;
            case ':-1:':
                this.sound('boo', force, path, ext);
                break;
            case ':clap:':
                this.sound('applause', force, path, ext);
                break;
            case ':smiley:':
            case ':grinning:':
                this.sound('smile', force, path, ext);
                break;
            case ':joy:':
                this.sound('laughs', force, path, ext);
                break;
            case ':tada:':
                this.sound('congrats', force, path, ext);
                break;
            case ':open_mouth:':
                this.sound('woah', force, path, ext);
                break;
            case ':trumpet:':
                this.sound('trombone', force, path, ext);
                break;
            case ':kissing_heart:':
                this.sound('kiss', force, path, ext);
                break;
            case ':heart:':
            case ':hearts:':
                this.sound('heart', force, path, ext);
                break;
            case ':rocket:':
                this.sound('rocket', force, path, ext);
                break;
            case ':sparkles:':
            case ':star:':
            case ':star2:':
            case ':dizzy:':
                this.sound('tinkerbell', force, path, ext);
                break;
            // ...
            default:
                break;
        }
    }

    // ####################################################
    // PEER ACTION
    // ####################################################

    async peerAction(from_peer_name, id, action, emit = true, broadcast = false, info = true, msg = '') {
        const peer_id = id;

        if (emit) {
            // send...
            const data = {
                from_peer_name: this.peer_name,
                from_peer_id: this.peer_id,
                from_peer_uuid: this.peer_uuid,
                to_peer_uuid: '',
                peer_id: peer_id,
                action: action,
                message: '',
                broadcast: broadcast,
            };
            console.log('peerAction', data);

            if (!this.thereAreParticipants()) {
                if (info) return this.userLog('info', 'No participants detected', 'top-end');
            }
            if (!broadcast) {
                switch (action) {
                    case 'mute':
                        const audioMessage =
                            'The participant has been muted, and only they have the ability to unmute themselves';
                        if (isBroadcastingEnabled) {
                            const peerAudioButton = this.getId(data.peer_id + '___pAudio');
                            if (peerAudioButton) {
                                const peerAudioIcon = peerAudioButton.querySelector('i');
                                if (peerAudioIcon && peerAudioIcon.classList.contains('red')) {
                                    if (isRulesActive && isPresenter) {
                                        data.action = 'unmute';
                                        return this.confirmPeerAction(data.action, data);
                                    }
                                    return this.userLog('info', audioMessage, 'top-end');
                                }
                            }
                        } else {
                            const peerAudioStatus = this.getId(data.peer_id + '__audio');
                            if (!peerAudioStatus || peerAudioStatus.className == html.audioOff) {
                                if (isRulesActive && isPresenter) {
                                    data.action = 'unmute';
                                    return this.confirmPeerAction(data.action, data);
                                }
                                return this.userLog('info', audioMessage, 'top-end');
                            }
                        }
                        break;
                    case 'hide':
                        const videoMessage =
                            'The participant is currently hidden, and only they have the option to unhide themselves';
                        if (isBroadcastingEnabled) {
                            const peerVideoButton = this.getId(data.peer_id + '___pVideo');
                            if (peerVideoButton) {
                                const peerVideoIcon = peerVideoButton.querySelector('i');
                                if (peerVideoIcon && peerVideoIcon.classList.contains('red')) {
                                    if (isRulesActive && isPresenter) {
                                        data.action = 'unhide';
                                        return this.confirmPeerAction(data.action, data);
                                    }
                                    return this.userLog('info', videoMessage, 'top-end');
                                }
                            }
                        } else {
                            const peerVideoOff = this.getId(data.peer_id + '__videoOff');
                            if (peerVideoOff) {
                                if (isRulesActive && isPresenter) {
                                    data.action = 'unhide';
                                    return this.confirmPeerAction(data.action, data);
                                }
                                return this.userLog('info', videoMessage, 'top-end');
                            }
                        }
                    case 'stop':
                        const screenMessage =
                            'The participant screen is not shared, only the participant can initiate sharing';
                        const peerScreenButton =
                            this.getId(peer_id + '___pScreenStop') || this.getId(peer_id + '___pScreen');
                        if (peerScreenButton) {
                            const peerScreenStatus = peerScreenButton.querySelector('i');
                            if (peerScreenStatus && peerScreenStatus.classList.contains('red')) {
                                if (isRulesActive && isPresenter) {
                                    data.action = 'start';
                                    return this.confirmPeerAction(data.action, data);
                                }
                                return this.userLog('info', screenMessage, 'top-end');
                            }
                        }
                        break;
                    case 'ban':
                        if (!isRulesActive || isPresenter) {
                            const peer_info = await getRemotePeerInfo(peer_id);
                            console.log('BAN PEER', peer_info);
                            if (peer_info) {
                                data.to_peer_uuid = peer_info.peer_uuid;
                                return this.confirmPeerAction(data.action, data);
                            }
                        }
                        break;
                    default:
                        break;
                }
            }
            this.confirmPeerAction(data.action, data);
        } else {
            // receive...
            const peerActionAllowed = peer_id === this.peer_id || broadcast;
            switch (action) {
                case 'ban':
                    if (peerActionAllowed) {
                        const message = `Will ban you from the room${
                            msg ? `<br><br><span class="red">Reason: ${msg}</span>` : ''
                        }`;
                        return this.handleForcedRoomExit(from_peer_name, message, action);
                    }
                    break;
                case 'eject':
                    if (peerActionAllowed) {
                        const message = `Will eject you from the room${
                            msg ? `<br><br><span class="red">Reason: ${msg}</span>` : ''
                        }`;
                        return this.handleForcedRoomExit(from_peer_name, message, action);
                    }
                    break;
                case 'mute':
                    if (peerActionAllowed) {
                        if (this.producerExist(mediaType.audio)) {
                            await this.pauseProducer(mediaType.audio);
                            this.updatePeerInfo(this.peer_name, this.peer_id, 'audio', false);
                            this.userLog(
                                'warning',
                                from_peer_name + '  ' + _PEER.audioOff + ' has closed yours audio',
                                'top-end',
                                10000
                            );
                        }
                    }
                    break;
                case 'unmute':
                    if (peerActionAllowed) {
                        this.peerMediaStartConfirm(
                            mediaType.audio,
                            image.unmute,
                            'Enable Microphone',
                            'Allow the presenter to enable your microphone?'
                        );
                    }
                    break;
                case 'hide':
                    if (peerActionAllowed) {
                        this.closeProducer(mediaType.video, 'moderator');
                        this.userLog(
                            'warning',
                            from_peer_name + '  ' + _PEER.videoOff + ' has closed yours video',
                            'top-end',
                            10000
                        );
                    }
                    break;
                case 'unhide':
                    if (peerActionAllowed) {
                        this.peerMediaStartConfirm(
                            mediaType.video,
                            image.unhide,
                            'Enable Camera',
                            'Allow the presenter to enable your camera?'
                        );
                    }
                    break;
                case 'stop':
                    if (this.isScreenShareSupported) {
                        if (peerActionAllowed) {
                            this.closeProducer(mediaType.screen, 'moderator');
                            this.userLog(
                                'warning',
                                from_peer_name + '  ' + _PEER.screenOff + ' has closed yours screen share',
                                'top-end',
                                10000
                            );
                        }
                    }
                    break;
                case 'start':
                    if (peerActionAllowed) {
                        this.peerMediaStartConfirm(
                            mediaType.screen,
                            image.start,
                            'Start Screen share',
                            'Allow the presenter to start your screen share?'
                        );
                    }
                    break;
                case 'noiseOn':
                case 'noiseOff':
                    if (peerActionAllowed) {
                        const enabled = action === 'noiseOn';
                        this.applyPeerNoiseSuppression(
                            enabled,
                            `${from_peer_name} has ${enabled ? 'enabled' : 'disabled'} your noise suppression`
                        );
                    }
                    break;
                case 'noiseToggle':
                    if (peerActionAllowed) {
                        const enabled = !localStorageSettings.mic_noise_suppression;
                        this.applyPeerNoiseSuppression(
                            enabled,
                            `${from_peer_name} has ${enabled ? 'enabled' : 'disabled'} your noise suppression`
                        );
                    }
                    break;
                default:
                    break;
                //...
            }
        }
    }

    // Presenter-set state: not marked as the user's own choice, participants can still change it
    applyPeerNoiseSuppression(enabled, message) {
        if (!BUTTONS.settings.customNoiseSuppression || !this.isRNNoiseSupported) return;
        localStorageSettings.mic_noise_suppression = enabled;
        if (switchNoiseSuppression) switchNoiseSuppression.checked = enabled;
        this.setNoiseSuppression(enabled)?.catch(() => this.userLog('warning', 'Microphone input was lost; select a microphone to resume audio', 'top-end', 6000));
        this.userLog(enabled ? 'success' : 'warning', message, 'top-end', 6000);
    }

    peerMediaStartConfirm(type, imageUrl, title, text) {
        sound('notify');
        Swal.fire({
            background: swalBackground,
            position: 'center',
            imageUrl: imageUrl,
            title: title,
            text: text,
            showCancelButton: true,
            confirmButtonText:
                type === mediaType.audio
                    ? 'Turn on microphone'
                    : type === mediaType.video
                      ? 'Turn on camera'
                      : 'Share screen',
            cancelButtonText: 'Cancel',
            showClass: { popup: 'animate__animated animate__fadeInDown' },
            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
        }).then(async (result) => {
            if (result.isConfirmed) {
                switch (type) {
                    case mediaType.audio:
                        this.producerExist(mediaType.audio)
                            ? await this.resumeProducer(mediaType.audio)
                            : await this.produce(mediaType.audio, microphoneSelect.value);
                        this.updatePeerInfo(this.peer_name, this.peer_id, 'audio', true);
                        break;
                    case mediaType.video:
                        await this.produce(mediaType.video, videoSelect.value);
                        break;
                    case mediaType.screen:
                        await this.produce(mediaType.screen);
                        break;
                    default:
                        break;
                }
            }
        });
    }

    async handleForcedRoomExit(fromPeerName, message, action) {
        if (this._forcedExitPending || isExiting) return;
        this._forcedExitPending = true;
        const previousRecShowInfo = recShowInfo;
        try {
            // Keep recording information from replacing the ejection notice and starting another exit.
            recShowInfo = false;
            this.exit(true);
            this.sound(action);
            if (isLeavingRoom || this.isAwaitingRecordingDownload()) {
                await completeRoomExit();
            } else {
                await this.peerActionProgress(fromPeerName, message, 5000, action);
            }
        } finally {
            recShowInfo = previousRecShowInfo;
            this._forcedExitPending = false;
        }
    }

    peerActionProgress(tt, msg, time, action = 'na') {
        return Swal.fire({
            allowOutsideClick: false,
            background: swalBackground,
            icon: action == 'eject' ? 'warning' : 'success',
            title: tt,
            html: msg,
            timer: time,
            timerProgressBar: true,
            didOpen: () => {
                Swal.showLoading();
            },
        }).then(() => {
            switch (action) {
                case 'refresh':
                    getRoomParticipants();
                    break;
                case 'ban':
                case 'eject':
                    return completeRoomExit();
                default:
                    break;
            }
        });
    }

    confirmPeerAction(action, data) {
        console.log('Confirm peer action', action);
        switch (action) {
            case 'ban':
                let banConfirmed = false;
                Swal.fire({
                    background: swalBackground,
                    position: 'center',
                    imageUrl: image.forbidden,
                    title: 'Ban current participant',
                    input: 'text',
                    inputPlaceholder: 'Ban reason',
                    ...swalDestructiveOptions(),
                    confirmButtonText: 'Ban participant',
                    cancelButtonText: 'Cancel',
                    showClass: { popup: 'animate__animated animate__fadeInDown' },
                    hideClass: { popup: 'animate__animated animate__fadeOutUp' },
                })
                    .then((result) => {
                        if (result.isConfirmed) {
                            banConfirmed = true;
                            const message = result.value;
                            if (message) data.message = message;
                            this.socket.emit('peerAction', data);
                            let peer = this.getId(data.peer_id);
                            if (peer) {
                                peer.parentNode.removeChild(peer);
                                participantsCount--;
                                refreshParticipantsCount(participantsCount);
                            }
                        }
                    })
                    .then(() => {
                        if (banConfirmed) this.peerActionProgress(action, 'In progress, wait...', 6000, 'refresh');
                    });
                break;
            case 'eject':
                let ejectConfirmed = false;
                let whoEject = data.broadcast ? 'All participants except yourself?' : 'current participant?';
                Swal.fire({
                    background: swalBackground,
                    position: 'center',
                    imageUrl: data.broadcast ? image.users : image.user,
                    title: 'Eject ' + whoEject,
                    input: 'text',
                    inputPlaceholder: 'Eject reason',
                    ...swalDestructiveOptions(),
                    confirmButtonText: data.broadcast ? 'Eject everyone' : 'Eject participant',
                    cancelButtonText: 'Cancel',
                    showClass: { popup: 'animate__animated animate__fadeInDown' },
                    hideClass: { popup: 'animate__animated animate__fadeOutUp' },
                })
                    .then((result) => {
                        if (result.isConfirmed) {
                            ejectConfirmed = true;
                            const message = result.value;
                            if (message) data.message = message;
                            if (!data.broadcast) {
                                this.socket.emit('peerAction', data);
                                let peer = this.getId(data.peer_id);
                                if (peer) {
                                    peer.parentNode.removeChild(peer);
                                    participantsCount--;
                                    refreshParticipantsCount(participantsCount);
                                }
                            } else {
                                this.socket.emit('peerAction', data);
                                let actionButton = this.getId(action + 'AllButton');
                                if (actionButton) actionButton.style.display = 'none';
                                participantsCount = 1;
                                refreshParticipantsCount(participantsCount);
                            }
                        }
                    })
                    .then(() => {
                        if (ejectConfirmed) this.peerActionProgress(action, 'In progress, wait...', 6000, 'refresh');
                    });
                break;
            case 'mute':
            case 'unmute':
            case 'hide':
            case 'unhide':
            case 'stop':
            case 'start':
                let muteHideStopConfirmed = false;
                let who = data.broadcast ? 'everyone except yourself?' : 'current participant?';
                let imageUrl, title, text;
                switch (action) {
                    case 'mute':
                        imageUrl = image.mute;
                        title = 'Mute ' + who;
                        text =
                            'Once muted, only the presenter will be able to unmute participants, but participants can unmute themselves at any time';
                        break;
                    case 'unmute':
                        imageUrl = image.unmute;
                        title = 'Unmute ' + who;
                        text = 'A pop-up message will appear to prompt and allow this action.';
                        break;
                    case 'hide':
                        title = 'Hide ' + who;
                        imageUrl = image.hide;
                        text =
                            'Once hidden, only the presenter will be able to unhide participants, but participants can unhide themselves at any time';
                        break;
                    case 'unhide':
                        title = 'Unhide ' + who;
                        imageUrl = image.unhide;
                        text = 'A pop-up message will appear to prompt and allow this action.';
                        break;
                    case 'stop':
                        imageUrl = image.stop;
                        title = 'Stop screen share to the ' + who;
                        text =
                            "Once stopped, only the presenter will be able to start the participants' screens, but participants can start their screens themselves at any time";
                        break;
                    case 'start':
                        imageUrl = image.start;
                        title = 'Start screen share to the ' + who;
                        text = 'A pop-up message will appear to prompt and allow this action.';
                        break;
                    default:
                        break;
                }
                Swal.fire({
                    background: swalBackground,
                    position: 'center',
                    imageUrl: imageUrl,
                    title: title,
                    text: text,
                    showCancelButton: true,
                    confirmButtonText: {
                        mute: 'Mute',
                        unmute: 'Unmute',
                        hide: 'Hide',
                        unhide: 'Show',
                        stop: 'Stop',
                        start: 'Start',
                    }[action],
                    cancelButtonText: 'Cancel',
                    showClass: { popup: 'animate__animated animate__fadeInDown' },
                    hideClass: { popup: 'animate__animated animate__fadeOutUp' },
                })
                    .then((result) => {
                        if (result.isConfirmed) {
                            muteHideStopConfirmed = true;
                            if (!data.broadcast) {
                                switch (action) {
                                    case 'mute':
                                        let peerAudioButton = this.getId(data.peer_id + '___pAudio');
                                        if (peerAudioButton) peerAudioButton.innerHTML = _PEER.audioOff;
                                        break;
                                    case 'hide':
                                        let peerVideoButton = this.getId(data.peer_id + '___pVideo');
                                        if (peerVideoButton) peerVideoButton.innerHTML = _PEER.videoOff;
                                        break;
                                    case 'stop':
                                        let peerScreenButton = this.getId(data.peer_id + '___pScreen');
                                        if (peerScreenButton) peerScreenButton.innerHTML = _PEER.screenOff;
                                        break;
                                    default:
                                        break;
                                }
                                this.socket.emit('peerAction', data);
                            } else {
                                this.socket.emit('peerAction', data);
                                let actionButton = this.getId(action + 'AllButton');
                                if (actionButton) actionButton.style.display = 'none';
                            }
                        }
                    })
                    .then(() => {
                        if (muteHideStopConfirmed)
                            this.peerActionProgress(action, 'In progress, wait...', 2000, 'refresh');
                    });
                break;
            case 'noiseOn':
            case 'noiseOff':
                const noiseEnabled = action === 'noiseOn';
                Swal.fire({
                    background: swalBackground,
                    position: 'center',
                    imageUrl: image.noiseSuppression,
                    title: noiseEnabled
                        ? 'Enable noise suppression for everyone except yourself?'
                        : 'Disable noise suppression for everyone except yourself?',
                    text: 'Participants can still change it from their audio settings',
                    showCancelButton: true,
                    confirmButtonText: noiseEnabled ? 'Enable' : 'Disable',
                    cancelButtonText: 'Cancel',
                    showClass: { popup: 'animate__animated animate__fadeInDown' },
                    hideClass: { popup: 'animate__animated animate__fadeOutUp' },
                }).then((result) => {
                    if (result.isConfirmed) {
                        this.socket.emit('peerAction', data);
                        this.userLog('success', `Noise suppression ${noiseEnabled ? 'enabled' : 'disabled'} for all`);
                    }
                });
                break;
            case 'noiseToggle':
                Swal.fire({
                    background: swalBackground,
                    position: 'center',
                    imageUrl: image.noiseSuppression,
                    title: 'Toggle noise suppression for the current participant?',
                    text: 'The participant can still change it from their audio settings',
                    showCancelButton: true,
                    confirmButtonText: 'Toggle',
                    cancelButtonText: 'Cancel',
                    showClass: { popup: 'animate__animated animate__fadeInDown' },
                    hideClass: { popup: 'animate__animated animate__fadeOutUp' },
                }).then((result) => {
                    if (result.isConfirmed) {
                        this.socket.emit('peerAction', data);
                        this.userLog('success', 'Noise suppression toggled for the participant');
                    }
                });
                break;
            default:
                break;
            //...
        }
    }

    peerGuestNotAllowed(action) {
        console.log('peerGuestNotAllowed', action);
        switch (action) {
            case 'audio':
                this.userLog('warning', 'Only the presenter can mute/unmute participants', 'top-end');
                break;
            case 'video':
                this.userLog('warning', 'Only the presenter can hide/show participants', 'top-end');
                break;
            case 'screen':
                this.userLog('warning', 'Only the presenter can start/stop the screen of participants', 'top-end');
                break;
            default:
                break;
        }
    }

    // ####################################################
    // SEARCH PEER FILTER
    // ####################################################

    searchPeer() {
        const searchParticipantsFromList = this.getId('searchParticipantsFromList');
        const searchFilter = (searchParticipantsFromList?.value || '').toUpperCase();
        const participantsList = this.getId('participantsList');
        const participantsListItems = Array.from(participantsList?.children || []).filter(
            (item) => item.tagName === 'LI'
        );

        for (const li of participantsListItems) {
            const participantName = (
                li.getAttribute('data-to-name') ||
                li.querySelector('.name')?.textContent ||
                ''
            ).toUpperCase();
            const shouldDisplay = participantName.includes(searchFilter);
            li.style.display = shouldDisplay ? '' : 'none';
        }
    }

    // ####################################################
    // FILTER PEER WITH RAISE HAND
    // ####################################################

    toggleRaiseHands() {
        const participantsList = this.getId('participantsList');
        const participantsListItems = participantsList.getElementsByTagName('li');

        for (let i = 0; i < participantsListItems.length; i++) {
            const li = participantsListItems[i];
            const hasPulsateClass = li.querySelector('i.pulsate') !== null;
            const shouldDisplay = (hasPulsateClass && !this.isToggleRaiseHand) || this.isToggleRaiseHand;
            li.style.display = shouldDisplay ? '' : 'none';
        }
        this.isToggleRaiseHand = !this.isToggleRaiseHand;
        setColor(participantsRaiseHandBtn, this.isToggleRaiseHand ? '#FFD700' : 'white');
    }

    // ####################################################
    // FILTER PEER WITH UNREAD MESSAGES
    // ####################################################

    toggleUnreadMsg() {
        const participantsList = this.getId('participantsList');
        const participantsListItems = participantsList.getElementsByTagName('li');

        for (let i = 0; i < participantsListItems.length; i++) {
            const li = participantsListItems[i];
            const shouldDisplay =
                (li.classList.contains('pulsate') && !this.isToggleUnreadMsg) || this.isToggleUnreadMsg;
            li.style.display = shouldDisplay ? '' : 'none';
        }
        this.isToggleUnreadMsg = !this.isToggleUnreadMsg;
        setColor(participantsUnreadMessagesBtn, this.isToggleUnreadMsg ? 'lime' : 'white');
    }

    // ####################################################
    // SHOW PEER ABOUT AND MESSAGES
    // ####################################################

    filterPrivateMessage(item, peerId) {
        if (!item) return;
        const from = item.getAttribute('data-from-id');
        const to = item.getAttribute('data-to-id');
        const visible = !['all', 'ChatGPT', 'DeepSeek'].includes(peerId) &&
            ((from === peerId && to === this.peer_id) || (to === peerId && from === this.peer_id));
        item.style.display = visible ? '' : 'none';
    }

    showPeerAboutAndMessages(peer_id, peer_name, peer_avatar = false, event = null) {
        // Early moderator guards: refuse to switch (and to mutate any state) when the
        // requested chat is currently blocked by the moderator.
        if (peer_id === 'ChatGPT' && this._moderator.chat_cant_chatgpt) {
            return userLog('warning', 'The moderator does not allow you to chat with ChatGPT', 'top-end', 6000);
        }
        if (peer_id === 'DeepSeek' && this._moderator.chat_cant_deep_seek) {
            return userLog('warning', 'The moderator does not allow you to chat with DeepSeek', 'top-end', 6000);
        }
        if (peer_id === 'all' && this._moderator.chat_cant_publicly) {
            return userLog('warning', 'The moderator does not allow you to chat publicly', 'top-end', 6000);
        }
        if (!['all', 'ChatGPT', 'DeepSeek'].includes(peer_id) && this._moderator.chat_cant_privately) {
            return userLog('warning', 'The moderator does not allow you to chat privately', 'top-end', 6000);
        }

        if (!this.getId(peer_id) || this.chatDraftsDisposed) return;
        this.hidePeerMessages();

        this.stopChatTyping();
        this.switchChatDraft(peer_id);

        this.chatPeerId = peer_id;
        this.chatPeerName = peer_name;
        this.chatPeerAvatar = peer_avatar;
        this.renderChatTyping();

        const chatAbout = this.getId('chatAbout');
        const participant = this.getId(peer_id);
        const participantsList = this.getId('participantsList');
        const chatPrivateMessages = this.getId('chatPrivateMessages');
        const messagePrivateListItems = chatPrivateMessages.getElementsByTagName('li');
        const participantsListItems = participantsList.getElementsByTagName('li');
        const avatarImg = getParticipantAvatar(peer_name, peer_avatar);

        const generateChatAboutHTML = (imgSrc, title, status = 'online', participants = '', category = '') => {
            const isSensitiveChat = !['all', 'ChatGPT', 'DeepSeek'].includes(peer_id) && title.length > 15;
            const truncatedTitle = isSensitiveChat ? `${title.substring(0, 10)}*****` : title;
            const categoryHTML = category ? `<span class="chat-header-category">${category}</span>` : '';
            const statusText =
                category === 'AI ASSISTANT'
                    ? 'Assistant replies are visible only to you'
                    : peer_id === 'all'
                      ? `Everyone in room ${participants}`
                      : `${status}`;
            return `
                <a data-toggle="modal" data-target="#view_info">
                    <img alt="avatar" />
                </a>
                <div class="chat-about">
                    ${categoryHTML}
                    <h6 class="mb-0"></h6>
                    <span class="status">
                        ${icons.statusCircle(status)} ${statusText}
                    </span>
                </div>
            `;
        };

        const setChatAbout = (imgSrc, title, ...args) => {
            chatAbout.innerHTML = generateChatAboutHTML('', '', ...args);
            chatAbout.querySelector('img')?.setAttribute('src', imgSrc);
            const heading = chatAbout.querySelector('h6');
            if (heading) heading.textContent = String(title || '');
        };

        // CURRENT SELECTED PEER
        for (let i = 0; i < participantsListItems.length; i++) {
            participantsListItems[i].classList.remove('active');
        }

        // Clear pulsate and unread indicators for selected peer
        const selectedLi = this.getId(peer_id);
        if (selectedLi) selectedLi.classList.remove('pulsate');

        if (!['all', 'ChatGPT', 'DeepSeek'].includes(peer_id)) {
            // unread-count badge cleared by updateUnreadCountBadge below
        }

        // Clear unread count badge for selected peer
        this.unreadMessageCounts[peer_id] = 0;
        this.updateUnreadCountBadge(peer_id);

        participant.classList.add('active');

        isChatGPTOn = false;
        isDeepSeekOn = false;

        console.log('Display messages', peer_id);

        switch (peer_id) {
            case 'ChatGPT':
                if (this._moderator.chat_cant_chatgpt) {
                    return userLog('warning', 'The moderator does not allow you to chat with ChatGPT', 'top-end', 6000);
                }
                isChatGPTOn = true;
                setChatAbout(image.chatgpt, 'ChatGPT', 'online', '', 'AI ASSISTANT');
                this.getId('chatGPTMessages').style.display = 'block';
                break;
            case 'DeepSeek':
                if (this._moderator.chat_cant_deep_seek) {
                    return userLog(
                        'warning',
                        'The moderator does not allow you to chat with DeepSeek',
                        'top-end',
                        6000
                    );
                }
                isDeepSeekOn = true;
                setChatAbout(image.deepSeek, 'DeepSeek', 'online', '', 'AI ASSISTANT');
                this.getId('deepSeekMessages').style.display = 'block';
                break;
            case 'all':
                if (this._moderator.chat_cant_publicly) {
                    return userLog('warning', 'The moderator does not allow you to chat publicly', 'top-end', 6000);
                }
                setChatAbout(image.all, 'Public chat', 'online', participantsCount);
                this.getId('chatPublicMessages').style.display = 'block';
                break;
            default:
                if (this._moderator.chat_cant_privately) {
                    return userLog('warning', 'The moderator does not allow you to chat privately', 'top-end', 6000);
                }
                setChatAbout(avatarImg, peer_name);
                chatPrivateMessages.style.display = 'block';
                for (let i = 0; i < messagePrivateListItems.length; i++) {
                    const li = messagePrivateListItems[i];
                    this.filterPrivateMessage(li, peer_id);
                }
                break;
        }

        // Update placeholder, and empty notice
        const displayName = peer_id === 'all' ? 'Public chat' : peer_name;

        // Native (human) translation for dynamically-set strings; falls back to English when inactive.
        const t = (s) => (window.i18n && typeof window.i18n.t === 'function' ? window.i18n.t(s) : s);

        const chatMsg = this.getId('chatMessage');
        if (chatMsg) {
            const isAI = ['ChatGPT', 'DeepSeek'].includes(peer_id);
            chatMsg.placeholder = isAI ? `Ask ${peer_name} anything...` : t('Type a message...');
        }

        const emptyTitle = document.querySelector('.empty-chat-title');
        if (emptyTitle) emptyTitle.textContent = t('Start with {name}').replace('{name}', t(displayName));

        const clickedElement = event ? event.target : null;
        if (!event || (clickedElement.tagName != 'BUTTON' && clickedElement.tagName != 'I')) {
            if ((this.isMobileDevice || this.isChatPinned) && (!plist || !plist.classList.contains('hidden'))) {
                this.toggleShowParticipants();
            }
        }
    }

    hidePeerMessages() {
        elemDisplay('chatGPTMessages', false);
        elemDisplay('deepSeekMessages', false);
        elemDisplay('chatPublicMessages', false);
        elemDisplay('chatPrivateMessages', false);
    }

    // ####################################################
    // UPDATE ROOM MODERATOR
    // ####################################################

    updateRoomModerator(data) {
        if (!isRulesActive || isPresenter) {
            if (data.type === 'screen_annotations_cant_draw') {
                this._moderator.screen_annotations_cant_draw = data.status;
                if (typeof VideoDrawingOverlay !== 'undefined') VideoDrawingOverlay.refreshPermissions();
            }
            const moderator = this.getModeratorData(data);
            this.socket.emit('updateRoomModerator', moderator);
        }
    }

    updateRoomModeratorALL(data) {
        if (!isRulesActive || isPresenter) {
            const moderator = this.getModeratorData(data);
            this.socket.emit('updateRoomModeratorALL', moderator);
        }
    }

    getModeratorData(data) {
        return {
            peer_name: this.peer_name,
            peer_uuid: this.peer_uuid,
            moderator: data,
        };
    }

    handleUpdateRoomModerator(data) {
        switch (data.type) {
            case 'video_start_privacy':
                // Policy flag only: never applies privacy to an already-joined peer
                this._moderator.video_start_privacy = data.status;
                if (isPresenter) rc.roomMessage('video_start_privacy', data.status);
                break;
            case 'audio_start_muted':
                this._moderator.audio_start_muted = data.status;
                if (isPresenter) rc.roomMessage('audio_start_muted', data.status);
                break;
            case 'video_start_hidden':
                this._moderator.video_start_hidden = data.status;
                if (isPresenter) rc.roomMessage('video_start_hidden', data.status);
                break;
            case 'noise_suppression_start_off':
                // Policy flag only: applied when someone joins, current peers use the "all participants" action
                this._moderator.noise_suppression_start_off = data.status;
                if (isPresenter) rc.roomMessage('noise_suppression_start_off', data.status);
                break;
            case 'audio_cant_unmute':
                this._moderator.audio_cant_unmute = data.status;
                this._moderator.audio_cant_unmute ? hide(tabAudioDevicesBtn) : show(tabAudioDevicesBtn);
                updateDevicesNavLabel();
                rc.roomMessage('audio_cant_unmute', data.status);
                break;
            case 'video_cant_unhide':
                this._moderator.video_cant_unhide = data.status;
                this._moderator.video_cant_unhide ? hide(tabVideoDevicesBtn) : show(tabVideoDevicesBtn);
                if (this._moderator.video_cant_unhide) hide(tabVirtualBackgroundBtn);
                updateDevicesNavLabel();
                rc.roomMessage('video_cant_unhide', data.status);
                break;
            case 'screen_cant_share':
                this._moderator.screen_cant_share = data.status;
                rc.roomMessage('screen_cant_share', data.status);
                break;
            case 'screen_annotations_cant_draw':
                this._moderator.screen_annotations_cant_draw = data.status;
                if (typeof VideoDrawingOverlay !== 'undefined') VideoDrawingOverlay.refreshPermissions();
                rc.roomMessage('screen_annotations_cant_draw', data.status);
                break;
            case 'chat_cant_privately':
                this._moderator.chat_cant_privately = data.status;
                rc.roomMessage('chat_cant_privately', data.status);
                break;
            case 'chat_cant_publicly':
                this._moderator.chat_cant_publicly = data.status;
                rc.roomMessage('chat_cant_publicly', data.status);
                break;
            case 'chat_cant_chatgpt':
                this._moderator.chat_cant_chatgpt = data.status;
                rc.roomMessage('chat_cant_chatgpt', data.status);
                break;
            case 'media_cant_sharing':
                this._moderator.media_cant_sharing = data.status;
                rc.roomMessage('media_cant_sharing', data.status);
                break;
            case 'polls_cant_create':
                this._moderator.polls_cant_create = data.status;
                rc.roomMessage('polls_cant_create', data.status);
                break;
            default:
                break;
        }
        // Keep this peer's moderator panel in sync when another presenter changes a rule
        if (typeof updateModeratorSwitchUI === 'function') updateModeratorSwitchUI(data.type, data.status);
    }

    handleUpdateRoomModeratorALL(data) {
        this._moderator = data;
        if (typeof VideoDrawingOverlay !== 'undefined') VideoDrawingOverlay.refreshPermissions();
        console.log('Update Room Moderator data all', this._moderator);
        // Reflect the full moderator state on the switches so every presenter stays aligned
        if (typeof loadModeratorDataFromRoom === 'function') loadModeratorDataFromRoom();
    }

    getModerator() {
        console.log('Get Moderator', this._moderator);
        return this._moderator;
    }

    // ####################################################
    // FOLLOW ME
    // ####################################################

    applyPendingFollowMe() {
        if (!this._pendingFollowMe) return;
        const { peerId, action } = this._pendingFollowMe;
        this._pendingFollowMe = null;

        this.userLog('info', `${icons.moderator} Moderator has Everyone Follows Me enabled`, 'top-end');

        if (peerId && action) {
            setTimeout(() => {
                if (action === 'pin') {
                    this.followMePin(peerId);
                } else if (action === 'focus') {
                    this.followMeFocus(peerId);
                }
            }, 1000);
        }
    }

    handleFollowMeData = (data) => {
        console.log('SocketOn Follow me', data);
        this.handleFollowMe(data);
    };

    toggleFollowMe(enabled) {
        this.isFollowMeActive = enabled;
        this.emitFollowMe({ action: 'toggle', status: enabled });
        if (enabled) {
            if (this.isVideoPinned && this.pinnedVideoPlayerId) {
                const videoEl = this.getId(this.pinnedVideoPlayerId);
                const peerId = videoEl ? videoEl.getAttribute('name') : null;
                if (peerId) {
                    this.emitFollowMe({ action: 'pin', peerId: peerId });
                }
            }
            if (isHideALLVideosActive) {
                const focused = this.videoMediaContainer.querySelector('[focus-mode]');
                if (focused) {
                    const focusedVideo = focused.querySelector('video[name]');
                    const peerId = focusedVideo ? focusedVideo.getAttribute('name') : null;
                    if (peerId) {
                        this.emitFollowMe({ action: 'focus', peerId: peerId });
                    }
                }
            }
        }
        if (!enabled) {
            this.emitFollowMe({ action: 'unpin' });
            this.emitFollowMe({ action: 'unfocus' });
        }
    }

    emitFollowMe(data) {
        if (!isPresenter) return;
        this.socket.emit('followMe', {
            peer_name: this.peer_name,
            peer_uuid: this.peer_uuid,
            ...data,
        });
    }

    handleFollowMe(data) {
        if (isPresenter) return;

        switch (data.action) {
            case 'toggle':
                data.status
                    ? this.userLog('info', `${icons.moderator} Moderator enabled: Everyone Follows Me`, 'top-end')
                    : this.userLog('info', `${icons.moderator} Moderator disabled: Everyone Follows Me`, 'top-end');
                break;
            case 'pin':
                this.followMePin(data.peerId);
                break;
            case 'unpin':
                this.followMeUnpin();
                break;
            case 'focus':
                this.followMeFocus(data.peerId);
                break;
            case 'unfocus':
                this.followMeUnfocus(data.peerId);
                break;
            default:
                break;
        }
    }

    followMePin(peerId) {
        if (this.isVideoPinned) {
            this.followMeUnpin();
        }
        const videoEl = this.getVideoElementByPeerId(peerId);
        if (videoEl) {
            const btnPn = this.getId(`${videoEl.id}__pin`);
            if (btnPn) {
                btnPn.click();
                return;
            }
        }
        console.warn('Follow me pin: no video found for peer', peerId);
    }

    followMeUnpin() {
        if (!this.isVideoPinned || !this.pinnedVideoPlayerId) return;
        const btnPn = this.getId(`${this.pinnedVideoPlayerId}__pin`);
        if (btnPn) {
            btnPn.click();
        }
    }

    followMeFocus(peerId) {
        if (isHideALLVideosActive) {
            this.followMeUnfocus();
        }
        const videoEl = this.getVideoElementByPeerId(peerId);
        if (videoEl) {
            const containerId = videoEl.id + '__video';
            const container = this.getId(containerId);
            if (container) {
                this.toggleFocusMode(containerId);
                return;
            }
        }
        console.warn('Follow me focus: no video found for peer', peerId);
    }

    followMeUnfocus(peerId) {
        if (!isHideALLVideosActive) return;
        const focused = this.videoMediaContainer.querySelector('[focus-mode]');
        if (focused) {
            this.toggleFocusMode(focused.id);
        }
    }

    getVideoElementByPeerId(peerId) {
        const videos = document.querySelectorAll('video[name]');
        for (const video of videos) {
            if (video.getAttribute('name') === peerId) return video;
        }
        return null;
    }

    getParticipantMediaElementByPeerId(peerId) {
        return this.getVideoElementByPeerId(peerId) || this.getId(peerId + '__img');
    }

    getAutoPinVideoElement() {
        if (this.isVideoPinned && this.pinnedVideoPlayerId) {
            return this.getId(this.pinnedVideoPlayerId);
        }

        const presenterIds = [];
        if (this.peer_info.peer_presenter) presenterIds.push(this.peer_id);
        for (const peer of this.peers.values()) {
            const peerInfo = peer?.peer_info;
            if (peerInfo?.peer_presenter) presenterIds.push(peerInfo.peer_id);
        }
        for (const presenterId of new Set(presenterIds)) {
            const presenterMediaElement = this.getParticipantMediaElementByPeerId(presenterId);
            if (presenterMediaElement) return presenterMediaElement;
        }

        const dominantMediaElementId = this._dominantSpeakerState?.prevMediaElementId;
        const dominantMediaElement = dominantMediaElementId ? this.getId(dominantMediaElementId) : null;
        if (dominantMediaElement) return dominantMediaElement;

        return Array.from(
            this.videoMediaContainer.querySelectorAll('video[name], [data-camera-off="true"] > img')
        ).find((mediaElement) => this.getId(`${mediaElement.id}__pin`));
    }

    autoPinVideoForLayout() {
        if (this.isVideoPinned) return true;
        const videoEl = this.getAutoPinVideoElement();
        const pinButton = videoEl ? this.getId(`${videoEl.id}__pin`) : null;
        if (!pinButton) return false;
        pinButton.click();
        return this.isVideoPinned;
    }

    // ####################################################
    // PIN PEER FROM PARTICIPANTS LIST
    // ####################################################

    togglePinPeer(peerId) {
        if (this.isMobileDevice) {
            return this.userLog('info', 'Pin video is not supported on mobile devices', 'top-end');
        }

        const videoEl = this.getVideoElementByPeerId(peerId);
        const btnPn = videoEl ? this.getId(`${videoEl.id}__pin`) : null;

        if (!btnPn) {
            return this.userLog('info', 'No video available to pin for this participant', 'top-end');
        }

        btnPn.click();

        if (isParticipantsListOpen) getRoomParticipants();
    }

    // ####################################################
    // UPDATE PEER INFO
    // ####################################################

    updatePeerInfo(peer_name, peer_id, type, status, emit = true, presenter = false) {
        if (emit) {
            switch (type) {
                case 'audio':
                    this.setIsAudio(peer_id, status);
                    break;
                case 'video':
                    this.setIsVideo(status);
                    break;
                case 'screen':
                    this.setIsScreen(status);
                    break;
                case 'hand':
                    this.peer_info.peer_hand = status;
                    const peer_hand = this.getPeerHandBtn(peer_id);
                    if (status) {
                        if (peer_hand) peer_hand.style.display = 'inline-flex';
                        this.event(_EVENTS.raiseHand);
                        this.sound('raiseHand');
                    } else {
                        if (peer_hand) peer_hand.style.display = 'none';
                        this.event(_EVENTS.lowerHand);
                    }
                    break;
                case 'avatar':
                    this.peer_avatar = status;
                    this.peer_info.peer_avatar = status;
                    this.setVideoAvatarImgName(peer_id + '__img', peer_name, status);
                    break;
                default:
                    break;
            }
            const data = {
                room_id: this.room_id,
                peer_name: peer_name,
                peer_id: peer_id,
                type: type,
                status: status,
                broadcast: true,
            };
            this.socket.emit('updatePeerInfo', data);
        } else {
            const canUpdateMediaStatus = !isBroadcastingEnabled || (isBroadcastingEnabled && presenter);
            switch (type) {
                case 'audio':
                    if (canUpdateMediaStatus) this.setPeerAudio(peer_id, status);
                    break;
                case 'video':
                    break;
                case 'screen':
                    break;
                case 'hand':
                    const peer_hand = this.getPeerHandBtn(peer_id);
                    if (status) {
                        if (peer_hand) peer_hand.style.display = 'inline-flex';
                        this.userLog(
                            'warning',
                            peer_name + '  ' + _PEER.raiseHand + ' has raised the hand',
                            'top-end',
                            10000
                        );
                        this.sound('raiseHand');
                    } else {
                        if (peer_hand) peer_hand.style.display = 'none';
                    }
                    break;
                case 'avatar':
                    this.setVideoAvatarImgName(peer_id + '__img', peer_name, status);
                    break;
                default:
                    break;
            }
        }
        if (isParticipantsListOpen) getRoomParticipants();
    }

    checkPeerInfoStatus(peer_info) {
        let peer_id = peer_info.peer_id;
        let peer_hand_status = peer_info.peer_hand;
        if (peer_hand_status) {
            let peer_hand = this.getPeerHandBtn(peer_id);
            if (peer_hand) peer_hand.style.display = 'flex';
        }
        //...
    }

    popupPeerInfo(id, peer_info) {
        if (this.showPeerInfo && !this.isMobileDevice) {
            // Format the peer info into a structured string
            const peerInfoFormatted = this.getPeerUiInfos();

            // Apply the improved Tippy.js tooltip
            this.setTippy(
                id,
                `<div style="font-family: Arial, sans-serif; font-size: 14px; line-height: 1.5;">${peerInfoFormatted}</div>`,
                'top-start',
                true
            );
        }
    }

    getPeerUiInfos() {
        // console.log('PEER_INFO', peer_info);
        const {
            join_data_time,
            peer_name,
            peer_presenter,
            is_desktop_device,
            is_mobile_device,
            is_tablet_device,
            is_ipad_pro_device,
            os_name,
            os_version,
            browser_name,
            browser_version,
        } = peer_info;

        const emojiPeerInfo = [
            { label: 'Join Time', value: join_data_time, emoji: '⏰' },
            { label: 'Name', value: peer_name, emoji: '👤' },
            { label: 'Presenter', value: peer_presenter ? 'Yes' : 'No', emoji: peer_presenter ? '⭐' : '🎤' },
            { label: 'Desktop Device', value: is_desktop_device ? 'Yes' : 'No', emoji: '💻' },
            { label: 'Mobile Device', value: is_mobile_device ? 'Yes' : 'No', emoji: '📱' },
            { label: 'Tablet Device', value: is_tablet_device ? 'Yes' : 'No', emoji: '📲' },
            { label: 'iPad Pro', value: is_ipad_pro_device ? 'Yes' : 'No', emoji: '📱' },
            { label: 'OS', value: `${os_name} ${os_version}`, emoji: '🖥️' },
            { label: 'Browser', value: `${browser_name} ${browser_version}`, emoji: '🌐' },
        ];

        // Format the peer info into a structured string
        return emojiPeerInfo.map((item) => `${item.emoji} <b>${item.label}:</b> ${item.value}`).join('<br/>');
    }

    // ##############################################
    // RTMP Custom Destination
    // ##############################################

    initRtmpCustomDestination() {
        const rtmpPresets = {
            YouTube: { url: 'rtmp://a.rtmp.youtube.com/live2', placeholder: 'YouTube stream key' },
            Facebook: { url: 'rtmps://live-api-s.facebook.com:443/rtmp', placeholder: 'Facebook stream key' },
            Twitch: { url: 'rtmp://live.twitch.tv/app', placeholder: 'Twitch stream key' },
            Custom: { url: '', placeholder: 'Stream key' },
        };

        const rtmpCustomUrl = this.getId('rtmpCustomUrl');
        const rtmpCustomStreamKey = this.getId('rtmpCustomStreamKey');
        const rtmpCustomClear = this.getId('rtmpCustomClear');

        const rtmpDestinationToggle = this.getId('rtmpDestinationToggle');
        const rtmpCustomDestination = this.getId('rtmpCustomDestination');

        const setDestinationEditorOpen = (open) => {
            rtmpCustomDestination.classList.toggle('rtmp-collapsed', !open);
            rtmpDestinationToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
            rtmpDestinationToggle.textContent = open ? 'Done' : 'Change';
        };

        // Keep the collapsed summary row in sync with the override fields
        const updateDestinationSummary = () => {
            const url = rtmpCustomUrl.value.trim();
            const key = rtmpCustomStreamKey.value.trim();
            const activePreset = document.querySelector('.btn-rtmp-preset.active');
            const icon = this.getId('rtmpDestinationIcon');
            const name = this.getId('rtmpDestinationName');
            const hint = this.getId('rtmpDestinationHint');

            if (!url && !key) {
                icon.className = 'fa-solid fa-server';
                name.textContent = 'Room default';
                hint.textContent = 'Configured by your administrator';
                return;
            }
            icon.className = activePreset?.querySelector('i')?.className || 'fa-solid fa-globe';
            name.textContent = activePreset ? activePreset.textContent.trim() : 'Custom server';
            hint.textContent =
                url && key ? 'Stream key set' : 'Server URL and stream key are both required, room default is used';
        };

        const showClearButton = () => {
            elemDisplay('rtmpCustomClear', rtmpCustomUrl.value || rtmpCustomStreamKey.value ? true : false);
            updateDestinationSummary();
        };

        rtmpDestinationToggle.addEventListener('click', () => {
            setDestinationEditorOpen(rtmpCustomDestination.classList.contains('rtmp-collapsed'));
        });

        const setActivePreset = (activeBtn) => {
            document.querySelectorAll('.btn-rtmp-preset').forEach((btn) => btn.classList.remove('active'));
            activeBtn.classList.add('active');
        };

        rtmpCustomUrl.addEventListener('input', showClearButton);
        rtmpCustomStreamKey.addEventListener('input', showClearButton);

        this.getId('rtmpPresetYouTube').addEventListener('click', (e) => {
            rtmpCustomUrl.value = rtmpPresets.YouTube.url;
            rtmpCustomStreamKey.placeholder = rtmpPresets.YouTube.placeholder;
            rtmpCustomStreamKey.value = '';
            rtmpCustomStreamKey.focus();
            setActivePreset(e.currentTarget);
            showClearButton();
        });
        this.getId('rtmpPresetFacebook').addEventListener('click', (e) => {
            rtmpCustomUrl.value = rtmpPresets.Facebook.url;
            rtmpCustomStreamKey.placeholder = rtmpPresets.Facebook.placeholder;
            rtmpCustomStreamKey.value = '';
            rtmpCustomStreamKey.focus();
            setActivePreset(e.currentTarget);
            showClearButton();
        });
        this.getId('rtmpPresetTwitch').addEventListener('click', (e) => {
            rtmpCustomUrl.value = rtmpPresets.Twitch.url;
            rtmpCustomStreamKey.placeholder = rtmpPresets.Twitch.placeholder;
            rtmpCustomStreamKey.value = '';
            rtmpCustomStreamKey.focus();
            setActivePreset(e.currentTarget);
            showClearButton();
        });
        this.getId('rtmpPresetCustom').addEventListener('click', (e) => {
            rtmpCustomUrl.value = rtmpPresets.Custom.url;
            rtmpCustomStreamKey.placeholder = rtmpPresets.Custom.placeholder;
            rtmpCustomUrl.placeholder = 'rtmp://your-server/app';
            rtmpCustomStreamKey.value = '';
            rtmpCustomUrl.focus();
            setActivePreset(e.currentTarget);
            showClearButton();
        });

        rtmpCustomClear.addEventListener('click', () => {
            rtmpCustomUrl.value = '';
            rtmpCustomStreamKey.value = '';
            rtmpCustomUrl.placeholder = 'rtmp://a.rtmp.youtube.com/live2';
            rtmpCustomStreamKey.placeholder = 'Stream key';
            document.querySelectorAll('.btn-rtmp-preset').forEach((btn) => btn.classList.remove('active'));
            showClearButton();
            setDestinationEditorOpen(false);
        });
    }

    getCustomRtmpUrl() {
        const rtmpCustomUrl = this.getId('rtmpCustomUrl')?.value?.trim();
        const rtmpCustomStreamKey = this.getId('rtmpCustomStreamKey')?.value?.trim();
        if (rtmpCustomUrl && rtmpCustomStreamKey) {
            const separator = rtmpCustomUrl.endsWith('/') ? '' : '/';
            return rtmpCustomUrl + separator + rtmpCustomStreamKey;
        }
        return null;
    }

    // ##############################################
    // RTMP from FILE
    // ##############################################

    getRTMP() {
        this.socket.request('getRTMP').then(function (filenames) {
            console.log('RTMP files', filenames);
            if (filenames.length === 0) {
                const fileNameDiv = rc.getId('file-name');
                fileNameDiv.textContent = 'No file found to stream';
                //elemDisplay('startRtmpButton', false);
            }

            //const f = Array.from({ length: 20 }, (_, index) => `My-file-video-to-stream-to-rtmp-server ${index + 1}`);

            const fileListTbody = rc.getId('file-list');
            fileListTbody.innerHTML = '';

            // The list is rebuilt on every open/refresh, so drop a selection that no longer exists
            const previousSelection = filenames.includes(rc.selectedRtmpFilename) ? rc.selectedRtmpFilename : '';
            rc.selectedRtmpFilename = '';
            if (filenames.length) rc.getId('file-name').textContent = '';

            filenames.forEach((filename) => {
                const fileRow = document.createElement('tr');
                const fileCell = document.createElement('td');
                fileCell.textContent = filename;
                fileCell.className = 'file-item';
                fileCell.onclick = () => showFilename(fileCell, filename);
                fileRow.appendChild(fileCell);
                fileListTbody.appendChild(fileRow);
                if (filename === previousSelection) showFilename(fileCell, filename);
            });

            function showFilename(clickedItem, filename) {
                const fileNameDiv = rc.getId('file-name');
                fileNameDiv.textContent = `Selected file: ${filename}`;
                rc.selectedRtmpFilename = filename;
                const fileItems = document.querySelectorAll('.file-item');
                fileItems.forEach((item) => item.classList.remove('selected'));

                if (clickedItem) {
                    clickedItem.classList.add('selected');
                }
            }
        });
    }

    async startRTMP() {
        if (!this.isRTMPVideoSupported(filterXSS(this.selectedRtmpFilename))) {
            this.getId('file-name').textContent = '';
            return this.userLog(
                'warning',
                "The provided File is not valid. Please ensure it's .mp4, webm or ogg video file",
                'top-end'
            );
        }

        this.socket
            .request('startRTMP', {
                file: filterXSS(this.selectedRtmpFilename),
                peer_name: filterXSS(this.peer_name),
                peer_uuid: filterXSS(this.peer_uuid),
                customRtmpUrl: this.getCustomRtmpUrl(),
            })
            .then(function (rtmp) {
                rc.event(_EVENTS.startRTMP);
                rc.showRTMP(rtmp, 'file');
                rc.rtmpFileStreamer = true;
            });
    }

    stopRTMP() {
        if (this.rtmpFileStreamer) {
            this.socket.request('stopRTMP');
            this.rtmpFileStreamer = false;
            this.cleanRTMPUrl();
            console.log('RTMP STOP');
            this.event(_EVENTS.stopRTMP);
        }
    }

    endRTMP(data) {
        const rtmpMessage = `${data.rtmpUrl} processing finished!`;
        this.rtmpFileStreamer = false;
        this.userLog('info', rtmpMessage, 'top-end');
        console.log(rtmpMessage);
        this.cleanRTMPUrl();
        this.socket.request('endOrErrorRTMP');
        this.event(_EVENTS.endRTMP);
    }

    errorRTMP(data) {
        const rtmpError = `${data.message}`;
        this.rtmpFileStreamer = false;
        this.userLog('error', rtmpError, 'top-end');
        console.error(rtmpError);
        this.cleanRTMPUrl();
        this.socket.request('endOrErrorRTMP');
        this.event(_EVENTS.endRTMP);
    }

    // ##############################################
    // RTMP from URL
    // ##############################################

    startRTMPfromURL(inputVideoURL) {
        if (!this.isRTMPVideoSupported(filterXSS(inputVideoURL))) {
            this.getId('rtmpStreamURL').value = '';
            return this.userLog(
                'warning',
                'The provided URL is not valid. Please ensure it links to an .mp4 video file',
                'top-end'
            );
        }

        this.socket
            .request('startRTMPfromURL', {
                inputVideoURL: filterXSS(inputVideoURL),
                peer_name: filterXSS(this.peer_name),
                peer_uuid: filterXSS(this.peer_uuid),
                customRtmpUrl: this.getCustomRtmpUrl(),
            })
            .then(function (rtmp) {
                rc.event(_EVENTS.startRTMPfromURL);
                rc.showRTMP(rtmp, 'url');
                rc.rtmpUrlStreamer = true;
            });
    }

    stopRTMPfromURL() {
        if (this.rtmpUrlStreamer) {
            this.socket.request('stopRTMPfromURL');
            this.rtmpUrlStreamer = false;
            this.cleanRTMPUrl();
            console.log('RTMP from URL STOP');
            this.event(_EVENTS.stopRTMPfromURL);
        }
    }

    endRTMPfromURL(data) {
        const rtmpMessage = `${data.rtmpUrl} processing finished!`;
        this.rtmpUrlStreamer = false;
        this.userLog('info', rtmpMessage, 'top-end');
        console.log(rtmpMessage);
        this.cleanRTMPUrl();
        this.socket.request('endOrErrorRTMPfromURL');
        this.event(_EVENTS.endRTMPfromURL);
    }

    errorRTMPfromURL(data) {
        const rtmpError = `${data.message}`;
        this.rtmpUrlStreamer = false;
        this.userLog('error', rtmpError, 'top-end');
        console.error(rtmpError);
        this.cleanRTMPUrl();
        this.socket.request('endOrErrorRTMPfromURL');
        this.event(_EVENTS.endRTMPfromURL);
    }

    // ##############################################
    // RTMP common
    // ##############################################

    initRtmpQualitySelect({ allowQualitySelection, videoQuality, maxVideoQuality }) {
        const qualities = ['480p', '720p', '1080p', '1440p'];
        const select = this.getId('rtmpQuality');
        const field = this.getId('rtmpQualityField');
        if (!select || !field) return;

        field.style.display = allowQualitySelection ? '' : 'none';
        const maxIndex = qualities.includes(maxVideoQuality) ? qualities.indexOf(maxVideoQuality) : 2; // 1080p
        const defaultQuality = qualities.includes(videoQuality) ? videoQuality : '720p';

        select.innerHTML = '';
        select.appendChild(new Option(`Server default (${defaultQuality})`, ''));
        qualities.slice(0, maxIndex + 1).forEach((q) => select.appendChild(new Option(q, q)));
    }

    openRTMPStreamer() {
        const themeColor = encodeURIComponent(themeCustom.color);

        const customRtmpUrl = this.getCustomRtmpUrl();

        const activePreset = document.querySelector('.btn-rtmp-preset.active');
        const streamType = activePreset ? activePreset.textContent.trim() : customRtmpUrl ? 'Custom' : '';

        const options =
            `&vr=${videoQuality.value}` +
            `&vf=${videoFps.value}` +
            `&sf=${screenFps.value}` +
            `&ts=${selectTheme.value}` +
            (this.getId('rtmpQuality')?.value ? `&rq=${encodeURIComponent(this.getId('rtmpQuality').value)}` : '') +
            (themeCustom.keep ? `&tc=${themeColor}` : '') +
            (customRtmpUrl ? `&customRtmpUrl=${encodeURIComponent(customRtmpUrl)}` : '') +
            (streamType ? `&st=${encodeURIComponent(streamType)}` : '') +
            (this.rtmpStreamToken ? `&rt=${encodeURIComponent(this.rtmpStreamToken)}` : '');

        const url = `/rtmp?v=${videoSelect.value}&a=${microphoneSelect.value}${options}`;

        openURL(url, true);
    }

    isRTMPVideoSupported(video) {
        if (video.endsWith('.mp4') || video.endsWith('.webm')) return true;
        return false;
    }

    copyRTMPUrl(url) {
        if (!url) return this.userLog('info', 'No RTMP URL detected', 'top-end');
        copyToClipboard(url);
    }

    cleanRTMPUrl() {
        const rtmpUrl = rc.getId('rtmpLiveUrl');
        rtmpUrl.value = '';
        elemDisplay('rtmpUrlLiveContainer', true, 'grid');
    }

    showRTMP(rtmp, type = 'file') {
        console.log('rtmp', rtmp);

        if (!rtmp) {
            switch (type) {
                case 'file':
                    this.event(_EVENTS.endRTMP);
                    break;
                case 'url':
                    this.event(_EVENTS.endRTMPfromURL);
                    break;
                default:
                    break;
            }
            return this.userLog(
                'warning',
                'Unable to start the RTMP stream. Please ensure the RTMP server is running. If the problem persists, contact the administrator',
                'top-end',
                6000
            );
        }

        const isCustomDestination = this.getCustomRtmpUrl() !== null;

        if (isCustomDestination) {
            elemDisplay('rtmpUrlLiveContainer', false);
        } else {
            elemDisplay('rtmpUrlLiveContainer', true, 'grid');
            const rtmpUrl = rc.getId('rtmpLiveUrl');
            rtmpUrl.value = filterXSS(rtmp);
        }

        Swal.fire({
            background: swalBackground,
            imageUrl: image.rtmp,
            position: 'center',
            title: 'LIVE',
            html: isCustomDestination
                ? `<p style="background:transparent; color:rgb(8, 189, 89);">Streaming to external platform</p>`
                : `<p style="background:transparent; color:rgb(8, 189, 89);">${rtmp}</p>`,
            showDenyButton: false,
            showCancelButton: false,
            confirmButtonText: isCustomDestination ? 'OK' : 'Copy URL',
            showClass: { popup: 'animate__animated animate__fadeInDown' },
            hideClass: { popup: 'animate__animated animate__fadeOutUp' },
        }).then((result) => {
            if (result.isConfirmed && !isCustomDestination) {
                copyToClipboard(rtmp);
            }
        });
    }

    // ####################################################
    // ROOM SNAPSHOT WINDOW/SCREEN/TAB
    // ####################################################

    async snapshotRoom() {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        const video = document.createElement('video');

        try {
            const captureStream = await navigator.mediaDevices.getDisplayMedia({
                video: true,
            });

            video.srcObject = captureStream;
            video.onloadedmetadata = () => {
                video.play();
            };

            // Wait for the video to start playing
            video.onplay = async () => {
                this.sound('snapshot');

                // Sleep some ms
                await this.sleep(1000);

                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                context.drawImage(video, 0, 0, canvas.width, canvas.height);

                // Create a link element to download the image
                const link = document.createElement('a');
                link.href = canvas.toDataURL('image/png');
                link.download = 'Room_' + this.room_id + '_' + getDataTimeString() + '_snapshot.png';
                link.click();

                // Stop all video tracks to release the capture stream
                captureStream.getTracks().forEach((track) => track.stop());

                // Clean up: remove references to avoid memory leaks
                video.srcObject = null;
                canvas.width = 0;
                canvas.height = 0;
            };
        } catch (err) {
            console.error('Error: ' + err);
            this.userLog('error', 'Snapshot room error ' + err.message, 'top-end', 6000);
        }
    }

    // ####################################################
    // ROOM NOTIFICATIONS
    // ####################################################

    cleanNotifications() {
        getId('notifyEmailInput').value = '';
        getId('switchNotifyUserJoin').checked = false;
        return true;
    }

    saveNotifications(validate = true) {
        if (validate && !this.isValidNotifications()) return;

        const data = this.getNotificationsData();

        if (!data) return;

        this.setNotificationsData(data);
    }

    setNotificationsData(data) {
        this.socket.emit('updateRoomNotifications', data, (response) => {
            response.error
                ? this.cleanNotifications() && this.userLog('warning', response.error, 'top-end', 6000)
                : this.roomMessage('save_room_notifications', true);
        });
    }

    // Match the server's notification-mailbox policy without changing identity/avatar handling.
    isValidNotificationEmail(email) {
        if (typeof email !== 'string' || email.length > 254 || email !== email.trim()) return false;
        const emailRegex = /^[A-Z0-9_%+-]+(?:\.[A-Z0-9_%+-]+)*@(?:[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?\.)+[A-Z]{2,63}$/i;
        return emailRegex.test(email) && email.indexOf('@') <= 64;
    }

    isValidNotifications() {
        const notifyEmailInput = getId('notifyEmailInput');
        if (!this.isValidNotificationEmail(notifyEmailInput.value)) {
            notifyEmailInput.value = '';
            this.userLog('warning', 'Email not valid', 'top-end', 6000);
            return false;
        }
        return true;
    }

    getNotificationsData() {
        const notifyEmailInput = getId('notifyEmailInput');
        const switchNotifyUserJoin = getId('switchNotifyUserJoin');

        return {
            peer_name: this.peer_name,
            peer_uuid: this.peer_uuid,
            notifications: {
                mode: {
                    email: notifyEmailInput.value,
                    //slack...
                },
                events: {
                    join: switchNotifyUserJoin.checked,
                    // leave...
                },
            },
        };
    }

    // ####################################################
    // HELPERS
    // ####################################################

    toggleVideoMirror() {
        const peerVideo = this.getName(this.peer_id);
        if (peerVideo) {
            peerVideo.classList.toggle('mirror');
            sessionVideoMirror = peerVideo.classList.contains('mirror');
        }
    }

    sleep(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
} // End
