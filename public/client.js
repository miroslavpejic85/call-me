'use strict';

/**
 * MiroTalk CME - Client component
 *
 * @link    GitHub: https://github.com/miroslavpejic85/call-me
 * @link    Live demo: https://cme.mirotalk.com
 * @license Open source: AGPLv3 | Commercial/closed source (official channel): https://docs.mirotalk.com/sites/cme/
 * @author  Miroslav Pejic - miroslav.pejic.85@gmail.com
 * @version 1.8.50
 */

// This user agent
const userAgent = navigator.userAgent;

// WebSocket connection to the signaling server.
// The socket is created lazily by initSocket() after the host password (if
// any) has been resolved, so the password can be supplied in the handshake
// auth payload and verified server-side before any event handler runs.
let socket;

// WebRTC configuration
const config = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };

// DOM elements
const appTitle = document.getElementById('appTitle');
const appName = document.getElementById('appName');
const homeBrandLink = document.getElementById('homeBrandLink');
const homeBrandName = document.getElementById('homeBrandName');
const homeFooterName = document.getElementById('homeFooterName');
const sessionTime = document.getElementById('sessionTime');
const roomNameLabel = document.getElementById('roomNameLabel');
const roomNameLabelValue = document.getElementById('roomNameLabelValue');
const githubDiv = document.getElementById('githubDiv');
const aboutDiv = document.getElementById('aboutDiv');
const aboutLink = document.getElementById('aboutLink');
const signInPage = document.getElementById('signInPage');
const usernameIn = document.getElementById('usernameIn');
const usernameError = document.getElementById('usernameError');
const roomIn = document.getElementById('roomIn');
const roomField = document.getElementById('roomField');
const signInBtn = document.getElementById('signInBtn');
const joinVideoToggle = document.getElementById('joinVideoToggle');
const joinAudioToggle = document.getElementById('joinAudioToggle');
const roomPage = document.getElementById('roomPage');
const exitSidebarBtn = document.getElementById('exitSidebarBtn');
const userSidebar = document.getElementById('userSidebar');
const userSearchInput = document.getElementById('userSearchInput');
const userList = document.getElementById('userList');
const myStatusSelect = document.getElementById('myStatusSelect');
const myStatusDot = document.getElementById('myStatusDot');
const sidebarBtn = document.getElementById('sidebarBtn');
const usersTab = document.getElementById('usersTab');
const chatTab = document.getElementById('chatTab');
const settingsTab = document.getElementById('settingsTab');
const usersContent = document.getElementById('usersContent');
const chatContent = document.getElementById('chatContent');
const settingsContent = document.getElementById('settingsContent');
const chatNotification = document.getElementById('chatNotification');
const participantCount = document.getElementById('participantCount');
const messageCount = document.getElementById('messageCount');
const chatMessages = document.getElementById('chatMessages');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const emojiBtn = document.getElementById('emojiBtn');
const emojiPicker = document.getElementById('emojiPicker');
const saveChatBtn = document.getElementById('saveChatBtn');
const clearChatBtn = document.getElementById('clearChatBtn');
const privateChatPanel = document.getElementById('privateChatPanel');
const privateChatCloseBtn = document.getElementById('privateChatCloseBtn');
const privateChatClearBtn = document.getElementById('privateChatClearBtn');
const privateChatSaveBtn = document.getElementById('privateChatSaveBtn');
const privateChatAvatar = document.getElementById('privateChatAvatar');
const privateChatWith = document.getElementById('privateChatWith');
const privateChatStatus = document.getElementById('privateChatStatus');
const privateChatMessages = document.getElementById('privateChatMessages');
const privateChatForm = document.getElementById('privateChatForm');
const privateChatInput = document.getElementById('privateChatInput');
const confirmPopup = document.getElementById('confirmPopup');
const confirmPopupTitle = document.getElementById('confirmPopupTitle');
const confirmPopupText = document.getElementById('confirmPopupText');
const confirmPopupPeer = document.getElementById('confirmPopupPeer');
const confirmPopupPeerInput = document.getElementById('confirmPopupPeerInput');
const confirmPopupPeerLabel = document.getElementById('confirmPopupPeerLabel');
const confirmPopupCancelBtn = document.getElementById('confirmPopupCancelBtn');
const confirmPopupConfirmBtn = document.getElementById('confirmPopupConfirmBtn');
const privateEmojiBtn = document.getElementById('privateEmojiBtn');
const privateEmojiPicker = document.getElementById('privateEmojiPicker');
const videoSelect = document.getElementById('videoSelect');
const audioSelect = document.getElementById('audioSelect');
const audioOutputSelect = document.getElementById('audioOutputSelect');
const testDevicesBtn = document.getElementById('testDevicesBtn');
const refreshDevicesBtn = document.getElementById('refreshDevicesBtn');
const shareRoomBtn = document.getElementById('shareRoomBtn');
const shareCard = document.getElementById('shareCard');
const shareCardUrl = document.getElementById('shareCardUrl');
const shareCardCloseBtn = document.getElementById('shareCardCloseBtn');
const shareCardInviteBtn = document.getElementById('shareCardInviteBtn');
const shareCardCopyBtn = document.getElementById('shareCardCopyBtn');
const shareCardQrBtn = document.getElementById('shareCardQrBtn');
const shareCardQr = document.getElementById('shareCardQr');
const shareCardQrCanvas = document.getElementById('shareCardQrCanvas');
const hideLocalVideoToggle = document.getElementById('hideLocalVideoToggle');
const swapCameraBtn = document.getElementById('swapCameraBtn');
const videoBtn = document.getElementById('videoBtn');
const audioBtn = document.getElementById('audioBtn');
const screenShareBtn = document.getElementById('screenShareBtn');
const leaveBtn = document.getElementById('leaveBtn');
const localVideoContainer = document.getElementById('localVideoContainer');
const localVideo = document.getElementById('localVideo');
const settingsVideoPreview = document.getElementById('settingsVideoPreview');
const settingsVideoPreviewVideo = document.getElementById('settingsVideoPreviewVideo');
const settingsFullScreenQuery = window.matchMedia('(max-width: 768px)');
const remoteAudioDisabled = document.getElementById('remoteAudioDisabled');
const localUsername = document.getElementById('localUsername');
const remoteUsername = document.getElementById('remoteUsername');
const remoteVideo = document.getElementById('remoteVideo');
const remoteVideoContainer = document.getElementById('remoteVideoContainer');
const remoteCameraContainer = document.getElementById('remoteCameraContainer');
const remoteScreenContainer = document.getElementById('remoteScreenContainer');
const remoteScreen = document.getElementById('remoteScreen');
const localScreenContainer = document.getElementById('localScreenContainer');
const localScreen = document.getElementById('localScreen');
const remoteAudio = document.getElementById('remoteAudio');
const directCallInput = document.getElementById('directCallInput');
const directCallBtn = document.getElementById('directCallBtn');
const callNowActions = document.getElementById('callNowActions');
const callNowVideoBtn = document.getElementById('callNowVideoBtn');
const callNowEmailBtn = document.getElementById('callNowEmailBtn');

const callingOverlay = document.getElementById('callingOverlay');
const callingAvatar = document.getElementById('callingAvatar');
const callingUsername = document.getElementById('callingUsername');
const callingTimer = document.getElementById('callingTimer');
const cancelCallBtn = document.getElementById('cancelCallBtn');
const incomingCallOverlay = document.getElementById('incomingCallOverlay');
const incomingCallUsername = document.getElementById('incomingCallUsername');
const incomingCallTimer = document.getElementById('incomingCallTimer');
const acceptCallBtn = document.getElementById('acceptCallBtn');
const declineCallBtn = document.getElementById('declineCallBtn');
const pushNotificationGroup = document.getElementById('pushNotificationGroup');
const pushNotificationToggle = document.getElementById('pushNotificationToggle');
const pushTestBtn = document.getElementById('pushTestBtn');
const roomBackgroundGrid = document.getElementById('roomBackgroundGrid');
const roomBackgroundFile = document.getElementById('roomBackgroundFile');
const roomBackgroundUploadBtn = document.getElementById('roomBackgroundUploadBtn');
const roomBackgroundRemoveBtn = document.getElementById('roomBackgroundRemoveBtn');

// Ensure app is defined, even if config.js is not loaded
const app = window.myAppConfig || {};

// { user, room, video, email } of the "Call Now" only home page, null when the full sign-in form is used
const callNowTarget = getCallNowTarget();

const SCRAMBLE_POOLS = {
    upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lower: 'abcdefghijklmnopqrstuvwxyz',
    digit: '0123456789',
};

const MEDIA_KINDS = ['video', 'audio'];
const CONNECTION_RECOVERY_MS = 10000; // Time given to an interrupted call to recover

// User and connection information
let userInfo;
let userName;
let roomName = '';
let connectedUser;
let pendingUser; // Track outgoing call target
let callingTimerId = null; // Timer for calling overlay
let callingElapsed = 0; // Seconds elapsed while calling
let callingPreviousFocus = null;
let incomingCallData = null; // Pending incoming call data
let incomingCallTimerId = null; // Auto-decline timer for incoming call
let ringTimeout = 30; // Seconds before unanswered call is auto-cancelled/declined (from server)
let ringingAudio = null; // Looping ring sound for incoming call
let thisConnection;
let camera = 'user';
let stream; // Camera and microphone
let screenStream = null; // Shared screen with its optional audio, null when not sharing

// User list state
let userSignedIn = false;
let sessionToken = null; // Lets this client take its place back after a reconnection
let autoCallTimer = null; // Pending call to start once signed in
let allConnectedUsers = [];
let userStatuses = new Map(); // username -> 'available', 'away', 'dnd' or 'in-call'
let filteredUsers = [];
let selectedUser = null;

// Push notification state
let pushEnabled = false;
let pushSubscription = null;

// Chat state
let unreadMessages = 0;
let currentTab = 'users';

// Private chat (direct message) state
const privateChats = new Map(); // username -> [{ id, from, text, timestamp, isSelf }]
const privateUnread = new Map(); // username -> unread count
const privateMessageElements = new WeakMap(); // message -> its element in the open DM thread
let currentPrivateChatUser = null; // username of open DM thread, or null

// Last known media status of the peer, also needed once their stream connects
let lastAppliedMediaStatus = null;

// Device state
let availableDevices = {
    videoInputs: [],
    audioInputs: [],
    audioOutputs: [],
};
let selectedDevices = {
    videoInput: null,
    audioInput: null,
    audioOutput: null,
};

// Camera/mic choice from the URL (?video=0&audio=0): true, false, or null when not specified.
// A device set to false is not requested on join, only when the user turns it on.
const joinMediaParams = {
    video: getBooleanParam('video'),
    audio: getBooleanParam('audio'),
};

// Variable to store the interval ID
let sessionTimerId = null;

// Data channel and file transfer state
let dataChannel = null;
let incomingFileMeta = null;
let incomingFileData = null;
let fileInput = null;
let pendingFileRecipient = null;
let incomingFileBuffers = [];
let incomingFileReceivedBytes = 0;
let outgoingTransfer = null;
let incomingTransfer = null;
let fileTransferStatusEl = null;

// Room background state (persisted locally, not shared with the peer)
const ROOM_BG_STORAGE_KEY = 'callMeRoomBackground';
const ROOM_BG_CUSTOM_STORAGE_KEY = 'callMeRoomBackgroundCustom';
const ROOM_BG_MAX_FILE_MB = 15;
const ROOM_BG_MAX_DIMENSION = 1920;
const ROOM_BG_PRESETS = [
    { id: 'none' },
    { id: 'classic', url: '/background.jpg', thumb: '/backgrounds/thumbs/classic.jpg' },
    ...['aurora', 'mountains', 'lounge', 'waves', 'ocean', 'city'].map((id) => ({
        id,
        url: `/backgrounds/${id}.jpg`,
        thumb: `/backgrounds/thumbs/${id}.jpg`,
    })),
];
let roomBackgroundCustomUrl = null;
let roomBackgroundChoice = null; // User's explicit pick; null follows the config default
let roomBackgroundDefault = null; // { url, thumb } from config `background` (global or per-room)
let roomBackgroundReady = false;

// On html page loaded...
document.addEventListener('DOMContentLoaded', async function () {
    observeDecorativeIcons();
    userInfo = getUserInfo(userAgent);
    await initI18n();
    handleConfig();
    handleToolTip();
    handleLocalStorage();
    initRoomBackground();
    const password = await resolveHostPassword();
    if (password === null) return; // User cancelled or exhausted retries
    initSocket(password);
    await handleDirectJoin();
    handleListeners();
    initializeFileSharing();
});

// Create the Socket.IO connection, supplying the host password (if any) in
// the handshake auth payload so the server-side middleware can authorize the
// connection before any handler runs.
function initSocket(password) {
    socket = io({ auth: { password: password || '' } });
    socket.on('connect', handleSocketConnect);
    socket.on('message', handleMessage);
    socket.on('error', handleSocketError);
    socket.on('connect_error', handleSocketConnectError);
}

// Handle handshake rejection (e.g. wrong host password)
function handleSocketConnectError(err) {
    console.error('Socket connect error:', err && err.message);
    if (err && err.message === 'Unauthorized') {
        Swal.fire({
            heightAuto: false,
            scrollbarPadding: false,
            position: 'top',
            icon: 'error',
            title: t('host.invalidPasswordTitle'),
            text: t('host.invalidPasswordText', { attempts: 1, maxRetries: 1 }),
            allowOutsideClick: false,
            allowEscapeKey: false,
        }).then(() => window.location.reload());
    }
}

// Get user information from User-Agent string
function getUserInfo(userAgent) {
    const parser = new UAParser(userAgent);
    const { device, os, browser } = parser.getResult();

    // Determine device type and specific characteristics
    const deviceType = device.type || 'desktop';
    const isIPad = device.model?.toLowerCase() === 'ipad';
    const osName = os.name || 'Unknown OS';
    const osVersion = os.version || 'Unknown Version';
    const browserName = browser.name || 'Unknown Browse';
    const browserVersion = browser.version || 'Unknown Version';

    return {
        device: {
            isMobile: deviceType === 'mobile',
            isTablet: deviceType === 'tablet',
            isDesktop: deviceType === 'desktop',
            isIPad,
        },
        os: `${osName} ${osVersion}`,
        browser: `${browserName} ${browserVersion}`,
        userAgent,
    };
}

// Handle config - global defaults with optional per-room visual overrides
function handleConfig() {
    // Apply branding for the room in the URL (?room=Name), if any. When the
    // user joins a room via the sign-in form instead, applyBranding() is called
    // again from handleSignIn() with the room actually joined.
    const room = roomName || new URLSearchParams(window.location.search).get('room');
    applyBranding(room);
    applyAppSwitcherConfig();
    applyCallNowConfig();
}

// Links with a user or a room keep the full form, so that the called user and invited people can join
function getCallNowTarget() {
    const { enable, user, room, video, email } = app.callNow || {};
    if (enable !== true) return null;

    const target = typeof user === 'string' ? user.trim() : '';
    if (!target) {
        console.warn('callNow is enabled without a user to call: showing the full sign-in form');
        return null;
    }

    const usp = new URLSearchParams(window.location.search);
    if (usp.get('user') || usp.get('room')) return null;

    return {
        user: target,
        room: typeof room === 'string' ? room.trim() : '',
        video: video === true,
        email: typeof email === 'string' ? email.trim() : '',
    };
}

// Reduce the sign-in form to the "Call Now" button
function applyCallNowConfig() {
    if (!callNowTarget) return;
    const { user, video, email } = callNowTarget;
    signInPage.classList.add('call-now-only');
    signInPage.classList.toggle('call-now-video', video);
    document.getElementById('setupTitle').textContent = t('room.callUser', { username: user });

    callNowActions.hidden = !video && !email;
    callNowVideoBtn.hidden = !video;
    callNowEmailBtn.hidden = !email;
    if (email) callNowEmailBtn.href = `mailto:${email}`;
}

// With the "Video" button, the clicked button chooses the camera instead of the hidden switches
function handleCallNowClick(withVideo) {
    if (callNowTarget?.video) {
        joinMediaParams.video = withVideo;
        joinMediaParams.audio = true;
        joinVideoToggle.checked = withVideo && !joinVideoToggle.disabled;
        joinAudioToggle.checked = !joinAudioToggle.disabled;
    }
    handleDirectCallClick();
}

function applyAppSwitcherConfig() {
    const appSwitcher = document.getElementById('appSwitcher');
    if (!appSwitcher) return;
    const { show, domain, apps, urls, docsUrl } = app.appSwitcher || {};
    appSwitcher.hidden = show !== true;
    if (show !== true) return;
    if (typeof domain === 'string' && domain.trim()) appSwitcher.setAttribute('domain', domain.trim());
    const appList = Array.isArray(apps) ? apps.join(',') : apps;
    if (typeof appList === 'string' && appList.trim()) appSwitcher.setAttribute('apps', appList);
    if (urls && typeof urls === 'object') appSwitcher.setAttribute('urls', JSON.stringify(urls));
    if (typeof docsUrl === 'string') appSwitcher.setAttribute('docs-url', docsUrl.trim());
}

function resolveAppConfig(room) {
    const roomCfg = (room && app.rooms && app.rooms[room]) || {};
    return {
        ...app,
        ...roomCfg,
        roomFull: { ...app.roomFull, ...roomCfg.roomFull },
    };
}

// Apply the global config, overlaying any per-room visual overrides for `room`.
// Branding only (NOT security). Safe to call multiple times.
function applyBranding(room) {
    const cfg = resolveAppConfig(room);
    const title = cfg.title || t('appTitle');
    const name = cfg.name || t('appName');

    appTitle.textContent = title;
    appName.textContent = name;
    if (homeBrandLink) homeBrandLink.setAttribute('aria-label', `${name} home`);
    if (homeBrandName) homeBrandName.textContent = name;
    if (homeFooterName) homeFooterName.textContent = name;

    const subtitleEl = document.querySelector('.sign-in-subtitle');
    if (subtitleEl) subtitleEl.textContent = cfg.subtitle || t('signIn.subtitle');

    const root = document.documentElement;
    if (cfg.themeColor) {
        root.style.setProperty('--primary-color', cfg.themeColor);
        root.style.setProperty('--primary-hover', cfg.themeColor);
    } else {
        root.style.removeProperty('--primary-color');
        root.style.removeProperty('--primary-hover');
    }

    if (githubDiv) githubDiv.style.display = (cfg.showGithub ?? true) ? '' : 'none';
    setRoomBackgroundDefault(cfg.background);
    if (aboutDiv && aboutLink) {
        const showAbout = Boolean(cfg.about?.enable && cfg.about.url);
        aboutDiv.style.display = showAbout ? 'flex' : 'none';
        if (showAbout) {
            aboutLink.href = cfg.about.url;
            aboutLink.setAttribute('aria-label', `About ${name}`);
        }
    }
}

// Resolve the host password before opening the Socket.IO connection.
// Returns the validated password string (empty if host password is disabled),
// or null if the user cancelled or exhausted retries.
async function resolveHostPassword() {
    let isRequired = false;
    try {
        const { data } = await axios.get('/api/hostPassword');
        isRequired = !!(data && data.isPasswordRequired);
    } catch (error) {
        console.error('Error fetching host password config:', error);
    }

    if (!isRequired) {
        elemDisplay(signInPage, true, 'grid');
        return '';
    }

    // If a password was supplied via the URL (?password=...), try it first.
    const urlPassword = new URLSearchParams(window.location.search).get('password');
    if (urlPassword) {
        try {
            const { data } = await axios.post('/api/hostPasswordValidate', { password: urlPassword });
            if (data && data.success) {
                elemDisplay(signInPage, true, 'grid');
                return urlPassword;
            }
        } catch (error) {
            console.error('Error validating URL host password:', error);
        }
    }

    return await promptHostPassword();
}

async function promptHostPassword(maxRetries = 3, attempts = 0) {
    try {
        const { value: password } = await Swal.fire({
            heightAuto: false,
            scrollbarPadding: false,
            title: t('host.protectedTitle'),
            text: t('host.enterPassword'),
            input: 'password',
            inputPlaceholder: t('host.passwordPlaceholder'),
            inputAttributes: {
                autocapitalize: 'off',
                autocorrect: 'off',
            },
            imageUrl: 'assets/locked.png',
            imageWidth: 150,
            imageHeight: 150,
            allowOutsideClick: false,
            allowEscapeKey: false,
            showDenyButton: true,
            confirmButtonText: t('host.submit'),
            denyButtonText: t('settings.cancel'),
            preConfirm: (password) => {
                if (!password) {
                    Swal.showValidationMessage(t('host.passwordEmpty'));
                }
                return password;
            },
        });

        if (!password) {
            return null;
        }

        const { data: validationResult } = await axios.post('/api/hostPasswordValidate', { password });

        if (validationResult && validationResult.success) {
            await Swal.fire({
                heightAuto: false,
                scrollbarPadding: false,
                position: 'top',
                icon: 'success',
                title: t('host.accessGrantedTitle'),
                text: t('host.accessGrantedText'),
                timer: 1500,
                showConfirmButton: false,
            });
            elemDisplay(signInPage, true, 'grid');
            return password;
        }

        attempts++;
        if (attempts < maxRetries) {
            await Swal.fire({
                heightAuto: false,
                scrollbarPadding: false,
                position: 'top',
                icon: 'error',
                title: t('host.invalidPasswordTitle'),
                text: t('host.invalidPasswordText', { attempts, maxRetries }),
            });
            return await promptHostPassword(maxRetries, attempts);
        }

        await Swal.fire({
            heightAuto: false,
            scrollbarPadding: false,
            position: 'top',
            icon: 'warning',
            title: t('host.tooManyAttemptsTitle'),
            text: t('host.tooManyAttemptsText'),
        });
        return null;
    } catch (error) {
        console.error('Error:', error);
        Swal.fire({
            heightAuto: false,
            scrollbarPadding: false,
            position: 'top',
            icon: 'error',
            title: t('messages.error'),
            text: t('host.joinError'),
        });
        return null;
    }
}

// Font Awesome glyphs are CSS content and would otherwise become the accessible name of icon-only buttons
const DECORATIVE_ICON_SELECTOR = 'i[class*="fa-"]:not([aria-hidden])';

function hideDecorativeIcons(root) {
    if (root.matches?.(DECORATIVE_ICON_SELECTOR)) root.setAttribute('aria-hidden', 'true');
    root.querySelectorAll?.(DECORATIVE_ICON_SELECTOR).forEach((icon) => icon.setAttribute('aria-hidden', 'true'));
}

function observeDecorativeIcons() {
    hideDecorativeIcons(document.body);
    new MutationObserver((mutations) => {
        mutations.forEach(({ addedNodes }) => {
            addedNodes.forEach((node) => {
                if (node.nodeType === Node.ELEMENT_NODE) hideDecorativeIcons(node);
            });
        });
    }).observe(document.body, { childList: true, subtree: true });
}

// Initialize tooltips and handle hiding them when clicked
function handleToolTip() {
    if (userInfo.device.isMobile) return;

    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-toggle="tooltip"]'));
    const tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
        // Always force placement to bottom for sidebar tabs
        if (
            tooltipTriggerEl.classList.contains('sidebar-tab') &&
            tooltipTriggerEl.getAttribute('data-placement') !== 'bottom'
        ) {
            tooltipTriggerEl.setAttribute('data-placement', 'bottom');
        }
        return new bootstrap.Tooltip(tooltipTriggerEl, {
            placement: tooltipTriggerEl.getAttribute('data-placement') || 'bottom',
        });
    });
    // Add click event listener to hide all tooltips
    tooltipTriggerList.forEach(function (tooltipTriggerEl) {
        tooltipTriggerEl.addEventListener('click', function () {
            tooltipList.forEach(function (tooltip) {
                tooltip.hide(); // Hide all tooltips
            });
        });
    });
}

function getGuestName() {
    return 'Guest' + Math.floor(Math.random() * 10000);
}

// Handle localStorage data
function handleLocalStorage() {
    if (callNowTarget) {
        // The fields are hidden: ignore the saved values, which the user could not see or change
        usernameIn.value = getGuestName();
        roomIn.value = callNowTarget.room;
        directCallInput.value = callNowTarget.user;
    } else {
        usernameIn.value = localStorage.callMeUsername || getGuestName();

        // Restore last used room name
        if (roomIn && localStorage.callMeRoom) {
            roomIn.value = localStorage.callMeRoom;
        }
    }

    // Restore media toggle states, unless set by the URL
    joinVideoToggle.checked = joinMediaParams.video ?? localStorage.callMeJoinVideo !== 'false';
    joinAudioToggle.checked = joinMediaParams.audio ?? localStorage.callMeJoinAudio !== 'false';

    // Persist toggle changes, which also take over from the URL
    joinVideoToggle.addEventListener('change', () => {
        joinMediaParams.video = null;
        localStorage.callMeJoinVideo = joinVideoToggle.checked;
    });
    joinAudioToggle.addEventListener('change', () => {
        joinMediaParams.audio = null;
        localStorage.callMeJoinAudio = joinAudioToggle.checked;
    });

    // Restore the last chosen status, falling back to the default when it is not a known one
    myStatusSelect.value = localStorage.callMeStatus || 'available';
    if (!myStatusSelect.value) myStatusSelect.value = 'available';
    myStatusDot.dataset.status = myStatusSelect.value;

    syncJoinToggleAvailability();
}

// Restore the saved room background and wire up the settings picker
function initRoomBackground() {
    roomBackgroundCustomUrl = readRoomBackgroundStorage(ROOM_BG_CUSTOM_STORAGE_KEY);
    roomBackgroundChoice = readRoomBackgroundStorage(ROOM_BG_STORAGE_KEY);
    roomBackgroundReady = true;
    renderRoomBackgroundGrid();
    applyRoomBackground();

    roomBackgroundGrid.addEventListener('keydown', handleRoomBackgroundKeydown);
    roomBackgroundUploadBtn.addEventListener('click', () => roomBackgroundFile.click());
    roomBackgroundFile.addEventListener('change', handleRoomBackgroundFile);
    roomBackgroundRemoveBtn.addEventListener('click', handleRoomBackgroundRemove);
}

function readRoomBackgroundStorage(key) {
    try {
        return localStorage.getItem(key);
    } catch (e) {
        return null;
    }
}

function writeRoomBackgroundStorage(key, value) {
    try {
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, value);
        return true;
    } catch (e) {
        console.warn('Unable to persist room background:', e);
        return false;
    }
}

// Config `background` accepts a preset id ('aurora', 'none', ...) or an image URL
function resolveConfigRoomBackground(value) {
    if (typeof value !== 'string' || !value.trim()) return null;
    const source = value.trim();
    const preset = ROOM_BG_PRESETS.find((p) => p.id === source);
    if (preset) return preset.url ? { url: preset.url, thumb: preset.thumb } : null;
    return { url: source, thumb: source };
}

// Called from applyBranding() whenever the effective room changes
function setRoomBackgroundDefault(value) {
    roomBackgroundDefault = resolveConfigRoomBackground(value);
    if (!roomBackgroundReady) return;
    renderRoomBackgroundGrid();
    applyRoomBackground();
}

function getRoomBackgroundUrl(id) {
    if (id === 'default') return roomBackgroundDefault ? roomBackgroundDefault.url : null;
    if (id === 'custom') return roomBackgroundCustomUrl;
    const preset = ROOM_BG_PRESETS.find((p) => p.id === id);
    return preset ? preset.url || null : null;
}

// User's pick wins; an unknown/unavailable pick falls back to the config default, then 'none'
function getActiveRoomBackgroundId() {
    const choice = roomBackgroundChoice;
    if (choice === 'none' || (choice && getRoomBackgroundUrl(choice))) return choice;
    return roomBackgroundDefault ? 'default' : 'none';
}

function toCssUrl(url) {
    return `url("${String(url).replace(/["\\\n\r]/g, encodeURIComponent)}")`;
}

function applyRoomBackground() {
    const id = getActiveRoomBackgroundId();
    const url = getRoomBackgroundUrl(id);
    const rootStyle = document.documentElement.style;
    if (url) rootStyle.setProperty('--room-bg-image', toCssUrl(url));
    else rootStyle.removeProperty('--room-bg-image');
    document.body.classList.toggle('has-room-bg', !!url);
    updateRoomBackgroundSelection(id);
}

function selectRoomBackground(id) {
    roomBackgroundChoice = id === 'default' ? null : id;
    writeRoomBackgroundStorage(ROOM_BG_STORAGE_KEY, roomBackgroundChoice);
    applyRoomBackground();
}

function renderRoomBackgroundGrid() {
    const items = [
        ...(roomBackgroundDefault ? [{ id: 'default', thumb: roomBackgroundDefault.thumb }] : []),
        ...ROOM_BG_PRESETS,
        ...(roomBackgroundCustomUrl ? [{ id: 'custom', thumb: roomBackgroundCustomUrl }] : []),
    ];
    roomBackgroundGrid.replaceChildren(...items.map(createRoomBackgroundTile));
    updateRoomBackgroundSelection(getActiveRoomBackgroundId());
    elemDisplay(roomBackgroundRemoveBtn, !!roomBackgroundCustomUrl, 'flex');
}

function createRoomBackgroundTile({ id, thumb }) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'room-bg-tile';
    tile.dataset.bg = id;
    tile.setAttribute('role', 'radio');

    const preview = document.createElement('span');
    preview.className = 'room-bg-preview';
    preview.setAttribute('aria-hidden', 'true');
    if (thumb) {
        preview.style.backgroundImage = toCssUrl(thumb);
    } else {
        const icon = document.createElement('i');
        icon.className = 'fas fa-ban';
        preview.appendChild(icon);
    }

    const labelKey = `settings.backgroundNames.${id}`;
    const label = document.createElement('span');
    label.className = 'room-bg-label';
    label.setAttribute('data-i18n', labelKey);
    label.textContent = t(labelKey);

    tile.append(preview, label);
    tile.addEventListener('click', () => selectRoomBackground(id));
    return tile;
}

function updateRoomBackgroundSelection(id) {
    if (!roomBackgroundGrid) return;
    roomBackgroundGrid.querySelectorAll('.room-bg-tile').forEach((tile) => {
        const selected = tile.dataset.bg === id;
        tile.classList.toggle('selected', selected);
        tile.setAttribute('aria-checked', String(selected));
        tile.tabIndex = selected ? 0 : -1;
    });
}

// Radio-group keyboard navigation (arrows / Home / End move and select)
function handleRoomBackgroundKeydown(e) {
    const tiles = [...roomBackgroundGrid.querySelectorAll('.room-bg-tile')];
    const index = tiles.indexOf(document.activeElement);
    if (index === -1) return;
    const moves = {
        ArrowRight: index + 1,
        ArrowDown: index + 1,
        ArrowLeft: index - 1,
        ArrowUp: index - 1,
        Home: 0,
        End: tiles.length - 1,
    };
    if (!(e.key in moves)) return;
    e.preventDefault();
    const next = tiles[(moves[e.key] + tiles.length) % tiles.length];
    selectRoomBackground(next.dataset.bg);
    next.focus();
}

async function handleRoomBackgroundFile(e) {
    const file = e.target.files && e.target.files[0];
    e.target.value = ''; // Allow re-selecting the same file
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        toast(t('settings.backgroundInvalidFile'), 'warning');
        return;
    }
    if (file.size > ROOM_BG_MAX_FILE_MB * 1024 * 1024) {
        toast(t('settings.backgroundTooLarge', { size: ROOM_BG_MAX_FILE_MB }), 'warning');
        return;
    }

    let dataUrl;
    try {
        dataUrl = await resizeImageToDataUrl(file, ROOM_BG_MAX_DIMENSION);
    } catch (error) {
        handleError(t('settings.backgroundLoadFailed'), error);
        return;
    }

    roomBackgroundCustomUrl = dataUrl;
    const saved = writeRoomBackgroundStorage(ROOM_BG_CUSTOM_STORAGE_KEY, dataUrl);
    // Drop any older stored image so a reload can't resurrect it
    if (!saved) writeRoomBackgroundStorage(ROOM_BG_CUSTOM_STORAGE_KEY, null);
    renderRoomBackgroundGrid();
    selectRoomBackground('custom');
    if (!saved) toast(t('settings.backgroundNotSaved'), 'warning', 'top', 5000);
}

function handleRoomBackgroundRemove() {
    roomBackgroundCustomUrl = null;
    writeRoomBackgroundStorage(ROOM_BG_CUSTOM_STORAGE_KEY, null);
    if (roomBackgroundChoice === 'custom') selectRoomBackground('default');
    renderRoomBackgroundGrid();
}

// Downscale and re-encode as JPEG so the image fits comfortably in localStorage
function resizeImageToDataUrl(file, maxDimension) {
    return new Promise((resolve, reject) => {
        const objectUrl = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
            URL.revokeObjectURL(objectUrl);
            const { naturalWidth: width, naturalHeight: height } = img;
            if (!width || !height) {
                reject(new Error('Image has no intrinsic size'));
                return;
            }
            const scale = Math.min(1, maxDimension / Math.max(width, height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(width * scale));
            canvas.height = Math.max(1, Math.round(height * scale));
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#080b10'; // Backdrop for transparent images
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg', 0.85));
        };
        img.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            reject(new Error('Unable to decode image'));
        };
        img.src = objectUrl;
    });
}

// Disable the sign-in camera/mic switches when the device is missing or permission is blocked
async function syncJoinToggleAvailability() {
    const toggles = [
        { el: joinVideoToggle, permission: 'camera', kind: 'videoinput', stored: 'callMeJoinVideo', param: 'video' },
        {
            el: joinAudioToggle,
            permission: 'microphone',
            kind: 'audioinput',
            stored: 'callMeJoinAudio',
            param: 'audio',
        },
    ];

    let devices = [];
    try {
        devices = await navigator.mediaDevices.enumerateDevices();
    } catch (e) {
        console.warn('Could not enumerate devices for join toggles:', e);
    }

    for (const { el, permission, kind, stored, param } of toggles) {
        const apply = (denied) => {
            // Some browsers list no devices before permission, so only trust a non-empty list
            const missing = devices.length > 0 && !devices.some((d) => d.kind === kind);
            const unavailable = denied || missing;
            el.disabled = unavailable;
            el.checked = unavailable ? false : (joinMediaParams[param] ?? localStorage[stored] !== 'false');
        };

        apply(false);

        try {
            const status = await navigator.permissions.query({ name: permission });
            apply(status.state === 'denied');
            status.addEventListener('change', () => apply(status.state === 'denied'));
        } catch (e) {
            // Permissions API for camera/microphone is not supported by every browser
        }
    }
}

// Read an on/off URL parameter: null when missing or not recognized
function getBooleanParam(name) {
    const value = new URLSearchParams(window.location.search).get(name)?.toLowerCase();
    if (['1', 'true'].includes(value)) return true;
    if (['0', 'false'].includes(value)) return false;
    return null;
}

// Handle Room direct join
async function handleDirectJoin() {
    const usp = new URLSearchParams(window.location.search);
    const user = usp.get('user');
    const call = usp.get('call');
    const room = usp.get('room');
    const password = usp.get('password');

    // Prefill the room name if provided in the URL
    if (room && roomIn) {
        roomIn.value = room;
    }

    if (user) {
        console.log('Direct Join detected', { user, call, room, password });

        // SignIn
        usernameIn.value = user;
        handleSignInClick();

        if (call) {
            // Keep the target at hand in case the sign-in has to be retried
            if (directCallInput) directCallInput.value = call;
            // Call user if call is provided
            autoCallTimer = setTimeout(() => {
                handleUserClickToCall(call);
            }, 3000);
        }
    }
}

// Start Session Time
function startSessionTime() {
    console.log('Start session time');
    elemDisplay(sessionTime, true, 'inline-flex');
    let sessionElapsedTime = 0;
    sessionTime.innerText = secondsToHms(sessionElapsedTime);

    if (sessionTimerId !== null) {
        clearInterval(sessionTimerId);
    }

    sessionTimerId = setInterval(function printTime() {
        sessionElapsedTime++;
        sessionTime.innerText = secondsToHms(sessionElapsedTime);
    }, 1000);
}

// Stop Session Time
function stopSessionTime() {
    console.log('Stop session time');
    if (sessionTimerId !== null) {
        clearInterval(sessionTimerId);
        sessionTimerId = null;
    }
    elemDisplay(sessionTime, false);
}

// Session Time in h/m/s
function secondsToHms(d) {
    return [Math.floor(d / 3600), Math.floor((d % 3600) / 60), d % 60]
        .map((value) => String(value).padStart(2, '0'))
        .join(':');
}

// WebSocket event listeners are wired in initSocket() after the password
// (if required) has been resolved.

// Handle WebSocket connection establishment
function handleSocketConnect() {
    console.log('Connected to the signaling server');
    if (!userSignedIn) return;

    // The connection was lost and the server has signed this user out: sign in again, otherwise
    // nobody in the room can see or call them. Calls still ringing were cancelled by the server.
    if (!connectedUser && (pendingUser || incomingCallData)) handleLeave(false);
    // Not sendMsg(), which replaces the name with the one of the peer
    socket.emit('message', {
        type: 'signIn',
        name: userName,
        room: roomName,
        status: myStatusSelect.value,
        sessionToken,
        inCall: Boolean(connectedUser),
    });
}

// Handle WebSocket errors
function handleSocketError(err) {
    handleError(t('errors.socketError'), err.message);
}

// Handle incoming messages based on type
function handleMessage(data) {
    const { type } = data;

    console.log('Got message', type);

    switch (type) {
        case 'ping':
            handlePing(data);
            break;
        case 'signIn':
            handleSignIn(data);
            break;
        case 'notfound':
            handleNotFound(data);
            break;
        case 'pushSent':
            handlePushSent(data);
            break;
        case 'offerAccept':
            offerAccept(data);
            break;
        case 'offerCreate':
            // Only the user I am calling can accept my call: never send my tracks to anyone else
            if (!pendingUser || data.to !== pendingUser) {
                console.warn('Ignored offerCreate that does not match an outgoing call');
                break;
            }
            // Apply caller's media status when receiving offerCreate
            if (data.callerMediaStatus) {
                applyCallerMediaStatus(data.callerMediaStatus);
            }
            if (data.iceServers) config.iceServers = data.iceServers;
            offerCreate();
            break;
        case 'offerDecline':
            handleOfferDecline(data);
            break;
        case 'offerBusy':
            handleOfferBusy(data);
            break;
        case 'offer':
            handleOffer(data);
            break;
        case 'answer':
            handleAnswer(data);
            break;
        case 'candidate':
            handleCandidate(data);
            break;
        case 'users':
            handleUsers(data);
            break;
        case 'remoteAudio':
            handleRemoteAudio(data);
            break;
        case 'remoteVideo':
            handleRemoteVideo(data);
            break;
        case 'remoteScreenShare':
            handleRemoteScreenShare(data);
            break;
        case 'chat':
            addChatMessage(data, false);
            break;
        case 'privateChat':
            handleIncomingPrivateChat(data);
            break;
        case 'chatDelete':
            handleChatDelete(data);
            break;
        case 'privateChatDelete':
            handlePrivateChatDelete(data);
            break;
        case 'privateChatClear':
            handlePrivateChatClear(data);
            break;
        case 'privateChatFailed':
            handlePrivateChatFailed(data);
            break;
        case 'leave':
            handleLeave(false);
            break;
        case 'error':
            handleError(data.message, data.message);
            break;
        default:
            break;
    }
}

// Enumerate Devices for camera swap functionality
async function handleEnumerateDevices() {
    try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoInputs = devices.filter((device) => device.kind === 'videoinput');
        if (videoInputs.length > 1 && userInfo.device.isMobile) {
            swapCameraBtn.addEventListener('click', swapCamera);
            elemDisplay(swapCameraBtn, true, 'inline-flex');
        }

        // Check if screen sharing is supported
        if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
            elemDisplay(screenShareBtn, true, 'inline-flex');
        } else {
            elemDisplay(screenShareBtn, false);
            console.log('Screen sharing not supported in this browser');
        }
    } catch (error) {
        handleError(t('errors.enumerateDevicesFailed'), error);
    }
}

// Handle Listeners
function handleListeners() {
    signInBtn.addEventListener('click', handleSignInClick);
    shareRoomBtn.addEventListener('click', () => toggleShareCard(shareCard.hidden));
    shareCardCloseBtn.addEventListener('click', closeShareCard);
    shareCardInviteBtn.addEventListener('click', handleInviteClick);
    shareCardCopyBtn.addEventListener('click', handleShareCardCopy);
    shareCardQrBtn.addEventListener('click', () => toggleShareCardQr(shareCardQr.hidden));
    shareCard.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeShareCard();
    });
    hideLocalVideoToggle.addEventListener('change', toggleLocalVideo);
    videoBtn.addEventListener('click', handleVideoClick);
    audioBtn.addEventListener('click', handleAudioClick);
    screenShareBtn.addEventListener('click', handleScreenShareClick);
    leaveBtn.addEventListener('click', handleLeaveClick);
    exitSidebarBtn.addEventListener('click', handleExitSidebarClick);
    localVideoContainer.addEventListener('click', toggleFullScreen);
    remoteVideo.addEventListener('click', toggleFullScreen);
    // The container goes full screen, so that the screen can be zoomed there too
    enableTouchZoom(remoteScreenContainer, enableMouseZoom(remoteScreen), () =>
        toggleElementFullScreen(remoteScreenContainer)
    );
    localScreen.addEventListener('click', toggleFullScreen);
    [localVideo, remoteVideo, localScreen].forEach(enableMouseZoom);
    usernameIn.addEventListener('keyup', (e) => handleKeyUp(e, handleSignInClick));
    usernameIn.addEventListener('input', () => {
        usernameIn.classList.remove('is-generated');
        showUsernameError(false);
    });
    if (roomIn) {
        roomIn.addEventListener('keyup', (e) => handleKeyUp(e, handleSignInClick));
        roomIn.addEventListener('input', () => {
            roomIn.classList.remove('is-generated');
            showUsernameError(false);
        });
    }
    document.getElementById('randomUsernameBtn').addEventListener('click', handleRandomUsername);
    document.getElementById('copyUsernameBtn').addEventListener('click', handleCopyUsername);
    document.getElementById('randomRoomBtn').addEventListener('click', handleRandomRoom);
    document.getElementById('copyRoomBtn').addEventListener('click', handleCopyRoom);
    document.getElementById('copyRoomNameBtn').addEventListener('click', handleCopyRoomName);
    myStatusSelect.addEventListener('change', handleMyStatusChange);
    usersTab.addEventListener('click', () => switchTab('users'));
    chatTab.addEventListener('click', () => switchTab('chat'));
    settingsTab.addEventListener('click', () => switchTab('settings'));
    // Settings event listeners
    videoSelect.addEventListener('change', handleVideoDeviceChange);
    audioSelect.addEventListener('change', handleAudioDeviceChange);
    audioOutputSelect.addEventListener('change', handleAudioOutputDeviceChange);
    testDevicesBtn.addEventListener('click', testSpeaker);
    refreshDevicesBtn.addEventListener('click', refreshDevices);
    // Chat event listeners
    emojiBtn.addEventListener('click', handleEmojiClick);
    saveChatBtn.addEventListener('click', handleSaveChatClick);
    clearChatBtn.addEventListener('click', handleClearChatClick);
    if (privateEmojiBtn) privateEmojiBtn.addEventListener('click', handlePrivateEmojiClick);

    // Direct call listeners
    directCallBtn.addEventListener('click', () => handleCallNowClick(false));
    callNowVideoBtn.addEventListener('click', () => handleCallNowClick(true));
    directCallInput.addEventListener('keyup', (e) => handleKeyUp(e, handleDirectCallClick));
    cancelCallBtn.addEventListener('click', handleCancelCall);
    document.addEventListener('keydown', handleCallingOverlayKeydown);
    acceptCallBtn.addEventListener('click', handleAcceptIncomingCall);
    declineCallBtn.addEventListener('click', handleDeclineIncomingCall);

    // Language change event listener - reapply config after translation
    window.addEventListener('languageChanged', () => {
        handleConfig();
        renderUserList();
    });

    // Sidebar toggle
    if (sidebarBtn && userSidebar) {
        sidebarBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            userSidebar.classList.toggle('active');
            // Clear message badge when opening sidebar with chat tab active
            if (userSidebar.classList.contains('active') && currentTab === 'chat') {
                unreadMessages = 0;
                updateChatNotification();
            }
        });

        // Utility to handle click outside for any element
        function handleClickOutside(targetElement, triggerElement, callback, minWidth = 0, extraExclude = null) {
            document.addEventListener('click', (e) => {
                if (minWidth && window.innerWidth > minWidth) return;
                let el = e.target;
                let shouldExclude = false;
                while (el) {
                    if (
                        el instanceof HTMLElement &&
                        (el === targetElement || el === triggerElement || el === extraExclude)
                    ) {
                        shouldExclude = true;
                        break;
                    }
                    el = el.parentElement;
                }
                if (!shouldExclude) callback();
            });
        }

        // Hide sidebar on mobile when clicking outside
        handleClickOutside(
            userSidebar,
            sidebarBtn,
            () => {
                if (userSidebar.classList.contains('active')) {
                    userSidebar.classList.remove('active');
                }
            },
            768,
            privateChatPanel
        );

        // Hide emoji picker when clicking outside
        handleClickOutside(emojiPicker, emojiBtn, () => {
            if (emojiPicker && emojiPicker.classList.contains('show')) {
                emojiPicker.classList.remove('show');
            }
        });

        // Hide private chat emoji picker when clicking outside
        if (privateEmojiPicker && privateEmojiBtn) {
            handleClickOutside(privateEmojiPicker, privateEmojiBtn, () => {
                if (privateEmojiPicker.classList.contains('show')) {
                    privateEmojiPicker.classList.remove('show');
                }
            });
        }
    }
}

// Initialize hidden file input and handlers for file sharing
function initializeFileSharing() {
    fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.style.display = 'none';
    document.body.appendChild(fileInput);

    fileInput.addEventListener('change', async () => {
        const file = fileInput.files[0];
        if (!file) return;

        if (!dataChannel || dataChannel.readyState !== 'open') {
            toast(t('file.dataChannelNotReady'), 'warning', 'top', 3000);
            fileInput.value = '';
            return;
        }

        if (!connectedUser || pendingFileRecipient !== connectedUser) {
            toast(t('file.onlyActiveParticipant'), 'warning', 'top', 3000);
            fileInput.value = '';
            return;
        }

        try {
            await sendFileOverDataChannel(file);
        } catch (error) {
            handleError(t('file.failedToSend'), error.message || error);
        } finally {
            fileInput.value = '';
            pendingFileRecipient = null;
        }
    });

    // Create global file transfer status container (top-center of the screen)
    if (!fileTransferStatusEl) {
        fileTransferStatusEl = document.createElement('div');
        fileTransferStatusEl.id = 'fileTransferStatus';
        fileTransferStatusEl.className = 'file-transfer-status';
        document.body.appendChild(fileTransferStatusEl);
    }
}

// Hide sidebar after user selection (on mobile)
function handleUserClickToCall(user) {
    if (!user) {
        handleError(t('errors.noUserSelected'));
        return;
    }
    if (user === userName) {
        handleError(t('errors.cannotCallSelf'));
        return;
    }
    if (userStatuses.get(user) === 'dnd') {
        toast(t('room.callDnd', { username: user }), 'warning', 'top', 4000);
        return;
    }
    selectedUser = user;
    pendingUser = user;
    renderUserList();
    sendMsg({
        type: 'offerAccept',
        from: userName,
        to: user,
    });
    showCallingOverlay(user);
    if (userSidebar.classList.contains('active')) {
        userSidebar.classList.remove('active');
    }
}

// Handle element display
function elemDisplay(element, display, mode = 'block') {
    if (element) element.style.display = display ? mode : 'none';
}

// Generic keyUp handler
function handleKeyUp(e, callback) {
    if (e.key === 'Enter') {
        e.preventDefault();
        callback();
    }
}

// Show or clear the "name already in use" error under the username field
function showUsernameError(show) {
    usernameError.hidden = !show;
    usernameIn.setAttribute('aria-invalid', String(show));
}

// Handle sign-in button click
function handleSignInClick() {
    showUsernameError(false);
    userName = usernameIn.value.trim();
    roomName = roomIn ? roomIn.value.trim() : '';
    if (userName.length > 0) {
        sendMsg({
            type: 'signIn',
            name: userName,
            room: roomName,
            status: myStatusSelect.value,
        });
        localStorage.callMeUsername = userName;
        localStorage.callMeRoom = roomName;
    }
}

// Handle direct call button click (sign in + auto-call)
function handleDirectCallClick() {
    const myName = usernameIn.value.trim();
    const callTarget = directCallInput ? directCallInput.value.trim() : '';
    if (!myName) {
        handleError(t('signIn.enterUsername'));
        usernameIn.focus();
        return;
    }
    if (!callTarget) {
        handleError(t('errors.noUserSelected'));
        if (directCallInput) directCallInput.focus();
        return;
    }
    showUsernameError(false);
    // Store call target for after sign-in
    userName = myName;
    roomName = roomIn ? roomIn.value.trim() : '';
    if (!callNowTarget) {
        localStorage.callMeUsername = myName;
        localStorage.callMeRoom = roomName;
    }
    sendMsg({
        type: 'signIn',
        name: myName,
        room: roomName,
        status: myStatusSelect.value,
    });
    // After sign-in completes, auto-call the target user
    clearInterval(autoCallTimer);
    const waitForSignIn = setInterval(() => {
        if (userSignedIn) {
            clearInterval(waitForSignIn);
            setTimeout(() => handleUserClickToCall(callTarget), 1500);
        }
    }, 200);
    autoCallTimer = waitForSignIn;
    // Safety timeout to avoid infinite loop
    setTimeout(() => clearInterval(waitForSignIn), 15000);
}

// Show calling overlay
function showCallingOverlay(targetUser) {
    if (!callingOverlay) return;
    callingElapsed = 0;
    callingPreviousFocus = document.activeElement;
    if (callingAvatar) {
        callingAvatar.textContent = targetUser
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => Array.from(part)[0])
            .join('')
            .toUpperCase();
    }
    if (callingUsername) callingUsername.textContent = targetUser;
    updateCallingCountdown();
    if (cancelCallBtn) {
        const cancelLabel = t('room.cancelCall');
        cancelCallBtn.title = cancelLabel;
        cancelCallBtn.setAttribute('aria-label', cancelLabel);
    }
    callingOverlay.setAttribute('aria-hidden', 'false');
    callingOverlay.style.display = 'flex';
    cancelCallBtn?.focus();

    if (callingTimerId) clearInterval(callingTimerId);
    callingTimerId = setInterval(() => {
        callingElapsed++;
        if (callingElapsed >= ringTimeout) {
            handleCallTimeout();
            return;
        }
        updateCallingCountdown();
    }, 1000);
}

function updateCallingCountdown() {
    if (!callingTimer) return;
    callingTimer.textContent = t('room.callingCountdown', {
        seconds: Math.max(ringTimeout - callingElapsed, 0),
    });
}

// Hide calling overlay
function hideCallingOverlay() {
    if (!callingOverlay) return;
    callingOverlay.style.display = 'none';
    callingOverlay.setAttribute('aria-hidden', 'true');
    if (callingTimerId) {
        clearInterval(callingTimerId);
        callingTimerId = null;
    }
    callingElapsed = 0;
    if (callingPreviousFocus?.isConnected) {
        callingPreviousFocus.focus();
    }
    callingPreviousFocus = null;
}

function handleCallingOverlayKeydown(event) {
    if (event.key !== 'Escape' || callingOverlay?.getAttribute('aria-hidden') !== 'false') return;
    event.preventDefault();
    handleCancelCall();
}

// Handle cancel call button click
function handleCancelCall() {
    hideCallingOverlay();
    if (pendingUser) {
        // Notify the remote user that the call was cancelled
        sendMsg({ type: 'leave', name: pendingUser });
        pendingUser = null;
    }
    toast(t('messages.callEnded'), 'info', 'top', 2000);
}

function handleCallTimeout() {
    const timedOutUser = pendingUser;
    hideCallingOverlay();
    if (timedOutUser) {
        sendMsg({ type: 'leave', name: timedOutUser });
        pendingUser = null;
        toast(t('room.callTimeout', { username: timedOutUser }), 'warning', 'top', 4000);
    }
}

// Link that opens the home page with the current room prefilled
function getRoomUrl() {
    const url = new URL(window.location.origin);
    if (roomName) url.searchParams.set('room', roomName);
    return url.toString();
}

// Show or hide the invite card above the room controls
function toggleShareCard(show) {
    if (show) {
        const roomUrl = getRoomUrl();
        shareCardUrl.textContent = roomUrl.replace(/^https?:\/\//, '');
        shareCardUrl.title = roomUrl;
        toggleShareCardQr(false);
    }
    shareCard.hidden = !show;
    shareRoomBtn.setAttribute('aria-expanded', String(show));
}

// Close the invite card from within, giving the focus back to the button that opens it
function closeShareCard() {
    toggleShareCard(false);
    shareRoomBtn.focus({ preventScroll: true });
}

function toggleShareCardQr(show) {
    if (show) {
        try {
            new QRious({ element: shareCardQrCanvas, value: getRoomUrl(), size: 512 });
        } catch (error) {
            // The library may be blocked or unreachable: the link is still there to share
            handleError(t('invite.qrFailed'), error);
            return;
        }
    }
    shareCardQr.hidden = !show;
    shareCardQrBtn.setAttribute('aria-expanded', String(show));
    if (show) shareCardQr.scrollIntoView({ block: 'nearest' });
}

// Alone in the room: suggest inviting someone, unless a call is about to start or the app is embedded
function suggestInvite() {
    const isCalling = autoCallTimer !== null || connectedUser || pendingUser || incomingCallData;
    const isEmbedded = window.self !== window.top;
    if (allConnectedUsers.length === 0 && !isCalling && !isEmbedded) toggleShareCard(true);
}

// Invite with the system share sheet where available, otherwise copy the link
async function handleInviteClick() {
    const roomUrl = getRoomUrl();
    if (!navigator.share) {
        await copyToClipboard(roomUrl);
        return;
    }
    try {
        await navigator.share({
            title: document.title,
            text: t('messages.shareRoomText'),
            url: roomUrl,
        });
    } catch (error) {
        if (error.name !== 'AbortError') await copyToClipboard(roomUrl);
    }
}

async function handleShareCardCopy() {
    if (!(await copyToClipboard(getRoomUrl()))) return;
    const icon = shareCardCopyBtn.querySelector('i');
    icon.classList.replace('fa-copy', 'fa-check');
    setTimeout(() => icon.classList.replace('fa-check', 'fa-copy'), 1500);
}

// Pick a decoy glyph that keeps the same visual shape as the final character
function randomGlyphFor(char) {
    if (/[A-Z]/.test(char)) return pickRandom(SCRAMBLE_POOLS.upper);
    if (/[a-z]/.test(char)) return pickRandom(SCRAMBLE_POOLS.lower);
    if (/[0-9]/.test(char)) return pickRandom(SCRAMBLE_POOLS.digit);
    return char;
}

function pickRandom(pool) {
    return pool[Math.floor(Math.random() * pool.length)];
}

// Reveal a value inside an input with a fast left-to-right decoding flicker
function scrambleTextInto(input, finalValue, { duration = 480, flickerRate = 34, onComplete } = {}) {
    if (!input) return;

    if (input._scrambleRaf) {
        cancelAnimationFrame(input._scrambleRaf);
        input._scrambleRaf = null;
    }

    const finish = () => {
        input.value = finalValue;
        input.classList.remove('is-scrambling');
        input._scrambleRaf = null;
        onComplete?.();
    };

    const chars = [...finalValue];
    if (!chars.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        finish();
        return;
    }

    const revealStep = duration / chars.length;
    const start = performance.now();
    let lastFlicker = 0;
    let frame = chars.map(randomGlyphFor);

    input.classList.add('is-scrambling');

    const tick = (now) => {
        const revealed = Math.floor((now - start) / revealStep);
        if (revealed >= chars.length) {
            finish();
            return;
        }
        if (now - lastFlicker >= flickerRate) {
            lastFlicker = now;
            frame = chars.map(randomGlyphFor);
        }
        input.value = chars.map((char, i) => (i < revealed ? char : frame[i])).join('');
        input._scrambleRaf = requestAnimationFrame(tick);
    };

    input._scrambleRaf = requestAnimationFrame(tick);
}

// Spin the trigger icon while the value is being decoded
function pulseGenerateBtn(btn) {
    const icon = btn?.querySelector('i');
    if (!icon) return;
    icon.classList.remove('is-shuffling');
    void icon.offsetWidth;
    icon.classList.add('is-shuffling');
    icon.addEventListener('animationend', () => icon.classList.remove('is-shuffling'), { once: true });
}

// Generate random username
function handleRandomUsername() {
    const adjectives = ['Cool', 'Fast', 'Bright', 'Swift', 'Bold', 'Calm', 'Lucky', 'Brave', 'Clever', 'Happy'];
    const nouns = ['Fox', 'Eagle', 'Tiger', 'Wolf', 'Hawk', 'Lion', 'Bear', 'Panda', 'Falcon', 'Shark'];
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
    const noun = nouns[Math.floor(Math.random() * nouns.length)];
    const num = Math.floor(Math.random() * 1000);
    usernameIn.classList.remove('is-generated');
    showUsernameError(false);
    pulseGenerateBtn(document.getElementById('randomUsernameBtn'));
    scrambleTextInto(usernameIn, `${adj}${noun}${num}`, {
        duration: 420,
        onComplete: () => usernameIn.classList.add('is-generated'),
    });
}

// Copy username to clipboard
async function handleCopyUsername() {
    const username = usernameIn.value.trim();
    if (!username) {
        toast(t('signIn.enterUsername'), 'warning', 'top', 2000);
        usernameIn.focus();
        return;
    }
    try {
        await navigator.clipboard.writeText(username);
        toast(t('messages.usernameCopied', { username }), 'success', 'top', 3000);
    } catch (error) {
        handleError(t('errors.copyToClipboardFailed'), error.message);
    }
}

// Generate random room name
function handleRandomRoom() {
    if (!roomIn) return;
    roomIn.classList.remove('is-generated');
    showUsernameError(false);
    pulseGenerateBtn(document.getElementById('randomRoomBtn'));
    scrambleTextInto(roomIn, crypto.randomUUID(), {
        duration: 620,
        onComplete: () => roomIn.classList.add('is-generated'),
    });
}

// Copy room name to clipboard
async function handleCopyRoom() {
    if (!roomIn) return;
    const room = roomIn.value.trim();
    if (!room) {
        toast(t('signIn.enterRoom'), 'warning', 'top', 2000);
        roomIn.focus();
        return;
    }
    try {
        await navigator.clipboard.writeText(room);
        toast(t('messages.roomNameCopied', { room }), 'success', 'top', 3000);
    } catch (error) {
        handleError(t('errors.copyToClipboardFailed'), error.message);
    }
}

// Copy the current room name (from the Users sidebar label) to clipboard
async function handleCopyRoomName() {
    const room = roomName || 'Public';
    try {
        await navigator.clipboard.writeText(room);
        toast(t('messages.roomNameCopied', { room }), 'success', 'top', 3000);
    } catch (error) {
        handleError(t('errors.copyToClipboardFailed'), error.message);
    }
}

// Copy text to clipboard, returns whether it was copied
async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        toast(t('messages.roomCopied', { text }), 'success', 'top', 3000);
        return true;
    } catch (error) {
        handleError(t('errors.copyToClipboardFailed'), error.message);
        return false;
    }
}

// Toggle local video visibility
function toggleLocalVideo() {
    localVideoContainer.classList.toggle('hide');
}

// Handle call button click
function handleCallBtnClick() {
    handleUserClickToCall(selectedUser);
}

// Find the live track of a kind; `source` may be null (screen not shared)
function getLiveTrack(source, kind) {
    return source?.getTracks().find((track) => track.kind === kind && track.readyState === 'live') || null;
}

// Each kind is negotiated twice, in this order: camera/microphone first, then the shared screen.
// Looking them up by position also works while nothing is being sent (sender.track is null).
function getTransceiversByKind(kind) {
    return thisConnection ? thisConnection.getTransceivers().filter((t) => t.receiver.track.kind === kind) : [];
}

function getDeviceSender(kind) {
    return getTransceiversByKind(kind)[0]?.sender;
}

function getScreenSender(kind) {
    return getTransceiversByKind(kind)[1]?.sender;
}

// Toggle video stream — actually stop/restart the camera to release hardware (turn off LED)
async function handleVideoClick() {
    if (!stream) return;
    const videoTrack = stream.getVideoTracks()[0];
    const isCameraOn = videoTrack && videoTrack.readyState === 'live' && videoTrack.enabled;

    if (isCameraOn) {
        // Stop the camera track to release the hardware and turn off the LED
        videoTrack.stop();
        videoTrack.enabled = false;
        videoBtn.classList.add('btn-danger');
        showCameraOffOverlay('local', true);

        // Replace the track on the peer connection with null to stop sending video
        if (thisConnection) {
            const videoSender = getDeviceSender('video');
            if (videoSender) {
                try {
                    await videoSender.replaceTrack(null);
                } catch (error) {
                    console.warn('Failed to replace video track with null:', error);
                }
            }
        }

        // Send media status to server
        sendMediaStatusToServer();
        sendMsg({ type: 'remoteVideo', enabled: false });
    } else {
        // Re-acquire camera to restart the hardware
        try {
            const constraints = {
                video: selectedDevices.videoInput ? { deviceId: { exact: selectedDevices.videoInput } } : true,
                audio: false,
            };
            const newStream = await navigator.mediaDevices.getUserMedia(constraints);
            const newVideoTrack = newStream.getVideoTracks()[0];

            if (!newVideoTrack) {
                throw new Error('No video track found in new stream');
            }

            // Replace the old stopped track in the stream
            const oldVideoTrack = stream.getVideoTracks()[0];
            if (oldVideoTrack) {
                stream.removeTrack(oldVideoTrack);
                oldVideoTrack.stop();
            }
            stream.addTrack(newVideoTrack);
            localVideo.srcObject = stream;
            handleVideoMirror(localVideo, stream);

            // Update peer connection with the new track
            if (thisConnection) {
                const videoSender = getDeviceSender('video');
                if (videoSender) {
                    await videoSender.replaceTrack(newVideoTrack);
                }
            }

            videoBtn.classList.remove('btn-danger');
            showCameraOffOverlay('local', false);

            // Send media status to server
            sendMediaStatusToServer();
            sendMsg({ type: 'remoteVideo', enabled: true });

            if (!oldVideoTrack) await syncDevicesAfterFirstUse();
        } catch (error) {
            console.error('Failed to restart camera:', error);
            handleError(t('errors.cameraRestartFailed') || 'Failed to restart camera');
        }
    }
}

// Toggle audio stream
async function handleAudioClick() {
    if (!stream) return;
    // Not requested on join because of the URL: ask for the microphone now
    if (!stream.getAudioTracks().length && joinMediaParams.audio === false) {
        audioBtn.disabled = true;
        await updateAudioStream();
        audioBtn.disabled = false;
        if (stream.getAudioTracks().length) await syncDevicesAfterFirstUse();
    }

    const audioTrack = stream.getAudioTracks()[0];
    if (!audioTrack) return;
    audioTrack.enabled = !audioTrack.enabled;
    audioBtn.classList.toggle('btn-danger');

    // Send media status to server
    sendMediaStatusToServer();

    sendMsg({
        type: 'remoteAudio',
        enabled: audioTrack.enabled,
    });
}

// Device names and the camera swap are only known once the browser has granted access
async function syncDevicesAfterFirstUse() {
    await handleEnumerateDevices();
    await initializeDeviceSettings();
    updateUIForAvailableDevices();
}

// Handle screen sharing toggle
async function handleScreenShareClick() {
    try {
        if (screenStream) {
            stopScreenSharing();
        } else {
            await startScreenSharing();
        }
    } catch (error) {
        handleError(t('errors.screenShareFailed'), error.message);
        console.error('Screen sharing error:', error);
    }
}

// Show the remote screen as the main view, with the remote camera as a tile, while it is shared
function updateRemoteScreen() {
    const show = !!remoteScreen.srcObject && !!lastAppliedMediaStatus?.screenSharing;
    remoteVideoContainer.classList.toggle('remote-screen-active', show);
    if (show) {
        remoteScreen.play().catch(() => {});
    } else if (document.fullscreenElement === remoteScreenContainer) {
        document.exitFullscreen();
    }
}

// Send the shared screen to the peer, or stop sending it when there is none
function updateScreenSenders() {
    MEDIA_KINDS.forEach((kind) => {
        // Not awaited: it may never settle if the peer hangs up meanwhile
        getScreenSender(kind)
            ?.replaceTrack(getLiveTrack(screenStream, kind))
            .catch((error) => console.warn(`Failed to update screen ${kind} track on peer:`, error));
    });
}

// Reflect the local screen sharing state in the UI
function updateLocalScreen() {
    const sharing = !!screenStream;
    localScreen.srcObject = screenStream;
    localScreenContainer.classList.toggle('active', sharing);
    screenShareBtn.classList.toggle('btn-warning', sharing);
    screenShareBtn.classList.toggle('btn-success', !sharing);
    screenShareBtn.title = t(sharing ? 'controls.stopScreenShare' : 'controls.startScreenShare');
    screenShareBtn.innerHTML = `<i class="fas ${sharing ? 'fa-stop' : 'fa-desktop'}"></i>`;
}

// Start screen sharing, alongside the camera
async function startScreenSharing() {
    screenShareBtn.disabled = true;
    try {
        const newScreenStream = await navigator.mediaDevices.getDisplayMedia({
            video: {
                cursor: 'always',
                displaySurface: 'monitor',
            },
            // The call itself must not be captured, or the peer would hear their own voice back
            audio: { restrictOwnAudio: true },
            systemAudio: 'exclude',
        });
        screenStream = newScreenStream;

        // The user may stop sharing from the browser UI
        newScreenStream.getVideoTracks()[0].onended = () => {
            if (screenStream === newScreenStream) stopScreenSharing();
        };

        updateLocalScreen();
        updateScreenSenders();
        sendMediaStatusToServer();

        toast(t('messages.screenShareStarted'), 'success', 'top', 2000);
        console.log('Screen sharing started');
    } catch (error) {
        if (error.name === 'NotAllowedError') {
            handleError(t('errors.screenSharePermissionDenied'));
        } else if (error.name === 'NotSupportedError') {
            handleError(t('errors.screenShareNotSupported'));
        } else {
            handleError(t('errors.screenShareStartFailed'), error.message);
        }
        throw error;
    } finally {
        screenShareBtn.disabled = false;
    }
}

// Stop screen sharing, leaving the camera untouched
function stopScreenSharing() {
    if (!screenStream) return;
    try {
        screenStream.getTracks().forEach((track) => track.stop());
        screenStream = null;

        updateLocalScreen();
        updateScreenSenders();
        sendMediaStatusToServer();

        toast(t('messages.screenShareStopped'), 'success', 'top', 2000);
        console.log('Screen sharing stopped');
    } catch (error) {
        handleError(t('errors.screenShareStopFailed'), error.message);
        console.error('Stop screen sharing error:', error);
    }
}

// Detect if back or front camera
function detectCameraFacingMode(stream) {
    if (!stream || !stream.getVideoTracks().length) {
        console.warn("No video track found in the stream. Defaulting to 'user'.");
        return 'user';
    }
    const videoTrack = stream.getVideoTracks()[0];
    const settings = videoTrack.getSettings();
    const capabilities = videoTrack.getCapabilities?.() || {};
    const facingMode = settings.facingMode || capabilities.facingMode?.[0] || 'user';
    return facingMode === 'environment' ? 'environment' : 'user';
}

// Function to swap between user-facing and environment cameras
async function swapCamera() {
    if (!stream) return;
    camera = camera === 'user' ? 'environment' : 'user';

    const videoConstraints = camera === 'user' ? true : { facingMode: { exact: camera } };

    try {
        const newStream = await navigator.mediaDevices.getUserMedia({ video: videoConstraints });
        const oldVideoTrack = stream.getVideoTracks()[0];

        // Update selectedDevices.videoInput so video toggle re-acquires the correct camera
        const newVideoTrack = newStream.getVideoTracks()[0];
        if (newVideoTrack) {
            const newSettings = newVideoTrack.getSettings();
            if (newSettings.deviceId) {
                selectedDevices.videoInput = newSettings.deviceId;
            }
        }

        // Refresh video streams
        if (!refreshLocalVideoStream(newStream)) {
            newStream.getTracks().forEach((track) => track.stop());
            return;
        }
        await refreshPeerVideoStreams(newStream);

        // Stop the previous video track only after the new one is in place
        if (oldVideoTrack && oldVideoTrack !== newVideoTrack) {
            oldVideoTrack.stop();
        }

        // Check video/audio status
        checkVideoAudioStatus();
    } catch (error) {
        handleError(t('errors.swapCameraFailed'), error);
    }
}

// Update the local video stream
function refreshLocalVideoStream(newStream) {
    const videoTrack = newStream.getVideoTracks()[0];
    if (!videoTrack) {
        handleError(t('errors.noVideoTrackInStream'));
        return false;
    }

    // Preserve previous video enabled state (if the user had video disabled)
    let wasVideoEnabled = true;
    try {
        if (stream && stream.getVideoTracks().length > 0) {
            wasVideoEnabled = stream.getVideoTracks()[0].enabled;
        } else if (videoBtn && videoBtn.classList.contains('btn-danger')) {
            wasVideoEnabled = false;
        }
    } catch (e) {
        console.warn('Could not determine previous video enabled state:', e);
    }

    // Apply preserved enabled state to new track
    videoTrack.enabled = wasVideoEnabled;

    // Audio is optional: users may join with camera access but no microphone
    const updatedStream = new MediaStream([videoTrack, ...stream.getAudioTracks()]);

    stream = updatedStream;
    localVideo.srcObject = stream;

    // Reflect video state in UI and overlays
    if (wasVideoEnabled) {
        videoBtn && videoBtn.classList.remove('btn-danger');
        showCameraOffOverlay('local', false);
    } else {
        videoBtn && videoBtn.classList.add('btn-danger');
        showCameraOffOverlay('local', true);
    }

    handleVideoMirror(localVideo, stream);
    return true;
}

// handle video mirror
function handleVideoMirror(video, stream) {
    const cameraFacingMode = detectCameraFacingMode(stream);
    cameraFacingMode === 'environment'
        ? video.classList.remove('mirror') // Back camera → No mirror
        : video.classList.add('mirror'); // Disable mirror for rear camera
}

// Update the video stream for all peers
async function refreshPeerVideoStreams(newStream) {
    if (!thisConnection) return;

    const videoTrack = newStream.getVideoTracks()[0];
    if (!videoTrack) {
        handleError(t('errors.noVideoTrackForPeer'));
        return;
    }

    const videoSender = getDeviceSender('video');
    if (videoSender) {
        try {
            await videoSender.replaceTrack(videoTrack);
        } catch (error) {
            handleError(t('errors.replacingTrack', { message: error.message }));
        }
    }
}

// Check video audio status
function checkVideoAudioStatus() {
    if (!stream) return;
    if (videoBtn.classList.contains('btn-danger')) {
        const videoTrack = stream.getVideoTracks()[0];
        if (videoTrack && videoTrack.readyState === 'live') {
            videoTrack.stop();
            videoTrack.enabled = false;
        }
        // Show camera off overlay for local video
        showCameraOffOverlay('local', true);
    } else {
        // Hide camera off overlay for local video
        showCameraOffOverlay('local', false);
    }
    if (audioBtn.classList.contains('btn-danger')) {
        const audioTrack = stream.getAudioTracks()[0];
        if (audioTrack) {
            audioTrack.enabled = false;
        }
    }
}

// Handle leave button click
function handleLeaveClick() {
    const recipient = connectedUser || pendingUser || socket.recipient;
    if (userSignedIn && recipient) {
        sendMsg({ type: 'leave', name: recipient });
    }
    handleLeave();
}

// Handle leaving the call
function handleExitSidebarClick() {
    if (userSidebar.classList.contains('active')) {
        userSidebar.classList.remove('active');
    }
}

// Toggle video full screen mode
function toggleFullScreen(e) {
    if (e.target.srcObject) toggleElementFullScreen(e.target);
}

function toggleElementFullScreen(element) {
    document.fullscreenElement ? document.exitFullscreen() : element.requestFullscreen?.();
}

// Zoom a video inside its own box, around the center so that a mirrored camera stays mirrored
function createVideoZoom(video) {
    const MAX_SCALE = 6;

    let scale = 1;
    let position = { x: 0, y: 0 }; // Top left corner of the zoomed video

    // Keep the picture (without its black bars) covering the view, or centered when smaller
    function clampOffset(offset, viewSize, pictureSize) {
        const bar = ((viewSize - pictureSize) / 2) * scale;
        const size = pictureSize * scale;
        const start = size <= viewSize ? (viewSize - size) / 2 : Math.min(0, Math.max(viewSize - size, offset + bar));
        return start - bar;
    }

    // Zoom so that the point of the picture under `from` ends up under `to`
    function zoom(newScale, from, to = from, animate = false) {
        const { offsetWidth: width, offsetHeight: height, videoWidth, videoHeight } = video;
        const isCover = getComputedStyle(video).objectFit === 'cover';
        const fit = Math[isCover ? 'max' : 'min'](width / videoWidth, height / videoHeight);
        if (!Number.isFinite(fit)) return;

        const previousScale = scale;
        scale = Math.min(MAX_SCALE, Math.max(1, newScale));
        const ratio = scale / previousScale;
        position = {
            x: clampOffset(to.x - (from.x - position.x) * ratio, width, Math.min(width, videoWidth * fit)),
            y: clampOffset(to.y - (from.y - position.y) * ratio, height, Math.min(height, videoHeight * fit)),
        };
        const x = position.x + ((scale - 1) * width) / 2;
        const y = position.y + ((scale - 1) * height) / 2;
        video.style.transition = animate ? 'translate 0.2s, scale 0.2s' : '';
        video.style.translate = scale > 1 ? `${x}px ${y}px` : '';
        video.style.scale = scale > 1 ? scale : '';
        video.classList.toggle('zoomed', scale > 1);
    }

    function reset() {
        scale = 1;
        position = { x: 0, y: 0 };
        video.style.transition = '';
        video.style.translate = '';
        video.style.scale = '';
        video.classList.remove('zoomed');
    }

    // Position of the pointer in the video box, as if it was not zoomed
    function getPoint(e) {
        if (document.fullscreenElement === video) return { x: e.clientX, y: e.clientY };
        const container = video.offsetParent;
        const { left, top } = container.getBoundingClientRect();
        return {
            x: e.clientX - left - container.clientLeft - video.offsetLeft,
            y: e.clientY - top - container.clientTop - video.offsetTop,
        };
    }

    // Rotation, full screen, and start or end of the screen share
    new ResizeObserver(reset).observe(video);
    // Another stream, or the end of the call
    video.addEventListener('emptied', reset);

    return { zoom, getPoint, getScale: () => scale };
}

// Zoom a video at the mouse position with the wheel, and drag it to move around when zoomed
function enableMouseZoom(video) {
    const WHEEL_FACTOR = 1.1;
    const DRAG_MOVE_PX = 4;
    const videoZoom = createVideoZoom(video);
    let dragPoint = null; // Last position while the button is down
    let isDragged = false;

    video.addEventListener(
        'wheel',
        (e) => {
            // Horizontal scrolling is not a zoom
            if (Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
            e.preventDefault();
            const scale = videoZoom.getScale();
            videoZoom.zoom(e.deltaY < 0 ? scale * WHEEL_FACTOR : scale / WHEEL_FACTOR, videoZoom.getPoint(e));
        },
        { passive: false }
    );

    video.addEventListener('pointerdown', (e) => {
        isDragged = false;
        if (e.pointerType !== 'mouse' || e.button !== 0 || videoZoom.getScale() === 1) return;
        dragPoint = videoZoom.getPoint(e);
        video.setPointerCapture(e.pointerId); // Keep dragging outside of the video
    });

    video.addEventListener('pointermove', (e) => {
        if (!dragPoint) return;
        const point = videoZoom.getPoint(e);
        if (!isDragged && Math.hypot(point.x - dragPoint.x, point.y - dragPoint.y) < DRAG_MOVE_PX) return;
        isDragged = true;
        videoZoom.zoom(videoZoom.getScale(), dragPoint, point);
        dragPoint = point;
    });

    video.addEventListener('lostpointercapture', () => (dragPoint = null));

    // The end of a drag is not a click: do not toggle the full screen
    video.addEventListener(
        'click',
        (e) => {
            if (isDragged) e.stopPropagation();
            isDragged = false;
        },
        { capture: true }
    );

    return videoZoom;
}

// Zoom a video inside its container on touch screens: pinch to zoom, drag to move around and
// double tap to zoom in or out. `onTap` is called on a mouse click, or a single tap when not zoomed.
function enableTouchZoom(container, { zoom, getPoint, getScale }, onTap) {
    const DOUBLE_TAP_SCALE = 3;
    const TAP_MS = 300;
    const TAP_MOVE_PX = 10;

    const pointers = new Map(); // Fingers on the screen
    let tapStart = null;
    let tapTimerId = null;
    let isTouch = false;

    // Center of the fingers, and the distance between them (0 with a single finger)
    function getGesture() {
        const [a, b = a] = pointers.values();
        return { center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, distance: Math.hypot(a.x - b.x, a.y - b.y) };
    }

    function handleTap(point) {
        if (tapTimerId) {
            clearTimeout(tapTimerId);
            tapTimerId = null;
            zoom(getScale() > 1 ? 1 : DOUBLE_TAP_SCALE, point, point, true);
            return;
        }
        // Wait for a possible second tap
        tapTimerId = setTimeout(() => {
            tapTimerId = null;
            if (getScale() === 1) onTap();
        }, TAP_MS);
    }

    container.addEventListener('pointerdown', (e) => {
        isTouch = e.pointerType !== 'mouse';
        if (!isTouch) return;
        const point = getPoint(e);
        pointers.set(e.pointerId, point);
        tapStart = pointers.size === 1 ? { ...point, time: e.timeStamp } : null;
    });

    container.addEventListener('pointermove', (e) => {
        if (!pointers.has(e.pointerId)) return;
        const point = getPoint(e);
        if (tapStart && Math.hypot(point.x - tapStart.x, point.y - tapStart.y) > TAP_MOVE_PX) tapStart = null;

        const before = getGesture();
        pointers.set(e.pointerId, point);
        const after = getGesture();
        const ratio = before.distance ? after.distance / before.distance : 1;
        zoom(getScale() * ratio, before.center, after.center);
    });

    ['pointerup', 'pointercancel'].forEach((type) => {
        container.addEventListener(type, (e) => {
            if (!pointers.delete(e.pointerId)) return;
            if (type === 'pointerup' && tapStart && e.timeStamp - tapStart.time < TAP_MS) handleTap(tapStart);
            tapStart = null;
        });
    });

    container.addEventListener('click', () => {
        if (!isTouch) onTap(); // Taps are handled above
    });
}

// Handle ping message from the server
function handlePing(data) {
    const { iceServers } = data;
    if (iceServers) {
        config.iceServers = iceServers;
    }
    if (data.pushEnabled !== undefined) {
        pushEnabled = data.pushEnabled;
    }
    if (data.ringTimeout !== undefined) {
        ringTimeout = data.ringTimeout;
    }
    sendMsg({
        type: 'pong',
        message: {
            client: 'Hello Server!',
            userInfo,
        },
    });
}

// Handle user not found from the server
function handleNotFound(data) {
    const { username } = data;
    hideCallingOverlay();
    pendingUser = null;
    handleError(t('errors.userNotFound', { username }));
    // Remove from user list if present
    allConnectedUsers = allConnectedUsers.filter((u) => u !== username);
    filterUserList(userSearchInput.value || '');
    updateParticipantCount();
}

// Handle push notification sent confirmation
function handlePushSent(data) {
    const { username } = data;
    hideCallingOverlay();
    pendingUser = null;
    toast(
        t('push.notificationSent', { username }) ||
            `Notification sent to ${username}. Waiting for them to come online...`,
        'info',
        'top',
        6000
    );
    sound('notify');
}

// Handle call declined by remote user
function handleOfferDecline(data) {
    const { from } = data;
    hideCallingOverlay();
    pendingUser = null;
    toast(t('room.callDeclined', { username: from }), 'warning', 'top', 4000);
    sound('notify');
}

// Handle remote user busy in another call, or not wanting to be disturbed
function handleOfferBusy(data) {
    const { from, reason } = data;
    hideCallingOverlay();
    pendingUser = null;
    toast(t(reason === 'dnd' ? 'room.callDnd' : 'room.callBusy', { username: from }), 'warning', 'top', 4000);
    sound('notify');
}

// Handle sign-in response from the server
async function handleSignIn(data) {
    const { success, message, reason, limit, iceServers, room } = data;
    if (!success) {
        if (reason === 'roomFull') {
            const roomFull = resolveAppConfig(room || roomName).roomFull;
            const roomFullMessage = roomFull.message
                ? roomFull.message.replace(/__limit__/g, limit)
                : t('signIn.roomFullMessage', { limit });
            await Swal.fire({
                heightAuto: false,
                scrollbarPadding: false,
                icon: 'info',
                title: roomFull.title || t('signIn.roomFullTitle'),
                text: roomFullMessage,
                confirmButtonText: roomFull.action || t('signIn.roomFullAction'),
                allowOutsideClick: false,
                showClass: { popup: 'animate__animated animate__fadeInDown' },
                hideClass: { popup: 'animate__animated animate__fadeOutUp' },
            });
            window.location.assign(roomFull.url || '/');
            return;
        }
        if (reason === 'usernameInUse' && !userSignedIn) {
            // Stay on the form, without calling anyone until the user signs in again
            clearInterval(autoCallTimer);
            if (callNowTarget) {
                // The name is generated and hidden, so pick another one instead of asking for it
                usernameIn.value = getGuestName();
                handleDirectCallClick();
                return;
            }
            showUsernameError(true);
            usernameIn.focus();
            usernameIn.select();
            return;
        }
        handleError(message);
        if (!message.startsWith('Invalid username')) {
            setTimeout(handleLeaveClick, 3000);
        }
    } else {
        sessionToken = data.sessionToken;

        // Signed in again after a reconnection: media, UI and any active call are still in place
        if (userSignedIn) {
            if (iceServers) config.iceServers = iceServers;
            sendMediaStatusToServer();
            if (pushSubscription) {
                socket.emit('message', { type: 'pushSubscription', subscription: pushSubscription.toJSON() });
            }
            return;
        }

        userSignedIn = true;

        // Keep the local room in sync with the server-resolved room name
        if (room !== undefined) {
            roomName = room;
        }

        // Apply per-room branding for the room actually joined (covers joining
        // via the sign-in form, where the room is not in the URL at load).
        applyBranding(roomName);

        // iceServers (with any TURN credentials) are delivered post sign-in
        if (iceServers) {
            config.iceServers = iceServers;
        }

        if (userInfo.device.isDesktop) userSidebar.classList.toggle('active');
        if (userInfo.device.isMobile) userSidebar.style.width = '100%';

        elemDisplay(githubDiv, false);
        elemDisplay(signInPage, false);
        elemDisplay(roomPage, true);

        // Show the room the user joined
        updateRoomNameDisplay();

        let myStream = null;
        let lastError = null;

        // Try to get media with progressive fallback, leaving out what the URL turned off
        const mediaAttempts = [
            { video: true, audio: true },
            { video: true, audio: false },
            { video: false, audio: true },
        ].filter(
            ({ video, audio }) =>
                !(video && joinMediaParams.video === false) && !(audio && joinMediaParams.audio === false)
        );
        for (const constraints of mediaAttempts) {
            try {
                myStream = await navigator.mediaDevices.getUserMedia(constraints);
                console.log('Successfully obtained media stream', constraints);
                break;
            } catch (error) {
                lastError = error;
                console.warn('Failed to obtain media stream', constraints, error.name);
            }
        }

        // Join even without camera/microphone (denied, missing or in use) using an empty stream
        if (!myStream) {
            myStream = new MediaStream();
            if (lastError) handleMediaStreamError(lastError);
        }

        stream = myStream;
        localVideo.srcObject = stream;
        localVideo.playsInline = true;
        localVideo.autoplay = true;
        localVideo.muted = true;
        localVideo.volume = 0;
        localVideo.controls = false;
        localVideo.classList.add('camera-feed'); // Set default styling for camera
        localUsername.innerText = userName;
        updateUsernameDisplay();
        initializeConnection();
        await handleEnumerateDevices();
        // Initialize device settings after getting media
        await initializeDeviceSettings();
        handleVideoMirror(localVideo, myStream);

        // Apply initial media toggles from sign-in card
        if (!joinVideoToggle.checked) {
            const vt = stream.getVideoTracks()[0];
            if (vt) {
                vt.stop();
                vt.enabled = false;
            }
            videoBtn.classList.add('btn-danger');
            showCameraOffOverlay('local', true);
        }
        if (!joinAudioToggle.checked) {
            const at = stream.getAudioTracks()[0];
            if (at) at.enabled = false;
            audioBtn.classList.add('btn-danger');
        }

        // Update UI based on available devices
        updateUIForAvailableDevices();

        // Send initial media status to server
        sendMediaStatusToServer();

        // Show push notification toggle if server has push enabled
        if (pushEnabled) {
            initPushNotificationToggle();
        }

        suggestInvite();
    }
}

// Handle common media stream error
function handleMediaStreamError(error) {
    console.error('GetUserMedia error', error.message);

    let errorMessage = error;
    let shouldHandleGetUserMediaError = true;

    switch (error.name) {
        case 'NotFoundError':
        case 'DevicesNotFoundError':
            errorMessage = t('errors.getUserMediaNotFound');
            break;
        case 'NotReadableError':
        case 'TrackStartError':
            errorMessage = t('errors.getUserMediaInUse');
            break;
        case 'OverconstrainedError':
        case 'ConstraintNotSatisfiedError':
            errorMessage = t('errors.getUserMediaConstraints');
            break;
        case 'NotAllowedError':
        case 'PermissionDeniedError':
            errorMessage = t('errors.getUserMediaPermissionDenied');
            break;
        case 'AbortError':
            errorMessage = t('errors.getUserMediaAborted');
            break;
        case 'SecurityError':
            errorMessage = t('errors.getUserMediaSecurity');
            break;
        default:
            errorMessage = t('errors.getUserMediaDefault');
            shouldHandleGetUserMediaError = false;
            break;
    }

    if (shouldHandleGetUserMediaError) {
        errorMessage += t('errors.getUserMediaHelp');
    }

    Swal.fire({
        heightAuto: false,
        scrollbarPadding: false,
        position: 'top',
        icon: 'warning',
        html: errorMessage,
        showConfirmButton: false,
        timer: 8000,
        timerProgressBar: true,
        showClass: { popup: 'animate__animated animate__fadeInDown' },
        hideClass: { popup: 'animate__animated animate__fadeOutUp' },
    });

    sound('alert');
}

// Initialize WebRTC connection
function initializeConnection({ isAnswerer = false } = {}) {
    thisConnection = new RTCPeerConnection(config);

    // Handle incoming data channels (file transfer, etc.)
    thisConnection.ondatachannel = (event) => {
        const channel = event.channel;
        setupDataChannel(channel);
    };

    if (isAnswerer) {
        // Nothing can be reserved here: an incoming offer never reuses transceivers created by
        // addTransceiver(). The rest is enabled by enableAnswererSending().
        MEDIA_KINDS.map((kind) => getLiveTrack(stream, kind))
            .filter(Boolean)
            .forEach((track) => thisConnection.addTrack(track, stream));
    } else {
        // Reserve a transceiver for everything, in the order expected by getTransceiversByKind(), so
        // it can be enabled later with replaceTrack(), without renegotiation. Stopped tracks (for
        // example, a camera disabled before the call) are never negotiated.
        [stream, screenStream].forEach((source) => {
            MEDIA_KINDS.forEach((kind) => {
                thisConnection.addTransceiver(getLiveTrack(source, kind) || kind, {
                    direction: 'sendrecv',
                    streams: source ? [source] : [],
                });
            });
        });
    }

    // Track-based remote stream: peers joining without camera/mic send tracks without a stream (e.streams is empty)
    const remoteStream = new MediaStream();
    const remoteScreenStream = new MediaStream();

    thisConnection.ontrack = (e) => {
        const isScreen = getTransceiversByKind(e.track.kind).indexOf(e.transceiver) > 0;
        (isScreen ? remoteScreenStream : remoteStream).addTrack(e.track);

        // Browsers don't start a video element until its first video frame, which would silence
        // the peer while their camera is off: play the audio in its own element.
        if (e.track.kind === 'audio') {
            remoteAudio.srcObject = new MediaStream([
                ...remoteStream.getAudioTracks(),
                ...remoteScreenStream.getAudioTracks(),
            ]);
        }

        remoteVideo.srcObject = remoteStream;
        remoteVideo.muted = true;
        remoteVideo.playsInline = true;
        remoteVideo.autoplay = true;
        remoteVideo.controls = false;

        remoteVideo.classList.add('camera-feed');

        if (isScreen && e.track.kind === 'video') {
            remoteScreen.srcObject = remoteScreenStream;
        }

        startSessionTime();
        toggleShareCard(false);
        renderUserList(); // Update UI to show hang-up button

        console.log('Remote stream set to video element');

        // The peer may already be sharing the screen
        updateRemoteScreen();
    };

    thisConnection.onicecandidate = (event) => {
        if (event.candidate) {
            sendMsg({
                type: 'candidate',
                candidate: event.candidate,
            });
        }
    };

    // The peer may vanish without a 'leave' message (crash, app killed, network lost)
    const connection = thisConnection;
    let recoveryTimerId = null;
    connection.onconnectionstatechange = () => {
        const { connectionState } = connection;
        console.log('Connection state change:', connectionState);
        clearTimeout(recoveryTimerId);
        if (connectionState === 'failed') {
            handleConnectionLost(connection);
        } else if (connectionState === 'disconnected') {
            // Nothing to wait for when the peer is gone from the server too
            const delay = allConnectedUsers.includes(connectedUser) ? CONNECTION_RECOVERY_MS : 0;
            recoveryTimerId = setTimeout(() => handleConnectionLost(connection), delay);
        }
    };

    thisConnection.oniceconnectionstatechange = (event) => {
        console.log('ICE connection state change:', thisConnection.iceConnectionState);
    };
}

// End a call whose connection is lost, so this user can call and be called again
function handleConnectionLost(connection) {
    if (connection !== thisConnection) return; // The call has already ended
    sendMsg({ type: 'leave' });
    handleLeave(false);
    handleError(t('errors.connectionLost'));
}

// Transceivers created by the remote offer without a local track are recvonly: answer them as
// sendrecv so the camera, mic and screen can be enabled later with replaceTrack().
async function enableAnswererSending() {
    for (const kind of MEDIA_KINDS) {
        for (const [index, transceiver] of getTransceiversByKind(kind).entries()) {
            if (transceiver.direction !== 'recvonly') continue;
            transceiver.direction = 'sendrecv';

            // The device or the screen share may have been enabled before or while the offer was applied
            const liveTrack = getLiveTrack(index === 0 ? stream : screenStream, kind);
            if (liveTrack) await transceiver.sender.replaceTrack(liveTrack);
        }
    }
}

// Create and send an offer
async function offerCreate() {
    // Always initialize a fresh connection for new calls
    console.log('Creating new offer - initializing fresh connection');
    const recipient = pendingUser;
    initializeConnection();

    // Create data channel for file transfer on the offerer side
    const channel = thisConnection.createDataChannel('fileTransfer');
    setupDataChannel(channel);

    try {
        const offer = await thisConnection.createOffer();
        await thisConnection.setLocalDescription(offer);
        // The call may have been cancelled while the offer was being prepared
        if (pendingUser !== recipient) return;
        sendMsg({
            type: 'offer',
            name: recipient,
            offer,
        });
        console.log('Offer created and sent successfully');
    } catch (error) {
        handleError(t('errors.offerCreateFailed'), error);
    }
}

// Accept incoming offer
function offerAccept(data) {
    // I'm already in call decline the new one!
    if (remoteVideo.srcObject) {
        // Send busy response directly to avoid sendMsg overriding name with connectedUser
        socket.emit('message', {
            type: 'offerBusy',
            from: data.from, // Original caller (for server routing)
            name: userName, // This user (the busy one)
        });
        return;
    }

    // Show client-side notification if tab is backgrounded
    if (document.hidden && Notification.permission === 'granted') {
        try {
            const notification = new Notification('Call-me', {
                body: t('push.incomingCallBody', { caller: data.from }) || `${data.from} is calling you`,
                icon: '/favicon/favicon-32x32.png',
                tag: 'call-me-incoming',
                requireInteraction: true,
            });
            notification.onclick = () => {
                window.focus();
                notification.close();
            };
        } catch (e) {
            console.warn('Client notification failed:', e);
        }
    }

    incomingCallData = data;
    showIncomingCallOverlay(data.from);
}

// Show incoming call overlay
function showIncomingCallOverlay(callerName) {
    if (!incomingCallOverlay) return;
    if (incomingCallUsername) incomingCallUsername.textContent = callerName;

    // Reset timer bar animation with dynamic duration
    if (incomingCallTimer) {
        incomingCallTimer.style.setProperty('--ring-duration', ringTimeout + 's');
        incomingCallTimer.style.animation = 'none';
        incomingCallTimer.offsetHeight; // Force reflow
        incomingCallTimer.style.animation = '';
    }

    // Start looping ring sound with a 1s gap between plays
    if (ringingAudio) {
        ringingAudio.pause();
        ringingAudio = null;
    }
    let ringingDelayTimer = null;
    function playRing() {
        if (!ringingAudio) return;
        ringingAudio.currentTime = 0;
        ringingAudio.play().catch(() => {});
    }
    ringingAudio = new Audio('./assets/ring.wav');
    ringingAudio.volume = 0.5;
    ringingAudio.addEventListener('ended', () => {
        ringingDelayTimer = setTimeout(playRing, 3000);
    });
    // Store the delay timer on the audio object so hideIncomingCallOverlay can clear it
    ringingAudio._delayTimer = null;
    Object.defineProperty(ringingAudio, '_delayTimer', {
        get: () => ringingDelayTimer,
        set: (v) => {
            ringingDelayTimer = v;
        },
    });
    playRing();

    // Match the outgoing flow: give the incoming call the full stage
    userSidebar?.classList.remove('active');
    closePrivateChat();

    incomingCallOverlay.style.display = 'flex';

    // Auto-decline after ringTimeout seconds
    if (incomingCallTimerId) clearTimeout(incomingCallTimerId);
    incomingCallTimerId = setTimeout(() => {
        handleDeclineIncomingCall();
    }, ringTimeout * 1000);
}

// Hide incoming call overlay
function hideIncomingCallOverlay() {
    if (!incomingCallOverlay) return;
    incomingCallOverlay.style.display = 'none';
    if (incomingCallTimerId) {
        clearTimeout(incomingCallTimerId);
        incomingCallTimerId = null;
    }
    if (ringingAudio) {
        clearTimeout(ringingAudio._delayTimer);
        ringingAudio.pause();
        ringingAudio = null;
    }
    incomingCallData = null;
}

// Handle accept incoming call
function handleAcceptIncomingCall() {
    if (!incomingCallData) return;
    const data = incomingCallData;
    hideIncomingCallOverlay();

    // Apply caller's media status before accepting the call
    if (data.callerMediaStatus) {
        applyCallerMediaStatus(data.callerMediaStatus);
    }

    data.type = 'offerCreate';
    socket.recipient = data.from;
    sendMsg({ ...data });
}

// Handle decline incoming call
function handleDeclineIncomingCall() {
    if (!incomingCallData) return;
    const data = incomingCallData;
    hideIncomingCallOverlay();

    data.type = 'offerDecline';
    sendMsg({ ...data });
}

// Handle incoming offer
async function handleOffer(data) {
    const { offer, name } = data;
    console.log('Handling offer from:', name);
    connectedUser = name;
    pendingUser = null;
    updateUsernameDisplay();

    // The caller may have changed camera, mic or screen share while ringing
    applyCallerMediaStatus(data.callerMediaStatus);

    // Initialize fresh connection for incoming call
    if (data.iceServers) config.iceServers = data.iceServers;
    initializeConnection({ isAnswerer: true });

    await thisConnection.setRemoteDescription(new RTCSessionDescription(offer));
    try {
        await enableAnswererSending();
        const answer = await thisConnection.createAnswer();
        await thisConnection.setLocalDescription(answer);
        sendMsg({
            type: 'answer',
            answer,
        });
        console.log('Answer sent successfully to:', name);
    } catch (error) {
        handleError(t('errors.answerCreateFailed'), error);
    }
}

// Handle incoming answer
async function handleAnswer(data) {
    const { answer } = data;
    applyCallerMediaStatus(data.callerMediaStatus);
    try {
        await thisConnection.setRemoteDescription(new RTCSessionDescription(answer));
        hideCallingOverlay();
        // Set connectedUser from pendingUser after call is accepted
        if (pendingUser) {
            connectedUser = pendingUser;
            pendingUser = null;
            updateUsernameDisplay();
            renderUserList(); // Update UI to show hang-up button for caller
        }
    } catch (error) {
        hideCallingOverlay();
        handleError(t('errors.remoteDescriptionFailed'), error);
    }
}

// Handle incoming ICE candidate
async function handleCandidate(data) {
    const { candidate } = data;
    try {
        await thisConnection.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (error) {
        handleError(t('errors.addIceCandidateFailed'), error);
    }
}

// Handle connected users
function handleUsers(data) {
    // Show toast for new users
    const prevUsers = new Set(allConnectedUsers);
    const currentUsers = data.users.filter((u) => u !== userName);
    allConnectedUsers = currentUsers;
    userStatuses = new Map(Object.entries(data.statuses || {}));
    filterUserList(userSearchInput.value || '');
    updateParticipantCount();
    // Keep the open DM header status in sync with presence changes
    if (currentPrivateChatUser) {
        updatePrivateChatStatus(currentPrivateChatUser);
    }
    if (userSignedIn) {
        currentUsers.forEach((u) => {
            if (!prevUsers.has(u)) {
                toast(t('room.userJoined', { username: u }), 'success');
            }
        });
    }
}

// Handle the status chosen by the user
function handleMyStatusChange() {
    const status = myStatusSelect.value;
    myStatusDot.dataset.status = status;
    localStorage.callMeStatus = status;
    // While disconnected it is sent by the next sign-in
    if (userSignedIn && socket.connected) socket.emit('message', { type: 'userStatus', status });
}

function getStatusLabel(status) {
    switch (status) {
        case 'away':
            return t('room.statusAway');
        case 'dnd':
            return t('room.statusDnd');
        case 'in-call':
            return t('room.statusInCall');
        default:
            return t('room.statusAvailable');
    }
}

// Handle remote video status
function handleRemoteVideo(data) {
    showCameraOffOverlay('remote', !data.enabled);
}

// Handle remote audio status
function handleRemoteAudio(data) {
    remoteAudioDisabled.classList.toggle('show', !data.enabled);
}

// Update username displays on video containers
function updateUsernameDisplay() {
    if (localUsername) {
        localUsername.innerText = userName || 'You';
    }
    // Only show remoteUsername if call is established (not just pending)
    if (remoteUsername && connectedUser) {
        remoteUsername.innerText = connectedUser;
        remoteUsername.classList.remove('hide');
    } else if (remoteUsername) {
        remoteUsername.innerText = '';
        remoteUsername.classList.add('hide');
    }
}

// Show the current room name in the Users sidebar label
function updateRoomNameDisplay() {
    const name = roomName || 'Public';
    if (roomNameLabelValue) roomNameLabelValue.innerText = name;
    if (roomNameLabel) roomNameLabel.style.display = 'flex';
}

// Show/hide camera off overlay with username display
function showCameraOffOverlay(type, show) {
    const container = type === 'local' ? localVideoContainer : remoteCameraContainer;
    let overlay = container.querySelector(':scope > .camera-off-overlay');

    if (!overlay) {
        overlay = document.createElement('div');
        overlay.className = 'camera-off-overlay';
        container.appendChild(overlay);
    }

    if (show) {
        const username = type === 'local' ? userName : connectedUser || pendingUser;
        overlay.innerHTML = `
            <img src="./assets/camOff.png" alt="${t('room.videoOff')}" />
            <span class="username">${username || (type === 'local' ? t('room.localUsername') : t('room.remoteUsername'))}</span>
            <span class="status">${type === 'local' ? t('room.videoOff') : t('room.videoDisabled')}</span>
        `;
    }

    overlay.classList.toggle('show', show);

    // Hide/show username elements when video is off/on
    const usernameElement = type === 'local' ? localUsername : remoteUsername;
    if (usernameElement) {
        if (show) {
            // Video is off - hide username
            usernameElement.classList.add('hide');
        } else {
            // Video is on - show username only if conditions are met
            if (type === 'local') {
                // Always show local username when video is on
                usernameElement.classList.remove('hide');
            } else {
                // For remote username, only show if user is connected
                if (connectedUser) {
                    usernameElement.classList.remove('hide');
                }
                // If no connected user, keep it hidden (handled by updateUsernameDisplay)
            }
        }
    }
    if (type === 'local') syncSettingsVideoPreview();
}

// Play audio sound
async function sound(name) {
    const sound = './assets/' + name + '.wav';
    const audio = new Audio(sound);
    try {
        audio.volume = 0.5;
        await audio.play();
    } catch (err) {
        return false;
    }
}

// Helper function to stop all tracks and clear media stream
function stopMediaStream(videoElement) {
    if (videoElement.srcObject) {
        videoElement.srcObject.getTracks().forEach((track) => track.stop());
        videoElement.srcObject = null;
    }
    if (videoElement === remoteVideo) remoteAudio.srcObject = null;
}

// Helper function to disconnect and clean up the connection
function disconnectConnection() {
    if (thisConnection) {
        thisConnection.close();
        thisConnection = null;
    }

    if (dataChannel) {
        try {
            dataChannel.close();
        } catch (e) {
            console.warn('Error closing data channel', e);
        }
        dataChannel = null;
    }

    incomingFileMeta = null;
    incomingFileData = null;
    incomingFileBuffers = [];
    incomingFileReceivedBytes = 0;
    outgoingTransfer = null;
    incomingTransfer = null;
    renderFileTransferStatus();
}

// Handle leaving the room
function handleLeave(disconnect = true) {
    hideCallingOverlay();
    hideIncomingCallOverlay();
    if (disconnect) {
        // Stop screen sharing if active
        stopScreenSharing();

        // Stop local and remote video tracks
        stopMediaStream(localVideo);
        stopMediaStream(remoteVideo);
        stopMediaStream(remoteScreen);

        // Disconnect from server and reset state
        disconnectConnection();
        connectedUser = null;
        pendingUser = null;
        socket.recipient = null;
        lastAppliedMediaStatus = null; // Clear stored media status
        updateUsernameDisplay();

        // Redirect to homepage
        window.location.href = '/';
    } else {
        // Remote user left - clean up properly for new connections
        console.log('Remote user left - cleaning up connection');

        // Stop screen sharing if active
        stopScreenSharing();

        // Stop remote video tracks only
        stopMediaStream(remoteVideo);
        stopMediaStream(remoteScreen);

        // Reset remote video styling
        remoteVideo.classList.remove('camera-feed');
        updateRemoteScreen();

        // Clean up the peer connection so new connections work properly
        disconnectConnection();

        // Stop session time
        stopSessionTime();

        // Reset remote video & audio status indicators
        handleRemoteVideo({ enabled: true });
        handleRemoteAudio({ enabled: true });

        // Reset state
        connectedUser = null;
        pendingUser = null;
        socket.recipient = null;
        lastAppliedMediaStatus = null; // Clear stored media status
        updateUsernameDisplay();
        renderUserList();

        console.log('Remote user cleanup completed - ready for new connections');
    }
}

// Display toast messages using Toastify
function toast(message, icon = 'info', position = 'top', timer = 3000) {
    const iconMap = {
        success: 'fa-check-circle',
        warning: 'fa-exclamation-triangle',
        error: 'fa-times-circle',
        info: 'fa-info-circle',
    };

    const gravity = position === 'bottom' ? 'bottom' : 'top';
    const toastType = iconMap[icon] ? icon : 'info';

    const node = document.createElement('span');
    node.className = 'toast-content';
    node.setAttribute('role', toastType === 'error' ? 'alert' : 'status');

    const iconNode = document.createElement('i');
    iconNode.className = `toast-icon fas ${iconMap[toastType]}`;
    iconNode.setAttribute('aria-hidden', 'true');

    const messageNode = document.createElement('span');
    messageNode.className = 'toast-message';
    messageNode.textContent = String(message);

    node.append(iconNode, messageNode);

    Toastify({
        node,
        duration: timer,
        gravity,
        position: 'center',
        className: `toastify-custom toastify-${toastType}`,
        close: timer > 3000,
        stopOnFocus: true,
    }).showToast();
}

// Handle and display errors
function handleError(message, error = false, position = 'top', timer = 6000) {
    if (error) console.error(error);

    toast(message, 'warning', position, timer);

    sound('notify');
}

// Display Message to user
function popupMsg(message, position = 'top', timer = 4000) {
    Swal.fire({
        heightAuto: false,
        scrollbarPadding: false,
        position,
        html: message,
        timerProgressBar: true,
        timer,
        showClass: { popup: 'animate__animated animate__fadeInDown' },
        hideClass: { popup: 'animate__animated animate__fadeOutUp' },
    });
}

// Send current media status to server
function sendMediaStatusToServer() {
    if (!stream) return;

    const videoTrack = stream.getVideoTracks()[0];
    const audioTrack = stream.getAudioTracks()[0];

    const mediaStatus = {
        type: 'mediaStatus',
        video: videoTrack ? videoTrack.enabled : false,
        audio: audioTrack ? audioTrack.enabled : false,
        screenSharing: !!screenStream,
    };

    socket.emit('message', mediaStatus);
    console.log('Sent media status to server:', mediaStatus);
}

// Apply caller's media status to remote video/audio indicators
function applyCallerMediaStatus(callerMediaStatus) {
    if (!callerMediaStatus) return;

    console.log('Applying caller media status:', callerMediaStatus);

    // Also needed once the stream connects
    lastAppliedMediaStatus = callerMediaStatus;

    handleRemoteVideo({ enabled: callerMediaStatus.video });
    handleRemoteAudio({ enabled: callerMediaStatus.audio });
    updateRemoteScreen();
}

// Handle remote screen sharing status updates
function handleRemoteScreenShare(data) {
    const { from, screenSharing } = data;

    // Only apply if this message is from the connected user
    if (from === connectedUser) {
        console.log('Remote screen sharing status changed:', screenSharing);

        lastAppliedMediaStatus = { ...lastAppliedMediaStatus, screenSharing };
        updateRemoteScreen();
    }
}

// Initialize push notification toggle in settings
async function initPushNotificationToggle() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        console.log('Push notifications not supported in this browser');
        return;
    }

    // Show the toggle group
    elemDisplay(pushNotificationGroup, true, 'flex');

    // Check current state
    const registration = await navigator.serviceWorker.getRegistration('/sw.js');
    if (registration) {
        const existing = await registration.pushManager.getSubscription();
        pushNotificationToggle.checked = !!existing;
        if (existing) {
            pushSubscription = existing;
            // Re-send subscription to server (in case server restarted)
            sendMsg({ type: 'pushSubscription', subscription: existing.toJSON() });
        }
    }

    // Restore from localStorage
    if (localStorage.callMePushEnabled === 'true' && !pushNotificationToggle.checked) {
        pushNotificationToggle.checked = true;
        await registerPushNotifications();
    }

    // Show/hide test button based on current state
    updatePushTestBtn();

    // Handle toggle change
    pushNotificationToggle.addEventListener('change', handlePushToggle);

    // Handle test button click
    pushTestBtn.addEventListener('click', handlePushTest);
}

// Handle push notification toggle
async function handlePushToggle() {
    if (pushNotificationToggle.checked) {
        await registerPushNotifications();
        if (!pushSubscription) {
            // Permission denied or failed — revert toggle
            pushNotificationToggle.checked = false;
            localStorage.callMePushEnabled = 'false';
            toast(t('push.permissionDenied') || 'Notification permission denied', 'warning', 'top', 3000);
            updatePushTestBtn();
            return;
        }
        localStorage.callMePushEnabled = 'true';
        toast(t('push.enabled') || 'Push notifications enabled', 'success', 'top', 3000);
    } else {
        await unregisterPushNotifications();
        localStorage.callMePushEnabled = 'false';
        toast(t('push.disabled') || 'Push notifications disabled', 'info', 'top', 3000);
    }
    updatePushTestBtn();
}

// Show/hide test push button based on toggle state
function updatePushTestBtn() {
    elemDisplay(pushTestBtn, pushNotificationToggle.checked);
}

// Handle test push notification button
async function handlePushTest() {
    try {
        const registration = await navigator.serviceWorker.ready;
        await registration.showNotification('Call-me', {
            body: 'Push notifications are working!',
            icon: '/favicon/favicon-32x32.png',
            badge: '/favicon/favicon-16x16.png',
            data: { url: '/', type: 'testPush', caller: '' },
        });
    } catch (err) {
        console.warn('Direct notification failed, falling back to push:', err);
        sendMsg({ type: 'testPush' });
    }
    toast(t('push.testSent') || 'Test notification sent', 'info', 'top', 3000);
}

// Register service worker and subscribe to push notifications
async function registerPushNotifications() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        console.log('Push notifications not supported in this browser');
        return;
    }

    try {
        // Fetch VAPID public key from server
        const { data: vapidData } = await axios.get('/api/v1/vapidPublicKey');
        if (!vapidData.enabled || !vapidData.vapidPublicKey) {
            console.log('Push notifications not enabled on server');
            return;
        }

        // Register service worker and wait for it to become active
        await navigator.serviceWorker.register('/sw.js');
        const registration = await navigator.serviceWorker.ready;
        console.log('Service worker registered and active');

        // Request notification permission
        const permission = await Notification.requestPermission();
        if (permission !== 'granted') {
            console.log('Notification permission denied');
            pushSubscription = null;
            return;
        }

        // Check for existing subscription first
        pushSubscription = await registration.pushManager.getSubscription();

        if (!pushSubscription) {
            // Subscribe to push
            const applicationServerKey = urlBase64ToUint8Array(vapidData.vapidPublicKey);
            pushSubscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: applicationServerKey,
            });
            console.log('Push notification: new subscription created');
        } else {
            console.log('Push notification: using existing subscription');
        }

        // Send subscription to server via Socket.IO
        sendMsg({
            type: 'pushSubscription',
            subscription: pushSubscription.toJSON(),
        });

        console.log('Push notification subscription successful', pushSubscription.endpoint);
    } catch (err) {
        console.warn('Push notification registration failed:', err);
        pushSubscription = null;
    }
}

// Unsubscribe from push notifications
async function unregisterPushNotifications() {
    try {
        if (pushSubscription) {
            const endpoint = pushSubscription.endpoint;
            await pushSubscription.unsubscribe();
            console.log('Push subscription removed from browser');

            // Tell server to remove the subscription
            sendMsg({
                type: 'pushUnsubscribe',
                endpoint: endpoint,
            });
        }
        pushSubscription = null;
    } catch (err) {
        console.warn('Push unsubscribe failed:', err);
    }
}

// Convert URL-safe base64 string to Uint8Array (for VAPID key)
function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; i++) {
        outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
}

// Send messages to the server
function sendMsg(message) {
    // Use connectedUser if call is established, otherwise use pendingUser for signaling
    if (connectedUser) {
        message.name = connectedUser;
    } else if (pendingUser) {
        message.name = pendingUser;
    }
    socket.emit('message', message);
}

// Set up a data channel for file transfer
function setupDataChannel(channel) {
    dataChannel = channel;

    dataChannel.onopen = () => {
        console.log('Data channel open for file transfer');
    };

    dataChannel.onclose = () => {
        console.log('Data channel closed');
    };

    dataChannel.onerror = (event) => {
        // Some browsers emit an error event during/after close (e.g. "User-Initiated Abort, reason=Close called").
        // That's expected during hang-up/teardown and shouldn't be shown to the user.
        const rtcError = event?.error;
        const message = (rtcError && (rtcError.message || rtcError.reason)) || '';
        const isClosingOrClosed = dataChannel?.readyState && dataChannel.readyState !== 'open';
        const isBenignCloseError =
            rtcError?.name === 'OperationError' && /close called|user-initiated abort|abort/i.test(String(message));

        if (isClosingOrClosed || isBenignCloseError) {
            console.debug('Ignoring data channel close-related error:', event);
            return;
        }

        console.error('Data channel error:', event);
        toast(t('file.dataChannelError'), 'warning', 'top', 3000);
    };

    dataChannel.onmessage = async (event) => {
        // Meta information is sent as JSON string, file as binary
        if (typeof event.data === 'string') {
            try {
                const msg = JSON.parse(event.data);
                if (msg && msg.type === 'file-meta') {
                    incomingFileMeta = msg;
                    incomingFileData = null;
                    incomingFileBuffers = [];
                    incomingFileReceivedBytes = 0;
                    incomingTransfer = {
                        id: msg.id,
                        name: msg.name,
                        size: msg.size,
                        receivedBytes: 0,
                        cancelled: false,
                    };
                    console.log('Received file meta:', msg);
                    renderFileTransferStatus();
                    return;
                }

                if (msg && msg.type === 'file-cancel') {
                    console.log('Received file cancel:', msg);
                    if (incomingTransfer && (!msg.id || msg.id === incomingTransfer.id)) {
                        incomingTransfer.cancelled = true;
                        incomingTransfer = null;
                        incomingFileMeta = null;
                        incomingFileData = null;
                        incomingFileBuffers = [];
                        incomingFileReceivedBytes = 0;
                        toast(t('file.cancelledByRemote'), 'info', 'top', 3000);
                        renderFileTransferStatus();
                    }
                    if (outgoingTransfer && (!msg.id || msg.id === outgoingTransfer.id)) {
                        outgoingTransfer.cancelled = true;
                        outgoingTransfer = null;
                        toast(t('file.cancelledByRemote'), 'info', 'top', 3000);
                        renderFileTransferStatus();
                    }
                    return;
                }
            } catch (e) {
                console.warn('Non-JSON data received on data channel:', event.data);
            }
        } else {
            if (!incomingFileMeta) {
                console.warn('Received binary data without file meta');
                return;
            }

            let arrayBuffer;
            if (event.data instanceof ArrayBuffer) {
                arrayBuffer = event.data;
            } else if (event.data instanceof Blob) {
                arrayBuffer = await event.data.arrayBuffer();
            } else {
                console.warn('Unknown binary data type on data channel');
                return;
            }
            // Accumulate chunks until full file is received
            incomingFileBuffers.push(arrayBuffer);
            incomingFileReceivedBytes += arrayBuffer.byteLength;

            if (incomingTransfer) {
                incomingTransfer.receivedBytes = incomingFileReceivedBytes;
                renderFileTransferStatus();
            }

            if (incomingFileReceivedBytes >= incomingFileMeta.size) {
                const blob = new Blob(incomingFileBuffers, {
                    type: incomingFileMeta.mime || 'application/octet-stream',
                });
                const url = URL.createObjectURL(blob);

                addFileMessageToChat({
                    id: incomingFileMeta.id,
                    from: connectedUser || 'Remote',
                    name: incomingFileMeta.name,
                    size: incomingFileMeta.size,
                    url,
                    isSelf: false,
                });

                incomingFileMeta = null;
                incomingFileData = null;
                incomingFileBuffers = [];
                incomingFileReceivedBytes = 0;
                incomingTransfer = null;
                renderFileTransferStatus();
            }
        }
    };
}

// Send a file over the data channel to the connected peer
async function sendFileOverDataChannel(file) {
    if (!dataChannel || dataChannel.readyState !== 'open') {
        throw new Error('Data channel is not open');
    }

    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
    if (file.size > MAX_FILE_SIZE) {
        handleError(t('file.tooLarge', { maxSizeMb: 10 }));
        return;
    }

    const transferId = createMessageId();

    const meta = {
        type: 'file-meta',
        id: transferId,
        name: file.name,
        size: file.size,
        mime: file.type || 'application/octet-stream',
    };

    try {
        outgoingTransfer = {
            id: transferId,
            name: file.name,
            size: file.size,
            sentBytes: 0,
            cancelled: false,
        };
        renderFileTransferStatus();

        dataChannel.send(JSON.stringify(meta));
        const arrayBuffer = await file.arrayBuffer();

        // Send the file in small chunks to avoid data channel send errors
        const CHUNK_SIZE = 16 * 1024; // 16 KB
        for (let offset = 0; offset < arrayBuffer.byteLength; offset += CHUNK_SIZE) {
            if (!dataChannel || dataChannel.readyState !== 'open') {
                throw new Error('Data channel closed during file transfer');
            }

            if (!outgoingTransfer || outgoingTransfer.cancelled) {
                outgoingTransfer = null;
                renderFileTransferStatus();
                return;
            }

            const chunk = arrayBuffer.slice(offset, offset + CHUNK_SIZE);
            dataChannel.send(chunk);
            if (outgoingTransfer) {
                outgoingTransfer.sentBytes = offset + chunk.byteLength;
                renderFileTransferStatus();
            }

            await waitForDataChannelDrain();
        }

        const blobUrl = URL.createObjectURL(new Blob([arrayBuffer], { type: meta.mime }));

        addFileMessageToChat({
            id: transferId,
            from: userName || t('chat.me'),
            name: file.name,
            size: file.size,
            url: blobUrl,
            isSelf: true,
        });

        toast(t('file.sent', { filename: file.name }), 'success', 'top', 3000);
        outgoingTransfer = null;
        renderFileTransferStatus();
    } catch (error) {
        console.error('Error sending file over data channel:', error);
        handleError(t('file.sendError'), error.message || error);
        outgoingTransfer = null;
        renderFileTransferStatus();
    }
}

// Wait for data channel buffer to drain below a threshold
async function waitForDataChannelDrain() {
    if (!dataChannel || dataChannel.readyState !== 'open') return;

    const MAX_BUFFERED_AMOUNT = 64 * 1024; // 64 KB
    if (dataChannel.bufferedAmount < MAX_BUFFERED_AMOUNT) return;

    await new Promise((resolve) => {
        const check = () => {
            if (!dataChannel || dataChannel.readyState !== 'open' || dataChannel.bufferedAmount < MAX_BUFFERED_AMOUNT) {
                resolve();
            } else {
                setTimeout(check, 50);
            }
        };
        check();
    });
}

// Select user by value in the user list
function renderUserList() {
    // Dispose existing Bootstrap tooltips before clearing the list
    userList.querySelectorAll('[data-toggle="tooltip"]').forEach((el) => {
        const tip = bootstrap.Tooltip.getInstance(el);
        if (tip) tip.dispose();
    });
    userList.innerHTML = '';

    // Show empty state if no users (only after sign-in)
    if (filteredUsers.length === 0 && userSignedIn) {
        const emptyLi = document.createElement('li');
        emptyLi.className = 'user-list-empty';
        emptyLi.innerHTML = `
            <div>
                <i class="fas fa-users"></i>
                <p>${t('room.noUsersOnline')}</p>
                <p>${t('room.shareToInvite')}</p>
            </div>
        `;
        userList.appendChild(emptyLi);
        return;
    }

    filteredUsers.forEach((user) => {
        const li = document.createElement('li');
        li.tabIndex = 0;
        if (user === selectedUser) li.classList.add('selected');

        // Check if this user is currently in an active call (has answered)
        const isInActiveCall =
            connectedUser === user && remoteVideo.srcObject && remoteVideo.srcObject.getTracks().length > 0;

        // Create call/hangup button based on active call state
        const actionBtnEl = document.createElement('button');
        actionBtnEl.style.cursor = 'pointer';

        if (isInActiveCall) {
            // Show hang-up button only if in active call (user has answered)
            actionBtnEl.className = 'btn btn-custom btn-danger btn-m hangup-user-btn';
            actionBtnEl.innerHTML = '<i class="fas fa-phone-slash"></i>';
            actionBtnEl.title = t('room.hangup');
            actionBtnEl.addEventListener('click', (e) => {
                e.stopPropagation();
                if (!userSignedIn) return;
                console.log(`Hanging up call with ${user}`);
                // Send leave message to notify the other user
                sendMsg({ type: 'leave', name: connectedUser });
                handleLeave(false); // End call but stay in room
                renderUserList(); // Refresh the list to show call button again
            });
        } else {
            // Show call button if not in active call
            actionBtnEl.className = 'btn btn-custom btn-warning btn-m call-user-btn';
            actionBtnEl.innerHTML = '<i class="fas fa-phone"></i>';
            actionBtnEl.title = t('room.call');
            actionBtnEl.addEventListener('click', (e) => {
                e.stopPropagation();
                if (!userSignedIn) return;
                handleUserClickToCall(user);
            });
        }

        // Username, with the status below unless available
        const status = userStatuses.get(user) || 'available';
        const nameDiv = document.createElement('div');
        nameDiv.className = 'user-name';
        const nameSpan = document.createElement('span');
        nameSpan.textContent = user;
        nameDiv.appendChild(nameSpan);
        if (status !== 'available') {
            const statusSpan = document.createElement('span');
            statusSpan.className = 'user-status';
            statusSpan.textContent = getStatusLabel(status);
            nameDiv.appendChild(statusSpan);
        }

        // Private message button
        const messageBtn = document.createElement('button');
        messageBtn.className = 'btn btn-custom btn-info btn-m private-chat-btn';
        messageBtn.innerHTML = '<i class="fas fa-comment-dots"></i>';
        messageBtn.style.cursor = 'pointer';
        messageBtn.style.position = 'relative';
        messageBtn.title = t('chat.privateMessage', { username: user });
        // Unread badge for this user
        const unreadForUser = privateUnread.get(user) || 0;
        if (unreadForUser > 0) {
            const badge = document.createElement('span');
            badge.className = 'chat-notification dm-badge';
            badge.textContent = unreadForUser > 99 ? '99+' : unreadForUser.toString();
            messageBtn.appendChild(badge);
        }
        messageBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (!userSignedIn) return;
            openPrivateChat(user);
        });

        // Send file button
        const sendFileBtn = document.createElement('button');
        sendFileBtn.className = 'btn btn-custom btn-success btn-m';
        sendFileBtn.innerHTML = '<i class="fas fa-paperclip"></i>';
        sendFileBtn.style.cursor = 'pointer';
        sendFileBtn.title = t('file.shareFile');
        sendFileBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (!userSignedIn) return;

            if (!connectedUser || connectedUser !== user || !remoteVideo.srcObject) {
                toast(t('file.onlyUserInCall'), 'warning', 'top', 3000);
                return;
            }

            if (!dataChannel || dataChannel.readyState !== 'open') {
                toast(t('file.dataChannelNotReadyTryAgain'), 'warning', 'top', 3000);
                return;
            }

            pendingFileRecipient = user;
            if (fileInput) {
                fileInput.click();
            }
        });

        // User avatar with initials
        const avatarColors = [
            'linear-gradient(135deg, #3b82f6, #1d4ed8)',
            'linear-gradient(135deg, #8b5cf6, #6d28d9)',
            'linear-gradient(135deg, #10b981, #047857)',
            'linear-gradient(135deg, #f59e0b, #d97706)',
            'linear-gradient(135deg, #ef4444, #b91c1c)',
            'linear-gradient(135deg, #06b6d4, #0e7490)',
            'linear-gradient(135deg, #ec4899, #be185d)',
        ];
        const avatarDiv = document.createElement('div');
        avatarDiv.className = 'user-avatar';
        const initials = user
            .split(/[\s_-]+/)
            .map((w) => w[0])
            .join('')
            .substring(0, 2);
        avatarDiv.textContent = initials;
        let hash = 0;
        for (let i = 0; i < user.length; i++) hash = user.charCodeAt(i) + ((hash << 5) - hash);
        avatarDiv.style.background = avatarColors[Math.abs(hash) % avatarColors.length];

        if (status === 'available') avatarDiv.title = getStatusLabel(status);
        const statusDot = document.createElement('i');
        statusDot.className = 'status-dot';
        statusDot.dataset.status = status;
        avatarDiv.appendChild(statusDot);

        li.appendChild(avatarDiv);
        li.appendChild(nameDiv);
        li.appendChild(messageBtn);
        li.appendChild(sendFileBtn);
        li.appendChild(actionBtnEl);

        li.addEventListener('click', () => {
            if (!userSignedIn) return;
            selectedUser = user;
            renderUserList();
        });
        li.addEventListener('keydown', (e) => {
            if (!userSignedIn) return;
            if (e.key === 'Enter') {
                const isInActiveCall =
                    connectedUser === user && remoteVideo.srcObject && remoteVideo.srcObject.getTracks().length > 0;
                if (isInActiveCall) {
                    // Send leave message to notify the other user
                    sendMsg({ type: 'leave', name: connectedUser });
                    handleLeave(false);
                    renderUserList();
                } else {
                    handleUserClickToCall(user);
                }
            }
        });
        userList.appendChild(li);
    });

    // Initialize Bootstrap tooltips on dynamically created buttons (skip on mobile)
    if (userInfo && !userInfo.device.isMobile) {
        const tooltipEls = userList.querySelectorAll('[title]');
        tooltipEls.forEach((el) => {
            el.setAttribute('data-toggle', 'tooltip');
            el.setAttribute('data-placement', 'top');
            const tip = new bootstrap.Tooltip(el);
            el.addEventListener('click', () => tip.hide());
        });
    }
}

// Filter user list based on search input
function filterUserList(query) {
    filteredUsers = allConnectedUsers.filter((u) => u.toLowerCase().includes(query.toLowerCase()));
    // If selected user is filtered out, deselect
    if (!filteredUsers.includes(selectedUser)) selectedUser = null;
    renderUserList();
}

// Handle user search input
userSearchInput?.addEventListener('input', (e) => {
    filterUserList(e.target.value);
});

// Tab switching function
function switchTab(tabName) {
    currentTab = tabName;

    // Update tab buttons
    if (usersTab && chatTab && settingsTab) {
        usersTab.classList.remove('active');
        chatTab.classList.remove('active');
        settingsTab.classList.remove('active');

        if (tabName === 'users') {
            usersTab.classList.add('active');
        } else if (tabName === 'chat') {
            chatTab.classList.add('active');
            // Clear unread messages when switching to chat
            unreadMessages = 0;
            updateChatNotification();
            // Show empty state if no messages
            if (chatMessages && chatMessages.children.length === 0) {
                showChatEmptyState();
            }
        } else if (tabName === 'settings') {
            settingsTab.classList.add('active');
            // Refresh devices when switching to settings
            refreshDevices(false);
        }
    }

    // Update tab content
    if (usersContent && chatContent && settingsContent) {
        usersContent.classList.remove('active');
        chatContent.classList.remove('active');
        settingsContent.classList.remove('active');

        if (tabName === 'users') {
            usersContent.classList.add('active');
        } else if (tabName === 'chat') {
            chatContent.classList.add('active');
        } else if (tabName === 'settings') {
            settingsContent.classList.add('active');
        }
    }
    syncSettingsVideoPreview();
}

// Mirror my camera above the camera select when the settings tab covers the screen
function syncSettingsVideoPreview() {
    const stream = localVideo.srcObject;
    const videoTrack = stream?.getVideoTracks?.()[0];
    const fullScreen = !!userInfo?.device?.isMobile || settingsFullScreenQuery.matches;
    const show = !!videoTrack && fullScreen && currentTab === 'settings' && userSidebar.classList.contains('active');
    settingsVideoPreview.hidden = !show;
    if (!show) {
        if (settingsVideoPreviewVideo.srcObject) settingsVideoPreviewVideo.srcObject = null;
        return;
    }
    if (settingsVideoPreviewVideo.srcObject !== stream) {
        settingsVideoPreviewVideo.srcObject = stream;
        settingsVideoPreviewVideo.play().catch(() => {});
    }
    settingsVideoPreviewVideo.classList.toggle('mirror', localVideo.classList.contains('mirror'));
    settingsVideoPreview.classList.toggle('is-off', videoTrack.readyState !== 'live' || !videoTrack.enabled);
}

// Sidebar open/close and my video stream/mirror changes all reach the preview
new MutationObserver(syncSettingsVideoPreview).observe(userSidebar, { attributes: true, attributeFilter: ['class'] });
new MutationObserver(syncSettingsVideoPreview).observe(localVideo, { attributes: true, attributeFilter: ['class'] });
localVideo.addEventListener('loadstart', syncSettingsVideoPreview);
settingsFullScreenQuery.addEventListener('change', syncSettingsVideoPreview);

// Update participant count badge
function updateParticipantCount() {
    if (participantCount) {
        const count = allConnectedUsers.length;
        if (count > 0) {
            participantCount.textContent = count > 99 ? '99+' : count.toString();
            participantCount.classList.remove('hidden');
        } else {
            participantCount.classList.add('hidden');
        }
    }
}

// Update chat notification badge
function updateChatNotification() {
    if (chatNotification) {
        if (unreadMessages > 0) {
            chatNotification.textContent = unreadMessages > 99 ? '99+' : unreadMessages.toString();
            chatNotification.classList.remove('hidden');
        } else {
            chatNotification.classList.add('hidden');
        }
    }
    if (messageCount) {
        if (unreadMessages > 0) {
            messageCount.textContent = unreadMessages > 99 ? '99+' : unreadMessages.toString();
            messageCount.classList.remove('hidden');
        } else {
            messageCount.classList.add('hidden');
        }
    }
}

// Chat form handler
if (chatForm && chatInput) {
    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = chatInput.value.trim();
        if (text.length > 0) {
            if (allConnectedUsers.length === 0) {
                toast(t('chat.cannotSendNoUsers'), 'warning', 'top', 2000);
                chatInput.value = '';
                return;
            }
            const id = createMessageId();
            socket.emit('message', { type: 'chat', id, text });
            addChatMessage({ id, from: userName || t('chat.me'), text, timestamp: Date.now() }, true);
            chatInput.value = '';
        }
    });
}

function addChatMessage(msg, isSelf = false) {
    // Remove empty state if present
    const emptyState = chatMessages.querySelector('.chat-empty-state');
    if (emptyState) emptyState.remove();

    const div = document.createElement('div');
    div.className = 'chat-message';
    if (isSelf) {
        div.classList.add('own-message');
    }

    const userSpan = document.createElement('span');
    userSpan.className = 'chat-user';
    userSpan.textContent = isSelf ? t('chat.me') : msg.from;

    const textSpan = document.createElement('span');
    textSpan.className = 'chat-text';
    textSpan.textContent = ': ' + msg.text;

    const timeSpan = document.createElement('span');
    timeSpan.className = 'chat-time';
    timeSpan.textContent = formatChatTime(msg.timestamp);

    div.appendChild(userSpan);
    div.appendChild(textSpan);
    div.appendChild(timeSpan);
    makeChatMessageDeletable(div, msg.id, msg.from);
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // Handle unread message counter
    if (!isSelf && (currentTab !== 'chat' || !userSidebar.classList.contains('active'))) {
        unreadMessages++;
        updateChatNotification();

        // Show toast notification for new messages only if sidebar is not opened
        if (!userSidebar.classList.contains('active')) {
            toast(t('chat.newMessageFrom', { username: msg.from }), 'info', 'top', 2000);
        }
    }
}

// Id shared by all copies of a message, so that its sender can delete it everywhere
function createMessageId() {
    return Date.now() + '-' + Math.random().toString(16).slice(2);
}

// Unread messages are always the most recent received ones
function isUnreadMessage(received, message, unread) {
    const index = received.indexOf(message);
    return index !== -1 && index >= received.length - unread;
}

function createDeleteMessageButton(onClick) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'chat-delete-btn';
    button.title = t('chat.deleteMessage');
    button.setAttribute('aria-label', button.title);
    button.setAttribute('aria-haspopup', 'dialog');
    button.innerHTML = '<i class="fas fa-trash"></i>';
    button.addEventListener('click', () => onClick(button));
    return button;
}

// Add the delete button to a public chat message or file
function makeChatMessageDeletable(element, id, from) {
    if (id) element.dataset.messageId = id;
    element.dataset.from = from;
    element.appendChild(createDeleteMessageButton((button) => confirmDeleteChatMessage(element, button)));
}

// Ask to delete a public message: own messages can be deleted for everyone
function confirmDeleteChatMessage(element, anchor) {
    const isSelf = element.classList.contains('own-message');
    toggleConfirmPopup({
        anchor,
        title: t('chat.deleteMessage'),
        text: t('chat.deleteConfirm'),
        confirmText: t('chat.delete'),
        peer: isSelf ? { label: t('chat.deleteForEveryone'), checked: true } : null,
        onConfirm: (alsoForEveryone) => {
            if (alsoForEveryone) {
                socket.emit('message', { type: 'chatDelete', id: element.dataset.messageId });
            }
            removeChatMessage(element);
        },
    });
}

function removeChatMessage(element) {
    const received = Array.from(chatMessages.querySelectorAll('.chat-message:not(.own-message)'));
    if (isUnreadMessage(received, element, unreadMessages)) {
        unreadMessages--;
        updateChatNotification();
    }

    const fileLink = element.querySelector('a[href^="blob:"]');
    if (fileLink) URL.revokeObjectURL(fileLink.href);

    element.remove();
    updateConfirmPopup();
    if (!thereAreChatMessages()) showChatEmptyState();
}

// A participant deleted a public message they sent
function handleChatDelete(data) {
    const { from, id } = data;
    const element = Array.from(chatMessages.querySelectorAll('.chat-message:not(.own-message)')).find(
        (el) => el.dataset.from === from && el.dataset.messageId === id
    );
    if (element) removeChatMessage(element);
}

// ---------------------------------------------------------------------------
// Confirmation popup shown next to the button that opened it
// ---------------------------------------------------------------------------

let confirmPopupOptions = null; // options of the open popup, or null

// Open the popup next to `anchor`, or close it if it is already open there.
// `peer` adds a checkbox to also apply the action for others; with `peer.user` it requires
// that user to be online, as their copy of the messages lives in their browser.
function toggleConfirmPopup(options) {
    const isSameAnchor = confirmPopupOptions?.anchor === options.anchor;
    closeConfirmPopup();
    if (isSameAnchor) return;

    confirmPopupOptions = options;
    confirmPopupTitle.textContent = options.title;
    confirmPopupText.textContent = options.text;
    confirmPopupConfirmBtn.textContent = options.confirmText;
    confirmPopupPeer.hidden = !options.peer;
    confirmPopupPeerInput.checked = Boolean(options.peer?.checked);

    options.anchor.setAttribute('aria-expanded', 'true');
    confirmPopup.classList.add('show');
    updateConfirmPopup();
    confirmPopupCancelBtn.focus({ preventScroll: true });
}

function closeConfirmPopup() {
    if (!confirmPopupOptions) return;
    confirmPopupOptions.anchor.setAttribute('aria-expanded', 'false');
    confirmPopupOptions = null;
    confirmPopup.classList.remove('show');
}

// Keep the open popup in sync with its button position and the peer presence
function updateConfirmPopup() {
    if (!confirmPopupOptions) return;
    const { anchor, peer } = confirmPopupOptions;

    if (!anchor.isConnected) {
        closeConfirmPopup();
        return;
    }

    if (peer) {
        const offline = Boolean(peer.user) && !allConnectedUsers.includes(peer.user);
        if (offline) confirmPopupPeerInput.checked = false;
        confirmPopupPeerInput.disabled = offline;
        confirmPopupPeer.classList.toggle('disabled', offline);
        confirmPopupPeerLabel.textContent = offline ? t('chat.userOffline', { username: peer.user }) : peer.label;
    }

    const gap = 8;
    const rect = anchor.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = confirmPopup;
    const fitsBelow = rect.bottom + gap + height + gap <= window.innerHeight;
    const top = fitsBelow ? rect.bottom + gap : rect.top - gap - height;
    const clamp = (value, max) => Math.max(gap, Math.min(value, max - gap));
    confirmPopup.style.top = `${clamp(top, window.innerHeight - height)}px`;
    confirmPopup.style.left = `${clamp(rect.right - width, window.innerWidth - width)}px`;
}

confirmPopupCancelBtn.addEventListener('click', () => {
    const anchor = confirmPopupOptions?.anchor;
    closeConfirmPopup();
    anchor?.focus({ preventScroll: true });
});
confirmPopupConfirmBtn.addEventListener('click', () => {
    if (!confirmPopupOptions) return;
    const { peer, onConfirm } = confirmPopupOptions;
    const alsoForPeer = Boolean(peer) && confirmPopupPeerInput.checked;
    closeConfirmPopup();
    onConfirm(alsoForPeer);
});
// Clicks in the popup must not count as clicks outside the sidebar, which would close it on mobile
confirmPopup.addEventListener('click', (e) => e.stopPropagation());
document.addEventListener('click', (e) => {
    if (confirmPopupOptions && !confirmPopupOptions.anchor.contains(e.target)) closeConfirmPopup();
});
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && confirmPopupOptions) confirmPopupCancelBtn.click();
});
window.addEventListener('resize', updateConfirmPopup);
document.addEventListener('scroll', updateConfirmPopup, true);

// ---------------------------------------------------------------------------
// Private chat (direct message) — 1-to-1, server relayed, no call required
// ---------------------------------------------------------------------------

const privateAvatarColors = [
    'linear-gradient(135deg, #3b82f6, #1d4ed8)',
    'linear-gradient(135deg, #8b5cf6, #6d28d9)',
    'linear-gradient(135deg, #10b981, #047857)',
    'linear-gradient(135deg, #f59e0b, #d97706)',
    'linear-gradient(135deg, #ef4444, #b91c1c)',
    'linear-gradient(135deg, #06b6d4, #0e7490)',
    'linear-gradient(135deg, #ec4899, #be185d)',
];

function setPrivateChatAvatar(user) {
    if (!privateChatAvatar) return;
    const initials = user
        .split(/[\s_-]+/)
        .map((w) => w[0])
        .join('')
        .substring(0, 2);
    privateChatAvatar.textContent = initials;
    let hash = 0;
    for (let i = 0; i < user.length; i++) hash = user.charCodeAt(i) + ((hash << 5) - hash);
    privateChatAvatar.style.background = privateAvatarColors[Math.abs(hash) % privateAvatarColors.length];
}

// Open the private chat panel for a specific user
function openPrivateChat(user) {
    closeConfirmPopup();
    currentPrivateChatUser = user;

    // Clear unread for this user
    privateUnread.set(user, 0);

    if (privateChatWith) privateChatWith.textContent = user;
    setPrivateChatAvatar(user);
    updatePrivateChatStatus(user);
    renderPrivateChat(user);

    if (privateChatPanel) privateChatPanel.classList.add('active');
    if (privateChatInput) {
        privateChatInput.disabled = false;
        setTimeout(() => privateChatInput.focus(), 100);
    }

    renderUserList(); // refresh badges
}

// Close the private chat panel
function closePrivateChat() {
    closeConfirmPopup();
    currentPrivateChatUser = null;
    if (privateChatPanel) privateChatPanel.classList.remove('active');
    if (privateEmojiPicker) privateEmojiPicker.classList.remove('show');
}

// Update the status label in the DM header
function updatePrivateChatStatus(user) {
    if (!privateChatStatus) return;
    const online = allConnectedUsers.includes(user);
    const status = userStatuses.get(user) || 'available';
    const onlineLabel = status === 'available' ? t('chat.online') : getStatusLabel(status);
    privateChatStatus.textContent = online ? onlineLabel : t('chat.offline');
    privateChatStatus.classList.toggle('offline', !online);
    updateConfirmPopup();
}

// Render the full message thread for a user
function renderPrivateChat(user) {
    if (!privateChatMessages) return;
    privateChatMessages.innerHTML = '';
    updateConfirmPopup();

    const messages = privateChats.get(user) || [];
    if (messages.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'chat-empty-state';
        empty.innerHTML = `<i class="fas fa-comment-dots"></i><p>${t('chat.privateEmpty', { username: user })}</p>`;
        privateChatMessages.appendChild(empty);
        return;
    }

    messages.forEach((m) => appendPrivateChatMessage(m));
    privateChatMessages.scrollTop = privateChatMessages.scrollHeight;
}

// Append a single message element to the open DM thread
function appendPrivateChatMessage(m) {
    if (!privateChatMessages) return;

    const emptyState = privateChatMessages.querySelector('.chat-empty-state');
    if (emptyState) emptyState.remove();

    const div = document.createElement('div');
    div.className = 'chat-message';
    if (m.isSelf) div.classList.add('own-message');

    const userSpan = document.createElement('span');
    userSpan.className = 'chat-user';
    userSpan.textContent = m.isSelf ? t('chat.me') : m.from;

    const textSpan = document.createElement('span');
    textSpan.className = 'chat-text';
    textSpan.textContent = ': ' + m.text;

    const timeSpan = document.createElement('span');
    timeSpan.className = 'chat-time';
    timeSpan.textContent = formatChatTime(m.timestamp);

    div.appendChild(userSpan);
    div.appendChild(textSpan);
    div.appendChild(timeSpan);
    const user = currentPrivateChatUser;
    div.appendChild(createDeleteMessageButton((button) => confirmDeletePrivateMessage(user, m, button)));
    privateMessageElements.set(m, div);
    privateChatMessages.appendChild(div);
    privateChatMessages.scrollTop = privateChatMessages.scrollHeight;
}

// Store a message in the per-user thread
function storePrivateMessage(user, message) {
    const thread = privateChats.get(user) || [];
    thread.push(message);
    privateChats.set(user, thread);
}

// Handle an incoming private chat message from another user
function handleIncomingPrivateChat(data) {
    const { id, from, text, timestamp } = data;
    if (!from || typeof text !== 'string') return;

    const message = { id, from, text, timestamp: timestamp || Date.now(), isSelf: false };
    storePrivateMessage(from, message);

    const isOpen = currentPrivateChatUser === from && privateChatPanel.classList.contains('active');
    if (isOpen) {
        appendPrivateChatMessage(message);
    } else {
        privateUnread.set(from, (privateUnread.get(from) || 0) + 1);
        renderUserList();
        toast(t('chat.newPrivateMessageFrom', { username: from }), 'info', 'top', 2500);
    }
}

// Handle a failed private chat (recipient offline)
function handlePrivateChatFailed(data) {
    const { to } = data;
    toast(t('chat.userOffline', { username: to }), 'warning', 'top', 3000);
    if (currentPrivateChatUser === to) {
        updatePrivateChatStatus(to);
    }
}

// Generate private chat export text for a user
function generatePrivateChatExportText(user) {
    const messages = privateChats.get(user) || [];
    if (messages.length === 0) {
        return null;
    }

    let chatText = '';
    const currentDate = new Date();
    const dateString = currentDate.toLocaleDateString();
    const timeString = currentDate.toLocaleTimeString();

    // Add header to the file
    chatText += `Call-me Private Chat Export\n`;
    chatText += `Exported on: ${dateString} at ${timeString}\n`;
    chatText += `Conversation between: ${userName || 'Unknown'} and ${user}\n`;
    chatText += `${'='.repeat(50)}\n\n`;

    // Extract messages
    messages.forEach((m) => {
        const time = formatChatTime(m.timestamp);
        const from = m.isSelf ? userName || t('chat.me') : m.from;
        chatText += `[${time}] ${from}: ${m.text}\n`;
    });

    return chatText;
}

// Handle save private chat button click
function handleSavePrivateChatClick() {
    const user = currentPrivateChatUser;
    if (!user) return;

    const chatText = generatePrivateChatExportText(user);
    if (!chatText) {
        toast(t('chat.noMessagesToSave'), 'info', 'top', 2000);
        return;
    }

    const currentDate = new Date();
    const safeUser = user.replace(/[^a-z0-9_-]/gi, '_');
    const fileName = `call-me-private-${safeUser}-${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}-${String(currentDate.getHours()).padStart(2, '0')}${String(currentDate.getMinutes()).padStart(2, '0')}.txt`;

    downloadTextAsFile(chatText, fileName);

    toast(t('chat.savedAs', { filename: fileName }), 'success', 'top', 3000);
}

// Handle clear private chat button click
function handleClearPrivateChatClick() {
    const user = currentPrivateChatUser;
    if (!user) return;

    const messages = privateChats.get(user) || [];
    if (messages.length === 0) {
        toast(t('chat.noMessagesToClear'), 'info', 'top', 2000);
        return;
    }

    toggleConfirmPopup({
        anchor: privateChatClearBtn,
        title: t('chat.clearTitle'),
        text: t('chat.clearConfirm'),
        confirmText: t('chat.clearConfirmYes'),
        peer: { label: t('chat.clearForPeer', { username: user }), checked: false, user },
        onConfirm: (alsoForPeer) => {
            if (alsoForPeer) {
                socket.emit('message', { type: 'privateChatClear', to: user });
            }

            privateChats.set(user, []);
            privateUnread.set(user, 0);
            renderPrivateChat(user);
            renderUserList();

            toast(t('chat.cleared'), 'success', 'top', 2000);
        },
    });
}

// Ask to delete a private message: own messages can be deleted on the peer side too
function confirmDeletePrivateMessage(user, message, anchor) {
    toggleConfirmPopup({
        anchor,
        title: t('chat.deleteMessage'),
        text: t('chat.deleteConfirm'),
        confirmText: t('chat.delete'),
        peer: message.isSelf ? { label: t('chat.deleteForPeer', { username: user }), checked: true, user } : null,
        onConfirm: (alsoForPeer) => {
            if (alsoForPeer) {
                socket.emit('message', { type: 'privateChatDelete', to: user, id: message.id });
            }
            removePrivateMessage(user, message);
        },
    });
}

// Remove a single message from a private thread
function removePrivateMessage(user, message) {
    const messages = privateChats.get(user) || [];
    const unread = privateUnread.get(user) || 0;
    const received = messages.filter((m) => !m.isSelf);
    if (isUnreadMessage(received, message, unread)) {
        privateUnread.set(user, unread - 1);
        renderUserList();
    }

    const remaining = messages.filter((m) => m !== message);
    privateChats.set(user, remaining);
    if (currentPrivateChatUser !== user) return;

    if (remaining.length === 0) {
        renderPrivateChat(user);
    } else {
        privateMessageElements.get(message)?.remove();
        updateConfirmPopup();
    }
}

// The peer deleted a message they sent
function handlePrivateChatDelete(data) {
    const { from, id } = data;
    const message = (privateChats.get(from) || []).find((m) => !m.isSelf && m.id && m.id === id);
    if (message) removePrivateMessage(from, message);
}

// The peer deleted the messages they sent: remove them here, keeping our own
function handlePrivateChatClear(data) {
    const { from } = data;
    const messages = privateChats.get(from) || [];
    const remaining = messages.filter((m) => m.isSelf);
    if (remaining.length === messages.length) return;

    privateChats.set(from, remaining);
    privateUnread.set(from, 0);
    if (currentPrivateChatUser === from) renderPrivateChat(from);
    renderUserList();

    toast(t('chat.clearedByPeer', { username: from }), 'info', 'top', 3000);
}

// Private chat form handler
if (privateChatForm && privateChatInput) {
    privateChatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = privateChatInput.value.trim();
        if (text.length === 0 || !currentPrivateChatUser) return;

        const to = currentPrivateChatUser;

        if (!allConnectedUsers.includes(to)) {
            toast(t('chat.userOffline', { username: to }), 'warning', 'top', 3000);
            privateChatInput.value = '';
            return;
        }

        const id = createMessageId();
        socket.emit('message', { type: 'privateChat', id, to, text });

        const message = { id, from: userName || t('chat.me'), text, timestamp: Date.now(), isSelf: true };
        storePrivateMessage(to, message);
        appendPrivateChatMessage(message);
        privateChatInput.value = '';
    });
}

if (privateChatCloseBtn) privateChatCloseBtn.addEventListener('click', closePrivateChat);
privateChatClearBtn.addEventListener('click', handleClearPrivateChatClick);
if (privateChatSaveBtn) privateChatSaveBtn.addEventListener('click', handleSavePrivateChatClick);

// Private chat emoji picker
function handlePrivateEmojiClick() {
    if (!privateEmojiPicker) return;
    if (!privateEmojiPicker.classList.contains('show')) {
        initPrivateEmojiPicker();
        privateEmojiPicker.classList.add('show');
    } else {
        privateEmojiPicker.classList.remove('show');
    }
}

function initPrivateEmojiPicker() {
    privateEmojiPicker.innerHTML = '';

    const picker = new EmojiMart.Picker({
        theme: 'dark',
        perLine: 8,
        onEmojiSelect: (data) => {
            const cursorPosition = privateChatInput.selectionStart;
            const currentValue = privateChatInput.value;
            privateChatInput.value =
                currentValue.slice(0, cursorPosition) + data.native + currentValue.slice(cursorPosition);
            const newCursorPosition = cursorPosition + data.native.length;
            privateChatInput.setSelectionRange(newCursorPosition, newCursorPosition);
            privateChatInput.focus();
            privateEmojiPicker.classList.remove('show');
        },
    });

    privateEmojiPicker.appendChild(picker);
}

// Add a file message entry into the chat with download link
function addFileMessageToChat({ id, from, name, size, url, isSelf }) {
    if (!chatMessages) return;

    const div = document.createElement('div');
    div.className = 'chat-message file-message';
    if (isSelf) {
        div.classList.add('own-message');
    }

    const userSpan = document.createElement('span');
    userSpan.className = 'chat-user';
    userSpan.textContent = isSelf ? t('chat.me') : from;

    const linkSpan = document.createElement('span');
    linkSpan.className = 'chat-text';

    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    const sizeKb = Math.max(1, Math.round(size / 1024));
    link.textContent = `${name} (${sizeKb} KB)`;
    linkSpan.appendChild(document.createTextNode(t('file.sentFileLabel')));
    linkSpan.appendChild(link);

    const timeSpan = document.createElement('span');
    timeSpan.className = 'chat-time';
    timeSpan.textContent = formatChatTime(Date.now());

    div.appendChild(userSpan);
    div.appendChild(linkSpan);
    div.appendChild(timeSpan);
    makeChatMessageDeletable(div, id, from);
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // Handle unread message counter for received files
    if (!isSelf && (currentTab !== 'chat' || !userSidebar.classList.contains('active'))) {
        unreadMessages++;
        updateChatNotification();

        if (!userSidebar.classList.contains('active')) {
            toast(t('file.newFileFrom', { username: from }), 'info', 'top', 2000);
        }
    }
}

// Render file transfer status UI (outgoing + incoming)
function renderFileTransferStatus() {
    if (!fileTransferStatusEl) return;

    fileTransferStatusEl.innerHTML = '';

    const anyTransfer = outgoingTransfer || incomingTransfer;
    if (!anyTransfer) {
        fileTransferStatusEl.style.display = 'none';
        return;
    }

    fileTransferStatusEl.style.display = 'block';

    if (outgoingTransfer) {
        const row = document.createElement('div');
        row.className = 'file-transfer-row outgoing';

        const info = document.createElement('div');
        info.className = 'file-transfer-info';

        const nameEl = document.createElement('div');
        nameEl.className = 'file-transfer-name';
        nameEl.textContent = t('file.sending', { filename: outgoingTransfer.name });

        const progressWrapper = document.createElement('div');
        progressWrapper.className = 'file-transfer-progress';
        const bar = document.createElement('div');
        bar.className = 'file-transfer-progress-bar';
        const percent = outgoingTransfer.size
            ? Math.min(100, Math.round((outgoingTransfer.sentBytes / outgoingTransfer.size) * 100))
            : 0;
        bar.style.width = percent + '%';
        progressWrapper.appendChild(bar);

        const meta = document.createElement('div');
        meta.className = 'file-transfer-meta';
        const sentKb = Math.round(outgoingTransfer.sentBytes / 1024);
        const totalKb = Math.round(outgoingTransfer.size / 1024);
        meta.textContent = `${sentKb}/${totalKb} KB (${percent}%)`;

        info.appendChild(nameEl);
        info.appendChild(progressWrapper);
        info.appendChild(meta);

        const actions = document.createElement('div');
        actions.className = 'file-transfer-actions';
        const cancelBtn = document.createElement('button');
        cancelBtn.className = 'btn btn-sm btn-danger';
        cancelBtn.textContent = t('settings.cancel');
        cancelBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            handleOutgoingFileCancel();
        });
        actions.appendChild(cancelBtn);

        row.appendChild(info);
        row.appendChild(actions);
        fileTransferStatusEl.appendChild(row);
    }

    if (incomingTransfer) {
        const row = document.createElement('div');
        row.className = 'file-transfer-row incoming';

        const info = document.createElement('div');
        info.className = 'file-transfer-info';

        const nameEl = document.createElement('div');
        nameEl.className = 'file-transfer-name';
        nameEl.textContent = t('file.receiving', { filename: incomingTransfer.name });

        const progressWrapper = document.createElement('div');
        progressWrapper.className = 'file-transfer-progress';
        const bar = document.createElement('div');
        bar.className = 'file-transfer-progress-bar';
        const percent = incomingTransfer.size
            ? Math.min(100, Math.round((incomingTransfer.receivedBytes / incomingTransfer.size) * 100))
            : 0;
        bar.style.width = percent + '%';
        progressWrapper.appendChild(bar);

        const meta = document.createElement('div');
        meta.className = 'file-transfer-meta';
        const receivedKb = Math.round(incomingTransfer.receivedBytes / 1024);
        const totalKb = Math.round(incomingTransfer.size / 1024);
        meta.textContent = `${receivedKb}/${totalKb} KB (${percent}%)`;

        info.appendChild(nameEl);
        info.appendChild(progressWrapper);
        info.appendChild(meta);

        const actions = document.createElement('div');
        actions.className = 'file-transfer-actions';
        const cancelBtn = document.createElement('button');
        cancelBtn.className = 'btn btn-sm btn-danger';
        cancelBtn.textContent = t('settings.cancel');
        cancelBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            handleIncomingFileCancel();
        });
        actions.appendChild(cancelBtn);

        row.appendChild(info);
        row.appendChild(actions);
        fileTransferStatusEl.appendChild(row);
    }
}

// Cancel outgoing file transfer (sender side)
function handleOutgoingFileCancel() {
    if (!outgoingTransfer) return;

    const id = outgoingTransfer.id;

    // Try to notify remote, but cancel locally even if this fails
    if (dataChannel && dataChannel.readyState === 'open') {
        try {
            dataChannel.send(
                JSON.stringify({
                    type: 'file-cancel',
                    id,
                    by: 'sender',
                })
            );
        } catch (e) {
            console.warn('Error sending cancel message over data channel', e);
        }
    }

    // Mark as cancelled; send loop will see this and stop
    outgoingTransfer.cancelled = true;
    toast(t('file.cancelled'), 'info', 'top', 3000);
}

// Cancel incoming file transfer (receiver side)
function handleIncomingFileCancel() {
    if (!incomingTransfer) return;

    const id = incomingTransfer.id;

    if (dataChannel && dataChannel.readyState === 'open') {
        try {
            dataChannel.send(
                JSON.stringify({
                    type: 'file-cancel',
                    id,
                    by: 'receiver',
                })
            );
        } catch (e) {
            console.warn('Error sending cancel message over data channel', e);
        }
    }

    incomingTransfer = null;
    incomingFileMeta = null;
    incomingFileData = null;
    incomingFileBuffers = [];
    incomingFileReceivedBytes = 0;
    toast(t('file.cancelled'), 'info', 'top', 3000);
    renderFileTransferStatus();
}

function formatChatTime(ts) {
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// Handle emoji button click
function handleEmojiClick() {
    console.log('Emoji button clicked, current show state:', emojiPicker.classList.contains('show'));

    if (!emojiPicker.classList.contains('show')) {
        handleChatEmojiPicker();
        emojiPicker.classList.add('show');
        console.log('Emoji picker shown');
    } else {
        emojiPicker.classList.remove('show');
        console.log('Emoji picker hidden');
    }
}

// Initialize and handle chat emoji picker
function handleChatEmojiPicker() {
    // Clear any existing picker
    emojiPicker.innerHTML = '';

    console.log('Initializing EmojiMart picker...');

    const pickerOptions = {
        theme: 'dark',
        perLine: 8,
        onEmojiSelect: addEmojiToMsg,
    };

    const picker = new EmojiMart.Picker(pickerOptions);
    emojiPicker.appendChild(picker);

    console.log('EmojiMart picker initialized and appended');

    function addEmojiToMsg(data) {
        console.log('Emoji selected:', data.native);

        // Insert emoji at cursor position or at the end
        const cursorPosition = chatInput.selectionStart;
        const currentValue = chatInput.value;
        const newValue = currentValue.slice(0, cursorPosition) + data.native + currentValue.slice(cursorPosition);
        chatInput.value = newValue;

        // Set cursor position after the emoji
        const newCursorPosition = cursorPosition + data.native.length;
        chatInput.setSelectionRange(newCursorPosition, newCursorPosition);
        chatInput.focus();

        console.log('Emoji inserted into chat input at position:', cursorPosition);

        // Hide emoji picker after selection
        toggleChatEmoji();
    }
}

// Toggle chat emoji picker visibility
function toggleChatEmoji() {
    emojiPicker.classList.remove('show');
    console.log('Emoji picker hidden via toggle');
}

// Generate chat export text
function generateChatExportText() {
    const messages = chatMessages.children;

    if (!thereAreChatMessages()) {
        return null;
    }

    let chatText = '';
    const currentDate = new Date();
    const dateString = currentDate.toLocaleDateString();
    const timeString = currentDate.toLocaleTimeString();

    // Add header to the file
    chatText += `Call-me Chat Export\n`;
    chatText += `Exported on: ${dateString} at ${timeString}\n`;
    chatText += `Session participants: ${userName || 'Unknown'}, ${connectedUser || 'Unknown'}\n`;
    chatText += `${'='.repeat(50)}\n\n`;

    // Extract messages
    for (let i = 0; i < messages.length; i++) {
        const message = messages[i];
        const userSpan = message.querySelector('.chat-user');
        const textSpan = message.querySelector('.chat-text');
        const timeSpan = message.querySelector('.chat-time');

        if (userSpan && textSpan && timeSpan) {
            const user = userSpan.textContent;
            const text = textSpan.textContent.replace(': ', ''); // Remove the ': ' prefix
            const time = timeSpan.textContent;

            chatText += `[${time}] ${user}: ${text}\n`;
        }
    }

    return chatText;
}

// Download text as file
function downloadTextAsFile(text, filename) {
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');

    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Handle save chat button click
function handleSaveChatClick() {
    const chatText = generateChatExportText();

    if (!chatText) {
        toast(t('chat.noMessagesToSave'), 'info', 'top', 2000);
        return;
    }

    const currentDate = new Date();
    const fileName = `call-me-chat-${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}-${String(currentDate.getHours()).padStart(2, '0')}${String(currentDate.getMinutes()).padStart(2, '0')}.txt`;

    downloadTextAsFile(chatText, fileName);

    toast(t('chat.savedAs', { filename: fileName }), 'success', 'top', 3000);
}

// Handle clear chat button click
function handleClearChatClick() {
    if (!thereAreChatMessages()) {
        toast(t('chat.noMessagesToClear'), 'info', 'top', 2000);
        return;
    }

    Swal.fire({
        heightAuto: false,
        scrollbarPadding: false,
        position: 'center',
        icon: 'question',
        title: t('chat.clearTitle'),
        text: t('chat.clearConfirm'),
        showCancelButton: true,
        confirmButtonText: t('chat.clearConfirmYes'),
        cancelButtonText: t('settings.cancel'),
        confirmButtonColor: '#dc3545',
        cancelButtonColor: '#6c757d',
    }).then((result) => {
        if (result.isConfirmed) {
            // Clear all chat messages
            chatMessages.innerHTML = '';

            // Reset unread messages counter
            unreadMessages = 0;
            updateChatNotification();

            // Show success message
            toast(t('chat.cleared'), 'success', 'top', 2000);
        }
    });
}

function thereAreChatMessages() {
    // Exclude the empty state element from the count
    const children = Array.from(chatMessages.children);
    return children.some((el) => !el.classList.contains('chat-empty-state'));
}

// Show chat empty state placeholder
function showChatEmptyState() {
    if (!chatMessages) return;
    const existing = chatMessages.querySelector('.chat-empty-state');
    if (existing) return;
    const emptyDiv = document.createElement('div');
    emptyDiv.className = 'chat-empty-state';
    emptyDiv.innerHTML = `
        <i class="fas fa-comments"></i>
        <p>${t('room.noChatMessages')}</p>
    `;
    chatMessages.appendChild(emptyDiv);
}

// Device Management Functions
async function initializeDeviceSettings() {
    try {
        // Set initial device IDs from current stream
        if (stream) {
            const videoTrack = stream.getVideoTracks()[0];
            const audioTrack = stream.getAudioTracks()[0];

            if (videoTrack && videoTrack.readyState === 'live') {
                const videoSettings = videoTrack.getSettings();
                selectedDevices.videoInput = videoSettings.deviceId;
            }

            if (audioTrack && audioTrack.readyState === 'live') {
                const audioSettings = audioTrack.getSettings();
                selectedDevices.audioInput = audioSettings.deviceId;
            }
        }

        // Enumerate and populate device lists
        await enumerateDevices();
    } catch (error) {
        console.error('Error initializing device settings:', error);
    }
}

async function enumerateDevices() {
    try {
        const devices = await navigator.mediaDevices.enumerateDevices();

        availableDevices = {
            videoInputs: devices.filter((device) => device.kind === 'videoinput'),
            audioInputs: devices.filter((device) => device.kind === 'audioinput'),
            audioOutputs: devices.filter((device) => device.kind === 'audiooutput'),
        };

        populateDeviceSelects();
    } catch (error) {
        console.error('Error enumerating devices:', error);
        handleError(t('errors.mediaDevices'));
    }
}

// Check if we actually have camera access by checking the stream. A stopped track (readyState
// 'ended') still counts, and so does a camera not requested yet because of the URL.
function isCameraAvailable() {
    const accessible = stream?.getVideoTracks().length > 0 || joinMediaParams.video === false;
    return accessible && availableDevices.videoInputs.length > 0;
}

// Same for the microphone
function isMicrophoneAvailable() {
    if (stream?.getAudioTracks().length > 0) return true;
    return joinMediaParams.audio === false && availableDevices.audioInputs.length > 0;
}

function populateDeviceSelects() {
    // Populate video select
    if (videoSelect) {
        videoSelect.innerHTML = '';
        const hasCamera = isCameraAvailable();

        if (!hasCamera) {
            videoSelect.innerHTML = `<option value="">${t('settings.noCamerasFound')}</option>`;
            videoSelect.disabled = true;
            videoSelect.parentElement.style.opacity = '0.5';
        } else {
            videoSelect.disabled = false;
            videoSelect.parentElement.style.opacity = '1';
            availableDevices.videoInputs.forEach((device) => {
                const option = document.createElement('option');
                option.value = device.deviceId;
                option.textContent = device.label || `${t('settings.videoInput')} ${device.deviceId.slice(0, 8)}`;
                if (device.deviceId === selectedDevices.videoInput) {
                    option.selected = true;
                }
                videoSelect.appendChild(option);
            });
        }
    }

    // Populate audio input select
    if (audioSelect) {
        audioSelect.innerHTML = '';
        const hasMic = isMicrophoneAvailable();

        if (!hasMic) {
            audioSelect.innerHTML = `<option value="">${t('settings.noMicrophonesFound')}</option>`;
            audioSelect.disabled = true;
            audioSelect.parentElement.style.opacity = '0.5';
        } else {
            audioSelect.disabled = false;
            audioSelect.parentElement.style.opacity = '1';
            availableDevices.audioInputs.forEach((device) => {
                const option = document.createElement('option');
                option.value = device.deviceId;
                option.textContent = device.label || `${t('settings.audioInput')} ${device.deviceId.slice(0, 8)}`;
                if (device.deviceId === selectedDevices.audioInput) {
                    option.selected = true;
                }
                audioSelect.appendChild(option);
            });
        }
    }

    // Populate audio output select
    if (audioOutputSelect) {
        audioOutputSelect.innerHTML = '';
        if (availableDevices.audioOutputs.length === 0) {
            audioOutputSelect.innerHTML = `<option value="">${t('settings.noSpeakersFound')}</option>`;
        } else {
            availableDevices.audioOutputs.forEach((device) => {
                const option = document.createElement('option');
                option.value = device.deviceId;
                option.textContent = device.label || `${t('settings.audioOutput')} ${device.deviceId.slice(0, 8)}`;
                if (device.deviceId === selectedDevices.audioOutput) {
                    option.selected = true;
                }
                audioOutputSelect.appendChild(option);
            });
        }
    }
}

// Update UI elements based on available devices
function updateUIForAvailableDevices() {
    const hasCamera = isCameraAvailable();
    const hasMic = isMicrophoneAvailable();

    // Handle video button and local video
    if (!hasCamera) {
        if (videoBtn) {
            videoBtn.classList.add('btn-danger');
            videoBtn.disabled = true;
            videoBtn.style.opacity = '0.5';
            videoBtn.title = t('errors.noCameraAvailable');
        }
        if (swapCameraBtn) {
            swapCameraBtn.style.display = 'none';
        }
        if (localVideoContainer) {
            showCameraOffOverlay('local', true);
        }
    } else {
        if (videoBtn) {
            videoBtn.disabled = false;
            videoBtn.style.opacity = '1';
        }
    }

    // Handle audio button
    if (!hasMic) {
        if (audioBtn) {
            audioBtn.classList.add('btn-danger');
            audioBtn.disabled = true;
            audioBtn.style.opacity = '0.5';
            audioBtn.title = t('errors.noMicrophoneAvailable');
        }
    } else {
        if (audioBtn) {
            audioBtn.disabled = false;
            audioBtn.style.opacity = '1';
        }
    }
}

async function refreshDevices(showToast = true) {
    if (refreshDevicesBtn) {
        refreshDevicesBtn.disabled = true;
    }

    try {
        // Only request permissions if we don't already have an active stream
        // This prevents re-opening the camera (turning on LED) when it was turned off
        const hasLiveVideoTrack = stream && stream.getVideoTracks().some((t) => t.readyState === 'live');
        const hasLiveAudioTrack = stream && stream.getAudioTracks().some((t) => t.readyState === 'live');

        // Don't prompt for devices the URL turned off: they are requested when the user turns them on
        const skippedByUrl = joinMediaParams.video === false || joinMediaParams.audio === false;

        if (!hasLiveVideoTrack && !hasLiveAudioTrack && !skippedByUrl) {
            // No live tracks — we need to request permission to enumerate labeled devices
            // Use audio-only to avoid turning on the camera LED
            try {
                const tempStream = await navigator.mediaDevices.getUserMedia({ video: false, audio: true });
                tempStream.getTracks().forEach((t) => t.stop());
            } catch (e) {
                // If audio also fails, try video but stop it immediately
                try {
                    const tempStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
                    tempStream.getTracks().forEach((t) => t.stop());
                } catch (videoError) {
                    console.warn('No media devices available for permission request');
                }
            }
        }

        await enumerateDevices();
        updateUIForAvailableDevices();
        if (showToast) {
            toast(t('messages.devicesRefreshed'), 'success', 'top', 2000);
        }
    } catch (error) {
        console.error('Error refreshing devices:', error);
        handleError(t('errors.refreshDevicesFailed'));
    } finally {
        if (refreshDevicesBtn) {
            refreshDevicesBtn.disabled = false;
        }
    }
}

async function handleVideoDeviceChange() {
    const newDeviceId = videoSelect.value;
    if (newDeviceId && newDeviceId !== selectedDevices.videoInput) {
        selectedDevices.videoInput = newDeviceId;
        await updateVideoStream();
        updateUIForAvailableDevices();
        toast(t('messages.cameraChanged'), 'success', 'top', 2000);
    }
}

async function handleAudioDeviceChange() {
    const newDeviceId = audioSelect.value;
    if (newDeviceId && newDeviceId !== selectedDevices.audioInput) {
        selectedDevices.audioInput = newDeviceId;
        await updateAudioStream();
        updateUIForAvailableDevices();
        toast(t('messages.microphoneChanged'), 'success', 'top', 2000);
    }
}

async function handleAudioOutputDeviceChange() {
    const newDeviceId = audioOutputSelect.value;
    if (newDeviceId && newDeviceId !== selectedDevices.audioOutput) {
        selectedDevices.audioOutput = newDeviceId;
        await setAudioOutputDevice(newDeviceId);
        toast(t('messages.speakerChanged'), 'success', 'top', 2000);
    }
}

async function updateVideoStream() {
    try {
        // Determine if camera was on before the switch
        const oldVideoTrack = stream ? stream.getVideoTracks()[0] : null;
        const wasCameraOff = videoBtn && videoBtn.classList.contains('btn-danger');

        const constraints = {
            video: { deviceId: selectedDevices.videoInput ? { exact: selectedDevices.videoInput } : true },
            audio: false,
        };

        const newStream = await navigator.mediaDevices.getUserMedia(constraints);
        const videoTrack = newStream.getVideoTracks()[0];

        if (!videoTrack) {
            throw new Error('No video track found in new stream');
        }

        // Remove old track from stream
        if (stream && oldVideoTrack) {
            stream.removeTrack(oldVideoTrack);
            if (oldVideoTrack.readyState === 'live') {
                oldVideoTrack.stop();
            }
        }

        if (wasCameraOff) {
            // Camera was off — stop the newly acquired track to keep LED off,
            // but still add it to stream so the device selection is remembered
            videoTrack.stop();
            videoTrack.enabled = false;
            if (stream) {
                stream.addTrack(videoTrack);
            }

            // Replace peer track with null to ensure nothing is sent
            if (thisConnection) {
                const sender = getDeviceSender('video');
                if (sender) {
                    await sender.replaceTrack(null);
                }
            }

            // Update local video element
            if (localVideo) {
                localVideo.srcObject = stream;
            }

            videoBtn && videoBtn.classList.add('btn-danger');
            showCameraOffOverlay('local', true);
        } else {
            // Camera was on — keep the new track live
            if (stream) {
                stream.addTrack(videoTrack);
            }

            // Update peer connection
            if (thisConnection) {
                const sender = getDeviceSender('video');
                if (sender) {
                    await sender.replaceTrack(videoTrack);
                } else {
                    thisConnection.addTrack(videoTrack, stream);
                }
            }

            // Update local video element
            if (localVideo) {
                localVideo.srcObject = stream;
                handleVideoMirror(localVideo, stream);
            }

            videoBtn && videoBtn.classList.remove('btn-danger');
            showCameraOffOverlay('local', false);
        }

        // Notify server about media status change so remote user is aware
        sendMediaStatusToServer();

        // Stop other tracks from the temporary stream
        newStream.getAudioTracks().forEach((track) => track.stop());
    } catch (error) {
        console.error('Error updating video stream:', error);
        handleError(t('errors.changeCameraFailed'));
    }
}

async function updateAudioStream() {
    try {
        const constraints = {
            video: false,
            audio: { deviceId: selectedDevices.audioInput ? { exact: selectedDevices.audioInput } : true },
        };

        const newStream = await navigator.mediaDevices.getUserMedia(constraints);
        const audioTrack = newStream.getAudioTracks()[0];

        if (!audioTrack) {
            throw new Error('No audio track found in new stream');
        }

        // Stay muted when switching microphone while muted
        audioTrack.enabled = !audioBtn.classList.contains('btn-danger');

        const oldAudioTrack = stream?.getAudioTracks()[0];

        // Update peer connection if it exists
        if (thisConnection) {
            const sender = getDeviceSender('audio');
            if (sender) {
                await sender.replaceTrack(audioTrack);
            } else {
                // If no sender exists, add the track
                thisConnection.addTrack(audioTrack, stream);
            }
        }

        // Update local stream
        if (stream) {
            if (oldAudioTrack) stream.removeTrack(oldAudioTrack);
            stream.addTrack(audioTrack);
        }
        if (oldAudioTrack) oldAudioTrack.stop();

        // Stop other tracks from the temporary stream
        newStream.getVideoTracks().forEach((track) => track.stop());
    } catch (error) {
        console.error('Error updating audio stream:', error);
        handleError(t('errors.changeMicrophoneFailed'));
    }
}

async function setAudioOutputDevice(deviceId) {
    try {
        if (remoteAudio && typeof remoteAudio.setSinkId === 'function') {
            await remoteAudio.setSinkId(deviceId);
            selectedDevices.audioOutput = deviceId;
        } else {
            console.warn('Browser does not support audio output device selection');
            toast(t('errors.audioOutputNotSupported'), 'warning', 'top', 3000);
        }
    } catch (error) {
        console.error('Error setting audio output device:', error);
        handleError(t('errors.changeSpeakerFailed'));
    }
}

async function testSpeaker() {
    if (testDevicesBtn) {
        testDevicesBtn.disabled = true;
    }

    let audioContext;
    let audioElement;

    const cleanup = () => {
        if (audioElement) {
            audioElement.pause();
            audioElement.srcObject = null;
        }
        if (audioContext && audioContext.state !== 'closed') {
            audioContext.close();
        }
        if (testDevicesBtn) {
            testDevicesBtn.disabled = false;
        }
    };

    try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) {
            handleError(t('errors.noSupport'));
            cleanup();
            return;
        }

        audioContext = new AudioContextClass();

        // Generate a short, pleasant test tone
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        const destination = audioContext.createMediaStreamDestination();

        oscillator.type = 'sine';
        oscillator.frequency.value = 440; // A4

        const now = audioContext.currentTime;
        const duration = 1.2;
        // Fade in/out to avoid clicks
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.2, now + 0.05);
        gainNode.gain.setValueAtTime(0.2, now + duration - 0.1);
        gainNode.gain.linearRampToValueAtTime(0, now + duration);

        oscillator.connect(gainNode);
        gainNode.connect(destination);

        // Route the tone to the selected speaker via an audio element
        audioElement = new Audio();
        audioElement.srcObject = destination.stream;

        if (selectedDevices.audioOutput && typeof audioElement.setSinkId === 'function') {
            try {
                await audioElement.setSinkId(selectedDevices.audioOutput);
            } catch (err) {
                console.warn('Could not set sink for speaker test:', err);
            }
        }

        await audioElement.play();
        oscillator.start(now);
        oscillator.stop(now + duration);

        toast(t('messages.speakerTestPlaying'), 'success', 'top', 2000);

        oscillator.onended = cleanup;
        // Safety fallback in case onended does not fire
        setTimeout(cleanup, (duration + 0.3) * 1000);
    } catch (error) {
        console.error('Error testing speaker:', error);
        handleError(t('errors.speakerTestFailed', { message: error.message }));
        cleanup();
    }
}

// Initialize devices when settings tab is accessed (not on page load)
// This prevents conflicts with initial stream setup

// Clean up before window close or reload
window.onbeforeunload = () => {
    handleLeaveClick();
};

// Mobile browsers may skip 'beforeunload': closing the connection ends the call for the peer too
window.addEventListener('pagehide', () => socket?.disconnect());

// A page restored from the back/forward cache has no connection anymore
window.addEventListener('pageshow', (event) => {
    if (event.persisted) window.location.reload();
});
