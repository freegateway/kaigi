'use strict';
// Package-owned loader; administrator configuration is outside the source tree.
module.exports = require('./StartupDiagnostics').at({ stage: 'configuration', resource: 'kaigi.conf', operation: 'validate',
    file: require('node:path').join(process.env.KAIGI_CONFIG_DIR || '', 'kaigi.conf') }, () => require('./config.template'));
