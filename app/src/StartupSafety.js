'use strict';

const fs = require('node:fs');
const path = require('node:path');
const net = require('node:net');
const { spawnSync, execFileSync } = require('node:child_process');
const { cleanEnvironment } = require('./StartupEnvironment');
let inspectionStage = 'paths';
const { diagnose, formatDiagnostic, contextualize, at } = require('./StartupDiagnostics');
let inspectionResource = 'instance paths';

const { noSymlinks, resolvePath, loadInstanceConfiguration } = require('./PathPolicy');

// Only explicitly constructed, bounded public summaries bypass the formatter.
function publicFailure(message) {
    const error = Error(message);
    if (message.length <= 4096 && !/[\0-\x1f\x7f]/.test(message)) error.startupSummary = message;
    return error;
}

function writeMetadata(filename, data, mode = 0o600) {
    return at({ stage: 'runtime', resource: 'launch metadata', file: filename, operation: 'write' }, () => {
    noSymlinks(filename);
    const temporary = `${filename}.${require('node:crypto').randomUUID()}`;
    const fd = fs.openSync(temporary, 'wx', mode);
    try {
        fs.fchmodSync(fd, mode);
        fs.writeFileSync(fd, JSON.stringify(data));
    } catch (error) {
        fs.unlinkSync(temporary);
        throw error;
    } finally { fs.closeSync(fd); }
    try { fs.renameSync(temporary, filename); }
    finally { try { fs.unlinkSync(temporary); } catch (error) { if (error.code !== 'ENOENT') throw error; } }
    });
}

function readMetadata(filename) {
    return at({ stage: 'runtime', resource: 'launch metadata', file: filename, operation: 'read' }, () => {
    noSymlinks(filename);
    const stat = fs.lstatSync(filename);
    if (!stat.isFile() || stat.size > 65536 || (stat.mode & 0o022) || (stat.uid !== 0 && stat.uid !== process.getuid?.())) {
        throw Error('Unsafe launch metadata');
    }
    try { return JSON.parse(fs.readFileSync(filename, 'utf8')); }
    catch (error) { if (error instanceof SyntaxError) contextualize(error, { reason: 'json' }); throw error; }
    });
}

function addressOverlaps(a, b) {
    // Conservative dual-stack policy: :: may also accept IPv4 connections.
    const normalize = value => {
        if (net.isIP(value) !== 6) return value;
        const canonical = new URL(`http://[${value}]/`).hostname.slice(1, -1);
        const mapped = canonical.match(/^::ffff:([a-f0-9]+):([a-f0-9]+)$/);
        if (!mapped) return canonical;
        const hi = parseInt(mapped[1], 16), lo = parseInt(mapped[2], 16);
        return `${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`;
    };
    a = normalize(a); b = normalize(b);
    return a === b || a === '::' || b === '::' ||
        (a === '0.0.0.0' && net.isIP(b) === 4) || (b === '0.0.0.0' && net.isIP(a) === 4);
}

function checkPlans(plans, cpuCount = require('node:os').cpus().length) {
    if (plans.some(plan => !/^[a-z][a-z0-9_]{0,31}$/.test(plan.name || '') ||
        !Array.isArray(plan.listeners) || !Number.isSafeInteger(plan.workers) || plan.workers < 1 ||
        (plan.allocation !== undefined && plan.allocation !== 'running') || plan.listeners.some(listener =>
            !['web', 'media'].includes(listener.kind) || !['tcp', 'udp', 'unix'].includes(listener.protocol) ||
            (listener.protocol !== 'unix' && (!net.isIP(listener.ip) || !Number.isInteger(listener.min) || !Number.isInteger(listener.max)))))) throw Error('Invalid instance plan');
    const allocations = new Map(plans.map(plan => [plan,
        [plan.config, plan.state, plan.recordings].filter(Boolean).map(value => resolvePath(value))]));
    const contains = (parent, child) => {
        const relative = path.relative(parent, child);
        return relative === '' || (relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative));
    };
    for (let i = 0; i < plans.length; i++) {
        const a = plans[i];
        for (const b of plans.slice(i + 1)) {
            if (a.name === b.name) continue;
            for (const x of a.listeners) for (const y of b.listeners) {
                if (x.protocol === 'unix' || y.protocol === 'unix') {
                    if (x.protocol === y.protocol && x.path === y.path) throw publicFailure(`Instances ${a.name} and ${b.name}: duplicate web socket path`);
                    continue;
                }
                if (x.protocol === y.protocol && addressOverlaps(x.ip, y.ip) && x.min <= y.max && y.min <= x.max) {
                    throw publicFailure(`Instances ${a.name} and ${b.name}: overlapping ${x.protocol} ${x.kind}/${y.kind} ports ${Math.max(x.min, y.min)}..${Math.min(x.max, y.max)} (${a.name} ${a.allocation || 'configured'} ${x.min}..${x.max}; ${b.name} ${b.allocation || 'configured'} ${y.min}..${y.max})`);
                }
            }
            for (const x of allocations.get(a)) for (const y of allocations.get(b)) {
                if (contains(x, y) || contains(y, x)) {
                    throw publicFailure(`Instances ${a.name} and ${b.name}: overlapping configuration/state paths`);
                }
            }
        }
    }
    const workerTotals = new Map();
    for (const plan of plans) workerTotals.set(plan.name, Math.max(workerTotals.get(plan.name) || 0, plan.workers));
    const total = [...workerTotals.values()].reduce((sum, workers) => sum + workers, 0);
    return total > cpuCount ? `Configured worker total ${total} exceeds ${cpuCount} CPUs` : null;
}

async function inspect(name, configDirectory, stateDirectory, user, group) {
    if (!/^[a-z][a-z0-9_]{0,31}$/.test(name)) throw Error('Invalid instance');
    const { paths } = loadInstanceConfiguration({ ...process.env, KAIGI_INSTANCE: name,
        KAIGI_CONFIG_DIR: configDirectory, KAIGI_STATE_DIR: stateDirectory });
    configDirectory = paths.configDirectory;
    stateDirectory = paths.stateDirectory;
    process.env.KAIGI_CONFIG_DIR = configDirectory;
    process.env.KAIGI_STATE_DIR = stateDirectory;
    inspectionStage = 'credentials';
    const readSecret = filename => {
        inspectionResource = path.basename(filename);
        return at({ file: filename, resource: inspectionResource, stage: 'credentials', operation: 'read' }, () => {
            const stat = fs.lstatSync(filename);
            if (!stat.isFile() || (stat.mode & 0o022)) throw contextualize(Error('Unsafe credential file'),
                { uid: stat.uid, mode: stat.mode & 0o7777 });
            return fs.readFileSync(filename, 'utf8').trim();
        });
    };
    process.env.JWT_SECRET = fs.existsSync(path.join(configDirectory, 'jwt-secret'))
        ? readSecret(path.join(configDirectory, 'jwt-secret')) : require('node:crypto').randomBytes(32).toString('hex');
    process.env.HOST_USERS = readSecret(path.join(configDirectory, 'users'));
    inspectionStage = 'account';
    inspectionResource = 'service account';
    const commandOptions = { encoding: 'utf8', timeout: 1000, stdio: ['ignore', 'pipe', 'pipe'] };
    const uid = at({ stage: 'account', resource: 'service account', operation: 'lookup', account: user, reason: 'account_user' },
        () => Number(execFileSync('/usr/bin/id', ['-u', user], commandOptions).trim()));
    const gid = at({ stage: 'account', resource: 'service account', operation: 'lookup', account: group, reason: 'account_group' },
        () => Number(execFileSync('/usr/bin/getent', ['group', group], commandOptions).trim().split(':')[2]));
    inspectionStage = 'configuration';
    inspectionResource = 'kaigi.conf';
    const config = at({ file: path.join(configDirectory, 'kaigi.conf'), resource: 'kaigi.conf', operation: 'validate' }, () => require('./config'));
    if (config.security?.ldap?.enabled) require('./LdapAuth.cjs').initializeBindSecret(config.security.ldap);
    if (process.getuid?.() === 0) {
        at({ stage: 'account', resource: 'service account', account: user, uid, gid, reason: 'privilege', operation: 'drop privileges' }, () => {
            process.initgroups(user, gid);
            process.setgid(gid);
            process.setuid(uid);
        });
    } else if (uid !== process.getuid?.()) throw Error('Cannot validate service account');
    inspectionStage = 'configuration';
    inspectionResource = 'kaigi.conf';
    at({ file: path.join(configDirectory, 'kaigi.conf'), operation: 'read' },
        () => fs.accessSync(path.join(configDirectory, 'kaigi.conf'), fs.constants.R_OK));
    try { require('./JwtSecret').getJwtKeys(config.security.jwt.key); }
    catch { const error = Error(); error.startupReason = 'jwt'; throw error; }
    try { require('./middleware/ResourcePolicy').buildResourcePolicy(config.server.hostUrl); }
    catch { const error = Error(); error.startupReason = 'origin'; throw error; }
    const { seconds } = require('./ConnectionSecurity');
    for (const [name, fallback] of [['CONNECTION_INITIAL_TIMEOUT', 15], ['SOCKET_AUTH_TIMEOUT', 30],
        ['HTTP_HEADERS_TIMEOUT', 30], ['HTTP_REQUEST_TIMEOUT', 120], ['HTTP_KEEPALIVE_TIMEOUT', 5], ['HTTP_IDLE_TIMEOUT', 30]]) {
        seconds(name, fallback);
    }
    inspectionStage = 'network';
    await require('./NetworkConfig').configureFreeBSDNetwork(config);
    if (config.webDeployment.mode === 'direct') {
        inspectionStage = 'tls';
        inspectionResource = 'TLS certificate';
        const certFile = path.resolve(__dirname, config.server.ssl.cert), keyFile = path.resolve(__dirname, config.server.ssl.key);
        const cert = at({ file: certFile, operation: 'read', resource: 'TLS certificate' }, () => fs.readFileSync(certFile));
        inspectionResource = 'TLS private key';
        const key = at({ file: keyFile, operation: 'read', resource: 'TLS private key' }, () => fs.readFileSync(keyFile));
        inspectionResource = 'TLS certificate/key pair';
        at({ file: certFile, operation: 'validate', resource: 'TLS certificate/key pair' }, () => require('node:tls').createSecureContext({ cert, key }));
    }
    if (config.webDeployment.socketPath) require('./WebDeployment').validateSocketPath(config.webDeployment.socketPath);
    const media = config.mediasoup.webRtcTransport.listenInfos;
    const web = config.webDeployment.socketPath
        ? { kind: 'web', protocol: 'unix', path: config.webDeployment.socketPath }
        : { kind: 'web', protocol: 'tcp', ip: config.server.listen.ip,
            min: Number(config.server.listen.port), max: Number(config.server.listen.port) };
    const listeners = [web,
        ...media.map(info => ({ kind: 'media', protocol: info.protocol, ip: info.ip,
            min: info.portRange.min, max: info.portRange.max }))];
    for (const listener of listeners) {
        if (listener.protocol === 'unix') continue;
        if (!net.isIP(listener.ip) || !Number.isInteger(listener.min) || !Number.isInteger(listener.max) ||
            listener.min < 1 || listener.max > 65535 || listener.max < listener.min) throw Error('Invalid listener');
    }
    inspectionStage = 'recordings';
    inspectionResource = 'state/recordings';
    // The shared configuration loader has already resolved and validated recording paths.
    if (config.media.recording.enabled && (!stateDirectory || fs.existsSync(stateDirectory))) {
        let parent = config.media.recording.dir;
        while (!fs.existsSync(parent)) parent = path.dirname(parent);
        at({ file: parent, operation: 'write', resource: 'state/recordings' }, () => fs.accessSync(parent, fs.constants.W_OK | fs.constants.X_OK));
    }
    if (stateDirectory && fs.existsSync(stateDirectory)) at({ file: stateDirectory, operation: 'write', resource: 'state directory' },
        () => fs.accessSync(stateDirectory, fs.constants.R_OK | fs.constants.W_OK | fs.constants.X_OK));
    return { name, config: configDirectory, state: stateDirectory, recordings: config.media.recording.dir,
        workers: config.mediasoup.numWorkers, listeners };
}

function signalReady() {
    if (!process.env.KAIGI_READY_FILE) return;
    at({ stage: 'readiness', resource: 'readiness receipt', file: process.env.KAIGI_READY_FILE, operation: 'write' },
        () => fs.writeFileSync(process.env.KAIGI_READY_FILE, JSON.stringify({ pid: process.pid,
            nonce: process.env.KAIGI_STARTUP_NONCE }), { flag: 'wx', mode: 0o600 }));
}

function processStamp(pid) {
    return execFileSync('/bin/ps', ['-p', String(pid), '-o', 'lstart='], {
        encoding: 'utf8', timeout: 1000, env: { PATH: '/bin:/usr/bin', TZ: 'UTC', LC_ALL: 'C' },
    }).trim();
}

async function main(args) {
    const [mode, ...rest] = args;
    if (mode === 'wait') {
        const [filename, pidfile, nonce, seconds] = rest;
        if (!/^[1-9][0-9]*$/.test(seconds || '') || Number(seconds) > 300) throw Error('Invalid readiness deadline');
        const deadline = performance.now() + Number(seconds) * 1000;
        while (performance.now() < deadline) {
            try { await main(['ready', filename, pidfile, nonce]); return; } catch {}
            await new Promise(resolve => setTimeout(resolve, 50));
        }
        throw contextualize(Error('Readiness deadline expired'), { stage: 'readiness', resource: 'readiness receipt', file: filename, operation: 'wait' });
    } else if (mode === 'inspect') {
        const [name, configDirectory, stateDirectory, user, group] = rest;
        const plan = await inspect(name, configDirectory, stateDirectory, user, group);
        process.stdout.write(JSON.stringify(plan));
    } else if (mode === 'preflight') {
        const [configRoot, stateRoot, runRoot, selected, operation, ...instances] = rest;
        if (!instances.length || instances.length % 3) throw Error('Invalid instance plan');
        const plans = [];
        for (let i = 0; i < instances.length; i += 3) {
            const [name, user, group] = instances.slice(i, i + 3);
            if (!/^[a-z][a-z0-9_]{0,31}$/.test(name)) throw Error('Invalid instance plan');
            const config = path.join(configRoot, name);
            const state = path.join(stateRoot, name);
            const environment = cleanEnvironment({ PATH: process.env.PATH, NODE_ENV: process.env.NODE_ENV || 'production',
                KAIGI_INSTANCE_COUNT: String(instances.length / 3), KAIGI_INSTANCE: name, KAIGI_CONFIG_DIR: config, ...(state ? { KAIGI_STATE_DIR: state } : {}) });
            const result = spawnSync(process.execPath, [__filename, 'inspect', name, config, state, user, group], {
                env: environment, encoding: 'utf8', timeout: 15000, maxBuffer: 1048576,
            });
            // Never forward dependency/configuration exception text or credentials.
            if (result.status !== 0) {
                let detail;
                try { detail = formatDiagnostic(JSON.parse(result.stderr)); } catch {}
                if (!detail) detail = result.error?.code === 'ETIMEDOUT'
                    ? 'startup configuration validation failed: inspector exceeded its 15-second deadline'
                    : 'startup configuration validation failed: inspector could not complete';
                if (!result.stderr || !detail.includes('validation failed (')) {
                    if (Number.isInteger(result.status)) detail += `; exit status ${result.status}`;
                    if (/^SIG[A-Z0-9]{1,16}$/.test(result.signal || '')) detail += `; signal ${result.signal}`;
                    detail += '; check the instance configuration and matching application dependencies';
                }
                throw publicFailure(`Instance ${name}: ${detail}`);
            }
            plans.push(JSON.parse(result.stdout));
        }
        const active = [];
        for (const entry of at({ file: runRoot, stage: 'runtime', resource: 'launch metadata', operation: 'read' }, () => fs.readdirSync(runRoot, { withFileTypes: true }))) {
            const name = entry.name;
            if (!entry.isDirectory() || !/^[a-z][a-z0-9_]{0,31}$/.test(name)) continue;
            // Only a single selected instance is guaranteed to stop before its
            // replacement starts. Group restart remains sequential, so other
            // selected instances' old allocations must still be considered.
            const selectedNames = selected.split(',').filter(Boolean);
            if (operation === 'restart' && selectedNames.length === 1 && selectedNames[0] === name) continue;
            const directory = path.join(runRoot, name);
            const pidfile = path.join(directory, 'kaigi.pid');
            if (!fs.existsSync(pidfile)) continue;
            noSymlinks(pidfile);
            const pid = at({ file: pidfile, resource: 'PID file', operation: 'read' }, () => Number(fs.readFileSync(pidfile, 'utf8').trim()));
            if (!Number.isSafeInteger(pid) || pid < 2) throw publicFailure(`Instance ${name}: invalid PID`);
            try { process.kill(pid, 0); } catch (error) { if (error.code === 'ESRCH') continue; throw error; }
            const snapshot = path.join(directory, 'launch-plan.json');
            noSymlinks(snapshot);
            if (!fs.existsSync(snapshot)) throw publicFailure(`Instance ${name}: running allocation is unknown; stop it before upgrading startup safety (missing ${JSON.stringify(snapshot)})`);
            const plan = readMetadata(snapshot);
            if (plan.pid !== pid || !plan.started || plan.started !== processStamp(pid)) throw publicFailure(`Instance ${name}: stale process identity; inspect its PID file`);
            active.push({ ...plan, allocation: 'running' });
        }
        const warning = checkPlans([...plans, ...active]);
        if (warning) process.stderr.write(`kaigi: warning: ${warning}\n`);
        noSymlinks(path.join(runRoot, 'preflight.json'));
        writeMetadata(path.join(runRoot, 'preflight.json'), plans);
    } else if (mode === 'save-plan') {
        const [filename, name, destination] = rest;
        const plans = readMetadata(filename);
        if (!Array.isArray(plans)) throw contextualize(Error('Unsafe launch metadata'), { file: filename });
        const plan = plans.find(item => item.name === name);
        if (!plan) throw Error('Missing validated launch plan');
        noSymlinks(destination);
        writeMetadata(destination, plan, 0o644);
    } else if (mode === 'path') {
        const [filename, kind] = rest;
        if (!['config', 'state'].includes(kind)) throw Error('Invalid launch path kind');
        const value = readMetadata(filename)[kind];
        if (typeof value !== 'string' || !path.isAbsolute(value) || /[\0\r\n]/.test(value)) throw Error('Invalid launch path');
        process.stdout.write(value);
    } else if (mode === 'ready') {
        const [filename, pidfile, nonce] = rest;
        const stat = at({ file: filename, resource: 'readiness receipt', operation: 'read' }, () => fs.lstatSync(filename));
        if (!stat.isFile() || stat.size > 4096) throw Error('Invalid readiness receipt');
        const data = at({ file: filename, resource: 'readiness receipt', operation: 'parse' }, () => JSON.parse(fs.readFileSync(filename, 'utf8')));
        const pid = at({ file: pidfile, resource: 'PID file', operation: 'read' }, () => Number(fs.readFileSync(pidfile, 'utf8').trim()));
        if (!Number.isSafeInteger(pid) || pid < 2 || data.pid !== pid || data.nonce !== nonce) throw Error('Not ready');
        process.kill(pid, 0);
        const snapshot = path.join(path.dirname(pidfile), 'launch-plan.json');
        noSymlinks(snapshot);
        const plan = readMetadata(snapshot);
        writeMetadata(snapshot, { ...plan, pid, started: processStamp(pid) }, 0o644);
    } else if (mode === 'identity') {
        const [pidfile] = rest;
        const snapshot = path.join(path.dirname(pidfile), 'launch-plan.json');
        if (!fs.existsSync(snapshot)) return; // Explicit stop of a pre-safety installation.
        noSymlinks(snapshot);
        const plan = readMetadata(snapshot);
        const pid = at({ file: pidfile, resource: 'PID file', operation: 'read' }, () => Number(fs.readFileSync(pidfile, 'utf8').trim()));
        if (!Number.isSafeInteger(pid) || pid < 2 || pid !== plan.pid || !plan.started || processStamp(pid) !== plan.started) throw Error('Stale process identity');
    } else throw Error('Unknown startup-safety operation');
}

if (require.main === module) main(process.argv.slice(2)).catch(error => {
    // Structured catalogued diagnostics only; never forward exception text.
    if (process.argv[2] === 'preflight') process.stderr.write(`kaigi: ${error.startupSummary || formatDiagnostic(diagnose(error, 'runtime', 'startup helper'))}\n`);
    if (process.argv[2] === 'inspect') process.stderr.write(JSON.stringify(diagnose(error, inspectionStage, inspectionResource)));
    if (!['preflight', 'inspect'].includes(process.argv[2])) {
        const mode = process.argv[2];
        contextualize(error, { stage: ['wait', 'ready'].includes(mode) ? 'readiness' : 'runtime',
            resource: mode === 'identity' ? 'PID file' : ['wait', 'ready'].includes(mode) ? 'readiness receipt' : 'launch metadata',
            file: process.argv[3], operation: mode === 'identity' ? 'identity' : mode === 'wait' ? 'wait' : 'read' });
        process.stderr.write(`kaigi: ${formatDiagnostic(diagnose(error, 'runtime', 'startup helper'))}\n`);
    }
    process.exitCode = 1;
});
module.exports = { addressOverlaps, checkPlans, noSymlinks, signalReady, inspect };
