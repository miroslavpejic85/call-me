'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const Logs = require('../app/logs');

const ROOT_DIR = path.join(__dirname, '..');
const ANSI_PATTERN = /\u001b\[[0-9;]*m/;

test('getFormatTime formats milliseconds, seconds, minutes, and hours without ANSI codes', () => {
    const logger = new Logs('test');

    assert.equal(logger.getFormatTime(500), '+500ms');
    assert.equal(logger.getFormatTime(5000), '+5s');
    assert.equal(logger.getFormatTime(120000), '+2m');
    assert.equal(logger.getFormatTime(3600000), '+1h');
    // Previously formatted as +30m due to (3, 6e6) comma operator typo
    assert.equal(logger.getFormatTime(5400000), '+1h');
    assert.equal(logger.getFormatTime(7200000), '+2h');
});

test('JSON logs contain no ANSI escape codes in app or elapsed fields', () => {
    const script = `
        const Logs = require('./app/logs');
        const log = new Logs('json-test');
        log.debug('debug msg', { k: 1 });
        log.log('log msg');
        log.info('info msg');
        log.warn('warn msg');
        log.error('error msg');
    `;

    const stdout = execFileSync(process.execPath, ['-e', script], {
        cwd: ROOT_DIR,
        env: {
            ...process.env,
            LOGS_JSON: 'true',
            LOGS_JSON_PRETTY: 'false',
            LOGS_DEBUG: 'true',
            SENTRY_ENABLED: 'false',
        },
        encoding: 'utf8',
    });

    const lines = stdout.trim().split(/\r?\n/);
    assert.equal(lines.length, 5);

    for (const line of lines) {
        const entry = JSON.parse(line);
        assert.equal(entry.app, 'json-test');
        assert.equal(ANSI_PATTERN.test(entry.app), false, `ANSI sequence found in app: ${entry.app}`);
        if (entry.level === 'debug') {
            assert.match(entry.elapsed, /^\+\d+(ms|s|m|h)$/);
            assert.equal(ANSI_PATTERN.test(entry.elapsed), false, `ANSI sequence found in elapsed: ${entry.elapsed}`);
        }
    }
});

test('warn and error write to console.warn and console.error in text mode', () => {
    const logger = new Logs('stream-test');
    const origWarn = console.warn;
    const origError = console.error;
    const origInfo = console.info;

    const calls = { warn: 0, error: 0, info: 0 };
    console.warn = () => calls.warn++;
    console.error = () => calls.error++;
    console.info = () => calls.info++;

    try {
        logger.warn('warning message');
        logger.error('error message');
    } finally {
        console.warn = origWarn;
        console.error = origError;
        console.info = origInfo;
    }

    assert.equal(calls.warn, 1);
    assert.equal(calls.error, 1);
    assert.equal(calls.info, 0);
});
