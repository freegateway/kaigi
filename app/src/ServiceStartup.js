'use strict';
require('./StartupEnvironment');
const { execFileSync } = require('node:child_process');

function dropPrivileges(user, group) {
    const { at } = require('./StartupDiagnostics');
    if (!/^[a-z_][a-z0-9_-]*[$]?$/.test(user || '') || !/^[a-z_][a-z0-9_-]*[$]?$/.test(group || '')) throw Error('Invalid service identity');
    const options = { encoding: 'utf8', timeout: 1000, stdio: ['ignore', 'pipe', 'pipe'] };
    const uid = at({ stage: 'account', resource: 'service account', account: user, reason: 'account_user', operation: 'lookup' },
        () => Number(execFileSync('/usr/bin/id', ['-u', user], options).trim()));
    const gid = at({ stage: 'account', resource: 'service account', account: group, reason: 'account_group', operation: 'lookup' },
        () => Number(execFileSync('/usr/bin/getent', ['group', group], options).trim().split(':')[2]));
    if (!Number.isSafeInteger(uid) || uid <= 0 || !Number.isSafeInteger(gid) || gid <= 0) throw Error('Service identity must be unprivileged');
    at({ stage: 'account', resource: 'service account', account: user, uid, gid, reason: 'privilege', operation: 'drop privileges' }, () => {
        process.initgroups(user, gid);
        process.setgid(gid);
        process.setuid(uid);
    });
    if (process.getuid() !== uid || process.getgid() !== gid) throw Error('Privilege drop failed');
}

function start() {
    if (process.getuid?.() !== 0) throw Error('Service bootstrap requires root');
    const { at } = require('./StartupDiagnostics');
    const config = at({ stage: 'configuration', resource: 'kaigi.conf',
        file: require('node:path').join(process.env.KAIGI_CONFIG_DIR || '', 'kaigi.conf'), operation: 'validate' }, () => require('./config'));
    if (config.security?.ldap?.enabled) require('./LdapAuth.cjs').initializeBindSecret(config.security.ldap);
    dropPrivileges(process.env.KAIGI_RUN_USER, process.env.KAIGI_RUN_GROUP);
    delete process.env.KAIGI_RUN_USER;
    delete process.env.KAIGI_RUN_GROUP;
    // Same process and module cache: secrets never pass through argv or files.
    require('./Server');
}

if (require.main === module) {
    try { start(); }
    catch (error) {
        const { diagnose, formatDiagnostic } = require('./StartupDiagnostics');
        const instance = /^[a-z][a-z0-9_]{0,31}$/.test(process.env.KAIGI_INSTANCE || '') ? `Instance ${process.env.KAIGI_INSTANCE}: ` : '';
        console.error(`kaigi: ${instance}${formatDiagnostic(diagnose(error, 'configuration', 'kaigi.conf')) || 'privileged service initialization failed; inspect the service account and instance configuration'}`);
        process.exitCode = 1;
    }
}
module.exports = { dropPrivileges };
