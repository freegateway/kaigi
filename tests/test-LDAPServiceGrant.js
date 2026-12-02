'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createRequire } = require('node:module');
const filename = path.resolve(__dirname, '../app/src/LdapAuth.cjs');
const localRequire = createRequire(filename);
function fixture({ services = ['Other', 'Kaigi'], password = 'correct', entries, requiredService = 'Kaigi', failure } = {}) {
    const module = { exports: {} }, calls = [];
    vm.runInNewContext(fs.readFileSync(filename, 'utf8'), { module, URL, require: name => name === 'node:fs' ? {
        constants: fs.constants, openSync: () => 7, fstatSync: () => ({ isFile: () => true, uid: 0, mode: 0o600, size: 6 }),
        readFileSync: () => 'secret', closeSync() {},
    } : localRequire(name) });
    const api = module.exports;
    const values = { LDAP_ENABLED: 'true', LDAP_TRANSPORT: 'ldap-plain', LDAP_URL: 'ldap://127.0.0.1:389',
        LDAP_BIND_DN: 'cn=search,dc=example', LDAP_BIND_PASSWORD_FILE: 'secret', LDAP_USER_BASE: 'ou=staff,dc=example',
        LDAP_USER_SCOPE: 'sub', LDAP_USER_FILTER: '(&(objectClass=inetOrgPerson)(enabled=TRUE)(maildrop={username}))',
        LDAP_USERNAME_ATTRIBUTE: 'uid', LDAP_DISPLAY_NAME_ATTRIBUTE: 'cn', LDAP_GROUPS_ENABLED: 'false',
        LDAP_MEETING_MODE: 'direct', LDAP_PASSWORD_POLICY: 'false',
        ...(requiredService === undefined ? {} : { LDAP_REQUIRED_SERVICE: requiredService }) };
    const config = api.ldapConfig(values, '/config/ldap/group-meetings.json');
    const policy = new api.MeetingPolicy({ mode: 'direct' });
    policy.defaultGroups = () => { calls.push('groups'); return [{ name: 'all-employees' }]; };
    policy.resolve = () => { calls.push('meetings'); return ['all-employees']; };
    let count = 0;
    const authenticator = new api.LdapAuthenticator(config, policy, { clientFactory: () => {
        const user = count++ > 0;
        return { isBound: true, isConnected: true,
            async bind(dn, supplied) {
                calls.push(user ? 'user-bind' : 'search-bind');
                if (user) { assert.equal(dn, 'uid=alice,ou=staff,dc=example');
                    if (failure) throw failure;
                    if (supplied !== password) throw Object.assign(Error('private directory details'), { code: 49 }); }
            },
            async search(base, options) { calls.push({ base, ...options }); return { searchEntries: (entries ?? [{
                dn: 'uid=alice,ou=staff,dc=example', uid: 'alice', cn: 'Alice', ENABLEDSERVICE: services,
            }]).filter(entry => entry.enabled !== 'FALSE'), searchReferences: [] }; },
            async unbind() { calls.push(user ? 'user-unbind' : 'search-unbind'); },
        };
    } });
    return { api, values, config, calls, authenticator };
}
describe('LDAP service grant after verified password', () => {
    it('accepts a matching multivalue or scalar and preserves the configured escaped lookup', async () => {
        for (const services of [['Other', 'Kaigi'], 'Kaigi']) {
            const f = fixture({ services });
            const identity = await f.authenticator.authenticate('a*)(uid=*)', 'correct');
            assert.equal(identity.username, 'alice');
            const search = f.calls.find(x => typeof x === 'object');
            assert.equal(search.base, 'ou=staff,dc=example'); assert.equal(search.scope, 'sub');
            assert.equal(search.filter, '(&(objectClass=inetOrgPerson)(enabled=TRUE)(maildrop=a\\2a\\29\\28uid=\\2a\\29))');
            assert(search.attributes.includes('enabledService'));
            assert(!search.filter.includes('enabledService'));
            assert(f.calls.indexOf('user-bind') < f.calls.indexOf('meetings'));
        }
    });
    it('keeps a wrong password generic but denies verified accounts before group or meeting resolution', async () => {
        for (const services of [undefined, null, [], '', ['Other'], ['kaigi'], ['Kaigi-extra'], [' Kaigi'], [Buffer.from('Kaigi')]]) {
            const f = fixture({ services });
            // Explicitly remove the default for the missing-attribute case.
            if (services === undefined) {
                const missing = fixture({ entries: [{ dn: 'uid=alice,ou=staff,dc=example', uid: 'alice', cn: 'Alice' }] });
                await assert.rejects(missing.authenticator.authenticate('alice', 'correct'), e => e.code === 'SERVICE_NOT_ENABLED');
                continue;
            }
            await assert.rejects(f.authenticator.authenticate('alice', 'wrong'), e => e.code === 'INVALID_CREDENTIALS');
            assert(!f.calls.includes('groups')); assert(!f.calls.includes('meetings'));
            // Use a fresh pair of synthetic LDAP clients for the verified attempt.
            const verified = fixture({ services });
            await assert.rejects(verified.authenticator.authenticate('alice', 'correct'), e => e.code === 'SERVICE_NOT_ENABLED');
            assert(!verified.calls.includes('groups')); assert(!verified.calls.includes('meetings'));
            assert(verified.calls.includes('search-unbind')); assert(verified.calls.includes('user-unbind'));
        }
    });
    it('never reports a service denial for disabled/unknown or ambiguous search results', async () => {
        for (const entries of [[], [{ uid: 'alice', enabled: 'FALSE' }], [{ uid: 'one' }, { uid: 'two' }]]) {
            const f = fixture({ entries });
            await assert.rejects(f.authenticator.authenticate('alice', 'correct'), e => e.code === 'INVALID_CREDENTIALS');
            assert(!f.calls.includes('user-bind')); assert(!f.calls.includes('meetings'));
        }
    });
    it('retains operational failures on their existing path', async () => {
        const f = fixture({ services: [], failure: Object.assign(Error('private connection information'), { code: 'ECONNRESET' }) });
        await assert.rejects(f.authenticator.authenticate('alice', 'correct'), e => e.code === 'DIRECTORY_UNAVAILABLE' && !e.message.includes('private'));
    });
    it('preserves legacy behavior for absent and explicitly empty required-service settings', async () => {
        for (const requiredService of ['', undefined]) {
            const f = fixture({ requiredService: '', services: [] });
            if (requiredService === undefined) delete f.values.LDAP_REQUIRED_SERVICE;
            assert.equal(f.api.ldapConfig(f.values, '/config/ldap/group-meetings.json').requiredService, '');
            assert.equal((await f.authenticator.authenticate('alice', 'correct')).username, 'alice');
            assert(!f.calls.find(x => typeof x === 'object').attributes.includes('enabledService'));
        }
        const f = fixture();
        for (const value of [false, 42, 'bad\0service']) assert.throws(() => f.api.ldapConfig({ ...f.values, LDAP_REQUIRED_SERVICE: value }, '/config/ldap/group-meetings.json'));
    });
    it('returns only the service code after verification, never creating a session or bypassing login throttling', async () => {
        const source = fs.readFileSync(path.join(__dirname, '../app/src/Server.js'), 'utf8');
        const start = source.indexOf("    app.post('/auth/session/login', loginLimiter,");
        const end = source.indexOf('    // RECORDING UTILITY', start);
        assert(start >= 0 && end > start);
        const entry = { dn: 'uid=alice,ou=staff,dc=example', uid: 'administrator', cn: 'Administrator', enabledService: [] };
        for (const [password, status, expected] of [['correct', 403, { code: 'LDAP_SERVICE_NOT_ENABLED' }],
            ['wrong', 401, { message: 'unauthorized' }]]) {
            const f = fixture({ entries: [entry] });
            let handler, result, sessions = 0;
            const limiter = () => {};
            vm.runInNewContext(source.slice(start, end), { require: name => name === './LdapAuth.cjs' ? f.api : localRequire(name),
                app: { post: (route, appliedLimiter, callback) => { assert.equal(appliedLimiter, limiter); handler = callback; } },
                loginLimiter: limiter, getIP: () => '127.0.0.1', randomUUID: () => 'fixture-attempt',
                securityEvent() {}, log: { info() {}, warn() {} },
                authenticateIdentity: (name, secret) => f.authenticator.authenticate(name, secret),
                createAuthSession: () => { sessions++; throw Error('must not create a session'); },
            });
            const response = { status(code) { assert.equal(code, status); return this; }, json(value) { result = value; },
                cookie() { assert.fail('must not issue a cookie'); } };
            await handler({ body: { username: 'administrator', password } }, response);
            assert.deepEqual(JSON.parse(JSON.stringify(result)), expected);
            assert.equal(sessions, 0);
            assert(!JSON.stringify(result).includes('private'));
        }
    });
});
