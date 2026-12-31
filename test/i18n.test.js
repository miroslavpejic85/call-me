'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function loadI18n() {
    const source = fs.readFileSync(path.join(__dirname, '../public/i18n.js'), 'utf8');
    const context = {
        console,
        window: {},
        document: {
            body: {},
            title: '',
            getElementById: () => null,
            querySelectorAll: () => [],
        },
        navigator: { language: 'en-US' },
        localStorage: { getItem: () => null, setItem: () => {} },
        fetch: async () => {
            throw new Error('fetch not stubbed');
        },
        setTimeout,
        URLSearchParams,
    };
    vm.createContext(context);
    vm.runInContext(source, context);
    return context;
}

test('t() preserves special $-replacement sequences literally', () => {
    const ctx = loadI18n();
    vm.runInContext(`i18n.translations = { greeting: 'Hello __name__!' };`, ctx);

    assert.equal(ctx.t('greeting', { name: 'a$&b$$c' }), 'Hello a$&b$$c!');
    assert.equal(ctx.t('greeting', { name: "$'`$1" }), "Hello $'`$1!");
});
