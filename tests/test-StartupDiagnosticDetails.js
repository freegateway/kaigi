'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const sinon = require('sinon');
const diagnostics = require('../app/src/StartupDiagnostics');
const helper = path.resolve(__dirname, '../app/src/StartupSafety.js');
const render = error => diagnostics.formatDiagnostic(JSON.parse(JSON.stringify(diagnostics.diagnose(error, 'configuration', 'kaigi.conf'))));

describe('startup diagnostic resource details', function () {
    this.timeout(15000);
    let root, config, state;
    beforeEach(() => {
        root = fs.mkdtempSync(path.join(os.tmpdir(), 'kaigi-details-'));
        config = path.join(root, 'freegateway'); state = path.join(root, 'state');
        fs.mkdirSync(config); fs.mkdirSync(state);
        fs.writeFileSync(path.join(config, 'kaigi.conf'), 'WEB_MODE=proxy\nWEB_URL=https://example.invalid\nMEDIA_MIN_PORT=40000\nMEDIA_MAX_PORT=40100\nMEDIA_ANNOUNCED_IP=127.0.0.1\n');
        fs.writeFileSync(path.join(config, 'users'), 'alice|private-password|Alice|["meeting"]\n', { mode: 0o600 });
    });
    afterEach(() => { sinon.restore(); fs.rmSync(root, { recursive: true, force: true }); });
    function inspect(directory = config, user = os.userInfo().username) {
        const r = spawnSync(process.execPath, [helper, 'inspect', 'freegateway', directory, state, user, String(os.userInfo().gid)], {
            encoding: 'utf8', env: { PATH: process.env.PATH, KAIGI_INSTANCE: 'freegateway', KAIGI_CONFIG_DIR: directory, KAIGI_STATE_DIR: state },
        });
        assert.notEqual(r.status, 0, r.stdout);
        const text = diagnostics.formatDiagnostic(JSON.parse(r.stderr));
        assert(!text.includes('private-password'));
        assert(!text.includes('do-not-print'));
        return text;
    }
    it('identifies the missing main configuration and missing parent separately, including attempted and failing paths', () => {
        fs.unlinkSync(path.join(config, 'kaigi.conf'));
        let text = inspect();
        assert.match(text, /file is missing/); assert(text.includes(path.join(config, 'kaigi.conf'))); assert.match(text, /KAIGI_CONFIG_DIR/);
        const directory = path.join(root, 'missing-parent', 'freegateway');
        text = inspect(directory);
        assert.match(text, /parent directory is missing/); assert(text.includes(path.join(directory, 'kaigi.conf')));
        assert(text.includes(path.join(root, 'missing-parent')));
    });
    it('distinguishes a dangling directory alias from a non-directory parent', () => {
        const alias = path.join(root, 'alias'); fs.symlinkSync(path.join(root, 'absent'), alias);
        assert.match(inspect(alias), /symbolic link target is missing/);
        fs.unlinkSync(alias); fs.writeFileSync(alias, 'do-not-print');
        assert.match(inspect(alias), /parent component is not a directory/);
    });
    it('identifies users-file ownership/mode failures and malformed grant entries without printing entries', () => {
        const filename = path.join(config, 'users'); fs.chmodSync(filename, 0o666);
        let text = inspect(); assert(text.includes(filename)); assert.match(text, /UID \d+.*mode 0666/);
        fs.chmodSync(filename, 0o600); fs.writeFileSync(filename, 'alice|private-password|Alice|do-not-print\n');
        text = inspect(); assert.match(text, /invalid local account meeting grants/); assert.match(text, /entry 1/); assert(text.includes(filename));
    });
    it('names optional JSON resources and rejects duplicate keys without disclosing their values', () => {
        let filename = path.join(config, 'meeting-properties.json');
        fs.writeFileSync(filename, '{"do-not-print":{},"do-not-print":{}}');
        let text = inspect(); assert(text.includes(filename)); assert.match(text, /duplicate JSON/);
        fs.unlinkSync(filename); filename = path.join(config, 'site-translations.json');
        fs.writeFileSync(filename, 'do-not-print');
        text = inspect(); assert(text.includes(filename)); assert.match(text, /invalid JSON/);
    });
    it('reports the account operation and identity when an instance user cannot be resolved', () => {
        const text = inspect(config, 'kaigi_missing_account_64938');
        assert.match(text, /service user cannot be resolved/); assert.match(text, /kaigi_missing_account_64938/); assert.match(text, /operation lookup/);
    });
    it('keeps access denied distinct from optional absence and names the denied configuration file', () => {
        const filename = path.join(config, 'optional.conf');
        const read = fs.readFileSync;
        sinon.stub(fs, 'readFileSync').callsFake((file, ...args) => {
            if (file === filename) throw Object.assign(Error('do-not-print'), { code: 'EACCES' });
            return read.call(fs, file, ...args);
        });
        assert.throws(() => require('../app/src/ConfigFile').loadConfigFile(filename, false), error => {
            const text = render(error); assert.match(text, /access denied/); assert(text.includes(filename)); assert.match(text, /EACCES/); return true;
        });
    });
    it('reports the setting for DNS failure while discarding resolver messages and hostname credentials', async () => {
        const config = { server: { listen: {} }, mediasoup: { webRtcTransport: { listenInfos: [{ ip: '0.0.0.0' }] } } };
        await assert.rejects(require('../app/src/NetworkConfig').configureFreeBSDNetwork(config, {
            environment: { WEB_LISTEN_HOST: 'do-not-print' }, lookup: async () => { throw Object.assign(Error('private-password'), { code: 'ENOTFOUND' }); },
        }), error => {
            const text = render(error); assert.match(text, /WEB_LISTEN_HOST.*hostname resolution failed/); assert.match(text, /ENOTFOUND/);
            assert(!/do-not-print|private-password/.test(text)); return true;
        });
    });
    it('reports readiness/metadata parse and filesystem failures without printing JSON fragments or nonces', () => {
        const filename = path.join(root, 'ready.json'), pidfile = path.join(root, 'pid');
        fs.writeFileSync(filename, '{"nonce":"do-not-print" invalid');
        const r = spawnSync(process.execPath, [helper, 'ready', filename, pidfile, 'private-password'], { encoding: 'utf8' });
        assert.notEqual(r.status, 0); assert.match(r.stderr, /readiness receipt.*invalid JSON/); assert(r.stderr.includes(filename));
        assert(!/do-not-print|private-password/.test(r.stderr));
        const missing = path.join(root, 'missing-plan');
        const plan = spawnSync(process.execPath, [helper, 'save-plan', missing, 'freegateway', path.join(root, 'out')], { encoding: 'utf8' });
        assert.notEqual(plan.status, 0); assert(plan.stderr.includes(missing)); assert.match(plan.stderr, /launch metadata.*file is missing/);
    });
    it('rejects forged or oversized fields at the inspector boundary', () => {
        const d = { stage: 'configuration', resource: 'kaigi.conf', reason: 'missing', file: '/tmp/forged\nline',
            component: '/tmp/' + 'x'.repeat(4096), operation: 'do-not-print', systemCode: 'secret-code', account: 'user\nforged' };
        const text = diagnostics.formatDiagnostic(d);
        assert(!/forged|do-not-print|secret-code/.test(text)); assert(text.length < 500);
        assert.equal(diagnostics.formatDiagnostic({ stage: 'paths', resource: 'kaigi.conf' }), null);
    });
    it('gives corrective guidance for filesystem, socket, TLS and native-worker failures without forwarding exception data', () => {
        for (const [code, expected] of [['ENOSPC', /space or inodes/], ['EROFS', /read-only/], ['EMFILE', /open-file limit/],
            ['EADDRINUSE', /already in use/], ['EADDRNOTAVAIL', /not assigned/], ['ERR_OSSL_X509_KEY_VALUES_MISMATCH', /do not match/]]) {
            const error = diagnostics.contextualize(Object.assign(Error('private-password'), { code }),
                { stage: 'listener', resource: 'web listener', file: path.join(root, 'listener'), operation: 'listen', address: '127.0.0.1', port: 7443 });
            const text = render(error); assert.match(text, expected); assert(!text.includes('private-password'));
            assert.match(text, /address 127\.0\.0\.1; port 7443/);
        }
        const missing = render(Object.assign(Error("Cannot find module 'ldapts'"), { code: 'MODULE_NOT_FOUND' }));
        assert.match(missing, /module "ldapts"/);
        const unknown = render(Object.assign(Error("Cannot find module 'private-password'"), { code: 'MODULE_NOT_FOUND' }));
        assert(!unknown.includes('private-password'));
    });
});
