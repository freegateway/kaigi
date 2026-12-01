'use strict';

// Only catalogued reasons and explicitly attached, bounded resource metadata
// cross the inspector boundary. Never forward exception text, file contents,
// arbitrary configuration values or stacks.
const reasons = Object.freeze({
    meeting_mode: 'MEETING_AUTHORIZATION_MODE must be local or meeting-manager',
    manager_pending: 'Meeting Manager mode is not implemented yet; use local mode until the authenticated Manager API is available; no local fallback is permitted',
    session_bound: 'SINGLE_SESSION_PER_ACCOUNT requires a positive AUTH_SESSION_MAX_AGE so abandoned session slots have bounded expiry',
    proxy: 'invalid WEB_MODE/proxy/socket settings; require an HTTPS root WEB_URL, a private socket or explicit trusted proxy IPs and bind address, and a safe socket path',
    unknown: 'validation failed; check this resource',
    missing: 'file is missing', unreadable: 'file is not readable by the service account',
    access: 'access denied', file: 'cannot access file', unsafe: 'file must be regular and not group/world-writable',
    syntax: 'expected SETTING=value', variable: 'invalid variable name', duplicate: 'duplicate setting',
    undefined: 'references an undefined variable', circular: 'circular variable reference',
    service: 'belongs in the service environment, not this file', ldap: 'LDAP settings belong in ldap/ldap.conf',
    boolean: 'must be true or false', seconds: 'must be a non-negative integer number of seconds',
    deadline: 'must be an integer from 1 to 3600 seconds', workers: 'MEDIA_NUM_WORKERS must be a positive integer',
    port: 'must be an explicit integer port from 1 to 65535', range: 'MEDIA_MAX_PORT must not be below MEDIA_MIN_PORT',
    overlap: 'web and media port allocations must not overlap', url: 'set WEB_URL or WEB_LISTEN_HOST',
    small: 'media port range is too small for the WebRtcServer worker allocation',
    announced: 'MEDIA_ANNOUNCED_HOST and MEDIA_ANNOUNCED_IP are mutually exclusive',
    language: 'unsupported language code; consult UI_LANGUAGE/UI_LANGUAGES in kaigi.conf(5)',
    json: 'invalid JSON', translations: 'invalid site translations; consult kaigi.conf(5)',
    policy: 'invalid LDAP policy; check ldap.conf and group-meetings.json',
    jwt: 'JWT signing secret is invalid; use a private secret of at least 32 characters',
    origin: 'WEB_URL must be a valid HTTP(S) origin without credentials, query or fragment',
    local: 'WEB_LISTEN_HOST must resolve to exactly one local IPv4 address; set WEB_LISTEN_IP explicitly',
    dns: 'hostname resolution failed; check WEB_LISTEN_HOST and MEDIA_ANNOUNCED_HOST',
    media: 'set an unambiguous MEDIA_ANNOUNCED_IP or MEDIA_ANNOUNCED_HOST',
    tls: 'invalid TLS certificate/key or mismatched pair; check PEM encoding and that the certificate matches the configured private key', account: 'service user/group does not exist or cannot be selected',
    recording: 'RECORDING_DIR must remain inside KAIGI_STATE_DIR', symlink: 'symlinks are not allowed in instance paths',
    grants: 'invalid local account meeting grants; use a JSON array of meeting keys',
    timeout: 'inspector exceeded its 15-second deadline', process: 'inspector could not complete',
    missing_parent: 'parent directory is missing; create the required directory or correct the configured path',
    dangling: 'symbolic link target is missing; repair the link or configure an existing target',
    not_directory: 'a parent component is not a directory; correct the configured path',
    loop: 'symbolic link loop; repair the link chain',
    directory: 'expected a regular file, but found a directory',
    json_duplicate: 'duplicate JSON object key; remove the duplicate entry',
    meeting: 'invalid meeting properties; require meeting keys with names and unique restrictions from ["RP"]',
    encoding: 'file must contain valid UTF-8', size: 'file exceeds the 256 KiB size limit',
    instance: 'KAIGI_INSTANCE must explicitly name 1–32 lowercase letters, digits or underscores, beginning with a letter',
    config_dir: 'KAIGI_CONFIG_DIR must name an absolute instance configuration directory',
    state_dir: 'KAIGI_STATE_DIR must name an absolute private instance state directory',
    instance_count: 'KAIGI_INSTANCE_COUNT must be a positive integer; check the configured instance list',
    root: 'service bootstrap requires root to load protected secrets and then drop privileges; start through the rc service',
    account_user: 'service user cannot be resolved; create the account or correct the instance daemon_user setting',
    account_group: 'service group cannot be resolved; create the group or correct the instance daemon_group setting',
    account_identity: 'service user/group must be valid unprivileged identities; check daemon_user and daemon_group',
    privilege: 'cannot select the service user/group; verify root startup privileges and account group membership',
    users_password: 'local account password is invalid; each users-file entry requires a password of 1–36 characters',
    users_default: 'local accounts contain publicly known default credentials; replace them in the instance users file',
    ldap_auth: 'LDAP requires host protection and user authentication, with database users and OIDC disabled',
    ldap_support: 'LDAP_ENABLED requires an application build with LDAP support',
    ldap_setting: 'ldap/ldap.conf accepts LDAP_* settings only; LDAP_ENABLED belongs in kaigi.conf',
    listener: 'invalid listener address or port range; configure literal listen IPs and ports within 1–65535',
    address_in_use: 'listener address is already in use; inspect the other process or choose a non-overlapping address/port',
    address_unavailable: 'listen address is not assigned to this host/jail; correct WEB_LISTEN_IP or MEDIA_LISTEN_IP',
    worker: 'mediasoup worker initialization failed; verify the installed www/mediasoup worker, executable permissions and media IP/port allocation',
    dependency: 'required application module or native binary is missing; verify matching Kaigi and dependency packages',
    receipt: 'readiness receipt is invalid; inspect this instance log and its protected runtime directory',
    process_gone: 'process no longer exists; inspect the instance log and stale PID file before restarting',
    not_ready: 'readiness receipt does not match the running process; inspect this instance log and PID file',
    ready_timeout: 'readiness deadline expired; inspect the instance log for listener/worker failures before restarting',
    metadata: 'launch metadata is invalid or unsafe; verify the root-controlled runtime directory and stop a stale instance before repairing it',
    identity: 'PID/start identity does not match the validated launch plan; inspect the PID file before signalling any process',
    operation: 'invalid startup-safety operation or arguments; verify that the rc script and application versions match',
    proxy_mode: 'WEB_MODE must be direct or proxy',
    proxy_origin: 'WEB_URL must be an HTTPS root origin without credentials, query or fragment',
    proxy_socket_mode: 'WEB_SOCKET_MODE must be 0600 or 0660',
    proxy_direct: 'direct WEB_MODE forbids WEB_LISTEN_SOCKET, WEB_PROXY_IPS and TRUST_PROXY=true',
    proxy_socket: 'WEB_LISTEN_SOCKET must be a normalized absolute path of at most 100 bytes; do not combine it with TCP listen/proxy settings',
    proxy_trusted: 'WEB_PROXY_IPS must list explicit canonical trusted proxy IP addresses',
    proxy_bind: 'proxy TCP mode requires an explicit non-wildcard WEB_LISTEN_IP',
    socket_symlink: 'socket path contains a symlink; use a private directory without symlink components',
    socket_parent: 'socket parent must be a directory owned by root or the service account, without group/world write access',
    socket_existing: 'socket path already exists or is unsafe; check for a live instance before removing a stale socket',
    tls_pem: 'cannot parse TLS PEM data; install a valid certificate chain and private key in the configured files',
    tls_pair: 'TLS certificate and private key do not match; configure a matching pair',
    tls_passphrase: 'TLS private key requires a passphrase or cannot be decrypted; provide a key supported by unattended service startup',
    disk_full: 'filesystem has no free space or inodes; free space on the affected mount before restarting',
    readonly: 'filesystem is read-only; check the mount and filesystem health',
    file_limit: 'open-file limit reached; check the service resource limits and system file-table capacity',
    exists: 'resource already exists; inspect the owning instance before removing a stale runtime file',
    path_length: 'path or component exceeds filesystem limits; shorten the configured path',
    io: 'filesystem I/O failure; check the affected mount and storage health',
    file_symlink: 'file must not be a symbolic link; install a regular file at the configured path',
    meeting_file: 'meeting properties must be a regular non-symlink UTF-8 file, at most 256 KiB, without group/world write access',
});
const stages = new Set(['paths', 'credentials', 'account', 'configuration', 'network', 'tls', 'recordings', 'runtime', 'listener', 'worker', 'readiness']);
const resources = new Set(['instance paths', 'users', 'jwt-secret', 'service account', 'kaigi.conf', 'ldap/ldap.conf',
    'site-translations.json', 'meeting-properties.json', 'ldap/group-meetings.json', 'TLS certificate', 'TLS private key',
    'TLS certificate/key pair', 'state/recordings', 'state directory', 'launch metadata', 'PID file', 'readiness receipt',
    'startup helper', 'web listener', 'mediasoup worker', 'Unix socket']);
const settingPattern = /^[A-Z][A-Z0-9_]{0,63}$/;
const pathReasons = Object.freeze({
    symlink: 'symlinks are not allowed; set ALLOW_SYMLINKS=true in kaigi.conf to permit configured path aliases',
    unresolved: 'cannot resolve path; check for missing targets, inaccessible directories or symlink loops',
    directory: 'path must resolve to a directory',
    unsafe: 'path must be regular configuration or directories without group/world write access',
    missing: 'path does not exist; create the required resource or correct its configured path',
    access: 'cannot access this path; check service-account permissions on this component and its parents',
    loop: 'symbolic link loop; repair the link chain',
    dangling: 'symbolic link target is missing; repair the link or configure an existing target',
});
function validPathDetail(detail) {
    return detail && typeof detail.path === 'string' && detail.path.startsWith('/') &&
        detail.path.length <= 4096 && !/[\0-\x1f\x7f]/.test(detail.path) && Object.hasOwn(pathReasons, detail.reason);
}

const operations = new Set(['read', 'parse', 'validate', 'resolve', 'create', 'write', 'listen', 'spawn', 'lookup',
    'drop privileges', 'wait', 'identity', 'remove']);
const systemCodes = new Set(['ENOENT', 'EACCES', 'EPERM', 'EISDIR', 'ENOTDIR', 'ELOOP', 'EADDRINUSE',
    'EADDRNOTAVAIL', 'ENOSPC', 'EROFS', 'EMFILE', 'ENFILE', 'EEXIST', 'ETIMEDOUT', 'ENOTFOUND', 'EAI_AGAIN',
    'MODULE_NOT_FOUND', 'ERR_DLOPEN_FAILED', 'ESRCH', 'ENAMETOOLONG', 'EIO']);
function validPath(value) {
    return typeof value === 'string' && value.startsWith('/') && value.length <= 4096 && !/[\0-\x1f\x7f]/.test(value);
}
// Producers attach resource metadata explicitly. Never infer it from arbitrary
// error.path or exception text, which may contain credentials or file contents.
function contextualize(error, context) {
    error.startupContext = { ...context, ...error.startupContext };
    return error;
}
function at(context, action) {
    try {
        const value = action();
        return value && typeof value.then === 'function'
            ? value.catch(error => { throw contextualize(error, context); }) : value;
    } catch (error) { throw contextualize(error, context); }
}
function filesystemReason(error, filename) {
    const fs = require('node:fs'), path = require('node:path');
    if (!validPath(filename)) return {};
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') {
        let current = path.parse(filename).root;
        for (const part of filename.slice(current.length).split(path.sep).filter(Boolean)) {
            current = path.join(current, part);
            try {
                const stat = fs.lstatSync(current);
                if (stat.isSymbolicLink()) {
                    try { fs.statSync(current); }
                    catch (cause) { return { reason: cause.code === 'ELOOP' ? 'loop' : cause.code === 'ENOENT' ? 'dangling' : 'access', component: current }; }
                } else if (current !== filename && !stat.isDirectory()) return { reason: 'not_directory', component: current };
            } catch (cause) {
                return { reason: cause.code === 'ENOENT' ? (current === filename ? 'missing' : 'missing_parent') : 'access', component: current };
            }
        }
    }
    return {};
}

function diagnose(error, stage, resource) {
    const result = { stage, resource, reason: 'unknown' };
    if (systemCodes.has(error?.code)) result.systemCode = error.code;
    if (resources.has(error?.configResource)) result.resource = error.configResource;
    const message = typeof error?.message === 'string' ? error.message : '';
    const exact = {
        'LDAP_ENABLED must be true or false': 'boolean',
        'MEDIA_NUM_WORKERS must be a positive integer': 'workers',
        'MEDIA_MAX_PORT must not be below MEDIA_MIN_PORT': 'range',
        'Web and media port allocations must not overlap': 'overlap',
        'Named instances require WEB_URL or WEB_LISTEN_HOST': 'url',
        'MEDIA_MIN_PORT..MEDIA_MAX_PORT is too small for the WebRtcServer worker allocation': 'small',
        'MEDIA_ANNOUNCED_HOST and MEDIA_ANNOUNCED_IP are mutually exclusive': 'announced',
        'RECORDING_DIR must remain inside KAIGI_STATE_DIR': 'recording',
        'Unsafe credential file': 'unsafe', 'Symlink in instance path': 'symlink',
        'KAIGI_INSTANCE must explicitly name an instance': 'instance', 'Invalid KAIGI_INSTANCE name': 'instance',
        'Instances require KAIGI_CONFIG_DIR': 'config_dir', 'KAIGI_CONFIG_DIR must be an absolute directory': 'config_dir',
        'Instances require KAIGI_STATE_DIR': 'state_dir', 'KAIGI_STATE_DIR must be an absolute directory': 'state_dir',
        'Invalid service instance count': 'instance_count', 'Service bootstrap requires root': 'root',
        'Invalid service identity': 'account_identity', 'Service identity must be unprivileged': 'account_identity',
        'Privilege drop failed': 'privilege', 'Cannot validate service account': 'privilege',
        'HOST_USERS passwords must contain between 1 and 36 characters': 'users_password',
        'LDAP requires HOST_PROTECTED=true, HOST_USER_AUTH=true, HOST_USERS_FROM_DB=false and OIDC disabled': 'ldap_auth',
        'LDAP_ENABLED=true requires LDAP support': 'ldap_support', 'LDAP_ENABLED belongs only in kaigi.conf': 'ldap_setting',
        'Invalid listener': 'listener', 'Invalid readiness receipt': 'receipt', 'Not ready': 'not_ready',
        'Readiness deadline expired': 'ready_timeout', 'Unsafe launch metadata': 'metadata',
        'Missing validated launch plan': 'metadata', 'Stale process identity': 'identity',
        'Invalid readiness deadline': 'operation', 'Invalid instance plan': 'operation',
        'Invalid launch path kind': 'operation', 'Invalid launch path': 'metadata', 'Unknown startup-safety operation': 'operation',
    };
    if (Object.hasOwn(exact, message)) result.reason = exact[message];
    else {
        const line = message.match(/^Invalid kaigi\.conf (entry|variable name) at line ([1-9][0-9]{0,6})(?::[\s\S]*)?$/);
        const setting = message.match(/^(?:Duplicate (?:LDAP )?configuration setting: |Undefined kaigi\.conf variable referenced: |Circular kaigi\.conf variable reference involving: )([A-Z][A-Z0-9_]{0,63})$/);
        const value = message.match(/^([A-Z][A-Z0-9_]{0,63}) (must be a non-negative integer number of seconds|must be 1\.\.3600 seconds|is a service environment setting, not a kaigi\.conf setting)$/);
        const port = message.match(/^Named instances require an explicit valid ([A-Z][A-Z0-9_]{0,63})$/);
        if (message.startsWith('Required configuration file is missing: ')) result.reason = 'missing';
        else if (line) { result.reason = line[1] === 'entry' ? 'syntax' : 'variable'; result.line = Number(line[2]); }
        else if (setting) { result.setting = setting[1]; result.reason = message.startsWith('Duplicate') ? 'duplicate' : message.startsWith('Undefined') ? 'undefined' : 'circular'; }
        else if (value) { result.setting = value[1]; result.reason = value[2].startsWith('is ') ? 'service' : value[2].includes('3600') ? 'deadline' : 'seconds'; }
        else if (port) { result.setting = port[1]; result.reason = 'port'; }
        else if (/^LDAP_[A-Z0-9_]+ belongs in /.test(message)) result.reason = 'ldap';
        else if (/^Unsupported UI_LANGUAGES? code:/.test(message)) result.reason = 'language';
        else if (message.startsWith('Invalid meeting grants for local user ')) { result.resource = 'users'; result.reason = 'grants'; }
        else if (/^Invalid LDAP configuration setting:/.test(message)) { result.resource = 'ldap/ldap.conf'; result.reason = 'ldap_setting'; }
        else if (/^(Site translation|Invalid site translation|Unsupported site translation)/.test(message)) { result.resource = 'site-translations.json'; result.reason = message.includes('not valid JSON') ? 'json' : message.includes('exceeds 256 KiB') ? 'size' : 'translations'; }
        else if (stage === 'account') result.reason = 'account';
        else if (stage === 'network') result.reason = message.startsWith('WEB_LISTEN_HOST ') ? 'local' : ['ENOTFOUND', 'EAI_AGAIN'].includes(error?.code) ? 'dns' : 'media';
        else if (stage === 'tls') result.reason = 'tls';
    }
    if (error?.code === 'ENOENT') result.reason = 'missing';
    else if (['EACCES', 'EPERM'].includes(error?.code)) result.reason = 'access';
    else if (error?.code === 'EISDIR') result.reason = 'directory';
    else if (error?.code === 'ENOTDIR') result.reason = 'not_directory';
    else if (error?.code === 'ELOOP') result.reason = 'loop';
    if (['jwt', 'origin', 'proxy'].includes(error?.startupReason)) result.reason = error.startupReason;
    if (error?.startupReason === 'jwt') result.resource = 'jwt-secret';
    if (error?.name === 'LdapError') { result.resource = 'ldap/ldap.conf'; result.reason = 'policy'; result.ldap = error.ldapDiagnostic; }
    if (message === 'ALLOW_SYMLINKS must be true or false') { result.reason = 'boolean'; result.setting = 'ALLOW_SYMLINKS'; }
    if (validPathDetail(error?.instancePath)) {
        result.stage = 'paths'; result.resource = 'instance paths'; result.pathDetail = error.instancePath;
    }
    if (['root', 'account_identity', 'privilege'].includes(result.reason)) { result.stage = 'account'; result.resource = 'service account'; }
    const context = error?.startupContext;
    if (context) {
        if (stages.has(context.stage)) result.stage = context.stage;
        if (resources.has(context.resource)) result.resource = context.resource;
        if (typeof context.reason === 'string' && Object.hasOwn(reasons, context.reason)) result.reason = context.reason;
        if (validPath(context.file)) {
            result.file = context.file;
            const detail = filesystemReason(error, context.file);
            if (detail.reason) Object.assign(result, detail);
        }
        if (operations.has(context.operation)) result.operation = context.operation;
        if (settingPattern.test(context.setting || '')) result.setting = context.setting;
        if (/^[a-z_][a-z0-9_-]{0,63}[$]?$/.test(context.account || '')) result.account = context.account;
        for (const field of ['uid', 'gid', 'mode']) if (Number.isSafeInteger(context[field]) && context[field] >= 0) result[field] = context[field];
        if (require('node:net').isIP(context.address || '')) result.address = context.address;
        if (Number.isInteger(context.port) && context.port >= 1 && context.port <= 65535) result.port = context.port;
        if (Number.isInteger(context.worker) && context.worker >= 1 && context.worker <= 65536) result.worker = context.worker;
        if (Number.isInteger(context.entry) && context.entry >= 1 && context.entry <= 1000000) result.entry = context.entry;
    }
    if (error?.code === 'EADDRINUSE') result.reason = 'address_in_use';
    if (error?.code === 'EADDRNOTAVAIL') result.reason = 'address_unavailable';
    if (['ERR_OSSL_PEM_NO_START_LINE', 'ERR_OSSL_ASN1_WRONG_TAG', 'ERR_OSSL_ASN1_HEADER_TOO_LONG'].includes(error?.code)) result.reason = 'tls_pem';
    if (error?.code === 'ERR_OSSL_X509_KEY_VALUES_MISMATCH') result.reason = 'tls_pair';
    if (['ERR_OSSL_BAD_DECRYPT', 'ERR_OSSL_PEM_BAD_PASSWORD_READ', 'ERR_MISSING_PASSPHRASE'].includes(error?.code)) result.reason = 'tls_passphrase';
    if (error?.code === 'ESRCH') result.reason = 'process_gone';
    const fileCodes = { ENOSPC: 'disk_full', EROFS: 'readonly', EMFILE: 'file_limit', ENFILE: 'file_limit',
        EEXIST: 'exists', ENAMETOOLONG: 'path_length', EIO: 'io' };
    if (Object.hasOwn(fileCodes, error?.code)) result.reason = fileCodes[error.code];
    if (result.reason === 'unknown' && error instanceof SyntaxError && ['readiness receipt', 'launch metadata'].includes(result.resource)) result.reason = 'json';
    if (!context?.reason && result.reason === 'unknown' && error?.code === 'MODULE_NOT_FOUND') result.reason = 'dependency';
    if (error?.code === 'MODULE_NOT_FOUND') {
        const candidate = message.match(/^Cannot find module '([^'\r\n]{1,128})'/)?.[1];
        const manifest = require('../../package.json');
        if (candidate && (Object.hasOwn(manifest.dependencies || {}, candidate) || Object.hasOwn(manifest.devDependencies || {}, candidate))) result.moduleName = candidate;
    }
    return result;
}

function formatDiagnostic(data) {
    if (!data || !stages.has(data.stage) || !resources.has(data.resource) || typeof data.reason !== 'string' || !Object.hasOwn(reasons, data.reason)) return null;
    if (validPathDetail(data.pathDetail)) {
        const detail = data.pathDetail;
        const actual = Number.isInteger(detail.mode) && detail.mode >= 0 && detail.mode <= 0o7777 && Number.isSafeInteger(detail.uid) && detail.uid >= 0
            ? `; owner UID ${detail.uid}, mode ${detail.mode.toString(8).padStart(4, '0')}` : '';
        return `paths validation failed (${JSON.stringify(detail.path)}): ${pathReasons[detail.reason]}${actual}`;
    }
    if (data.ldap) {
        const detail = require('./LdapDiagnostics').format(data.ldap);
        if (detail) return `${data.stage} validation failed (${data.resource}): ${detail}${validPath(data.file) ? `; configuration file ${JSON.stringify(data.file)}` : ''}`;
    }
    const aliases = { SERVER_LISTEN_PORT: 'WEB_LISTEN_PORT', SFU_MIN_PORT: 'MEDIA_MIN_PORT', SFU_MAX_PORT: 'MEDIA_MAX_PORT' };
    const name = typeof data.setting === 'string' && settingPattern.test(data.setting) ? data.setting : null;
    const setting = name ? `: ${Object.hasOwn(aliases, name) ? aliases[name] : name}` : '';
    const line = Number.isInteger(data.line) && data.line > 0 && data.line <= 9999999 ? `, line ${data.line}` : '';
    const parts = [`${data.stage} validation failed (${data.resource}${line}${setting}): ${reasons[data.reason]}`];
    if (validPath(data.file)) parts.push(`file ${JSON.stringify(data.file)}`);
    if (validPath(data.component) && data.component !== data.file) parts.push(`component ${JSON.stringify(data.component)}`);
    if (operations.has(data.operation)) parts.push(`operation ${data.operation}`);
    if (systemCodes.has(data.systemCode)) parts.push(data.systemCode);
    if (typeof data.moduleName === 'string' && Object.hasOwn(require('../../package.json').dependencies || {}, data.moduleName)) parts.push(`module ${JSON.stringify(data.moduleName)}`);
    if (require('node:net').isIP(data.address || '')) parts.push(`address ${data.address}`);
    if (Number.isInteger(data.port) && data.port >= 1 && data.port <= 65535) parts.push(`port ${data.port}`);
    if (Number.isInteger(data.worker) && data.worker >= 1 && data.worker <= 65536) parts.push(`worker ${data.worker}`);
    if (Number.isInteger(data.entry) && data.entry >= 1 && data.entry <= 1000000) parts.push(`entry ${data.entry}`);
    if (/^[a-z_][a-z0-9_-]{0,63}[$]?$/.test(data.account || '')) parts.push(`account ${JSON.stringify(data.account)}`);
    for (const field of ['uid', 'gid']) if (Number.isSafeInteger(data[field]) && data[field] >= 0) parts.push(`${field.toUpperCase()} ${data[field]}`);
    if (Number.isInteger(data.mode) && data.mode >= 0 && data.mode <= 0o7777) parts.push(`mode ${data.mode.toString(8).padStart(4, '0')}; require a regular file without group/world write access`);
    if (data.reason === 'missing' && data.resource === 'kaigi.conf') parts.push('create kaigi.conf in this instance directory or correct KAIGI_CONFIG_DIR');
    else if (['missing', 'access', 'unreadable', 'file', 'unsafe'].includes(data.reason)) parts.push('check this resource path, ownership and service-account permissions');
    if (data.reason === 'unknown') parts.push('inspect the instance log for the failing operation; report this uncatalogued startup failure');
    return parts.join('; ');
}

module.exports = { diagnose, formatDiagnostic, contextualize, at, validPath };
