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

test('every locale has the same keys and placeholders as English', () => {
    const localesDir = path.join(__dirname, '../app/locales');
    const flatten = (node, prefix = '') =>
        Object.entries(node).flatMap(([key, value]) =>
            typeof value === 'object' ? flatten(value, `${prefix}${key}.`) : [[prefix + key, value]]
        );
    const signature = (file) =>
        flatten(JSON.parse(fs.readFileSync(path.join(localesDir, file), 'utf8')))
            .map(([key, value]) => `${key} ${(value.match(/__[a-zA-Z]+__/g) || []).sort().join(' ')}`)
            .sort();

    const english = signature('en.json');
    for (const file of fs.readdirSync(localesDir)) {
        assert.deepEqual(signature(file), english, file);
    }
});
