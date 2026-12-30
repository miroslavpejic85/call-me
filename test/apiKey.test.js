'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer } = require('./helpers/signaling');

const PUBLISHED = 'call_me_api_key_secret';
const ENDPOINTS = ['users', 'connected?user=alice', 'rooms', 'calls', 'stats'];

const get = (port, endpoint, authorization) =>
    fetch(`http://127.0.0.1:${port}/api/v1/${endpoint}`, { headers: { authorization } });

test('the REST API is refused with a missing or publicly known API key', async (t) => {
    for (const API_KEY_SECRET of [PUBLISHED, '']) {
        const port = await startServer(t, { API_KEY_SECRET });
        for (const endpoint of ENDPOINTS) {
            const res = await get(port, endpoint, PUBLISHED);
            assert.equal(res.status, 403, endpoint);
            assert.match((await res.json()).error, /Set your own API_KEY_SECRET/);
        }
    }
});

test('the REST API accepts only the configured API key', async (t) => {
    const port = await startServer(t, { API_KEY_SECRET: 'my-own-key', API_DISABLED_ENDPOINTS: '' });
    for (const endpoint of ENDPOINTS) {
        assert.equal((await get(port, endpoint, 'my-own-key')).status, 200, endpoint);
        assert.equal((await get(port, endpoint, PUBLISHED)).status, 403, endpoint);
    }
});
