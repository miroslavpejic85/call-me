'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { startServer, signIn } = require('./helpers/signaling');

const TURN = {
    TURN_SERVER_ENABLED: 'true',
    TURN_SERVER_URL: 'turn:turn.example.com:3478',
    TURN_SERVER_USERNAME: 'user',
    TURN_SERVER_CREDENTIAL: 'pass',
};

// The ICE servers each side gets when a call starts, users may have signed in long before
async function getCallIceServers(port) {
    const alice = await signIn(port, 'alice', 'ice');
    const bob = await signIn(port, 'bob', 'ice');
    const spoofed = [{ urls: 'turn:evil' }];

    alice.send({ type: 'offerAccept', from: 'alice', to: 'bob' });
    const invitation = await bob.waitFor('offerAccept');
    bob.send({ ...invitation, type: 'offerCreate', iceServers: spoofed });
    const caller = (await alice.waitFor('offerCreate')).iceServers;
    alice.send({ type: 'offer', name: 'bob', offer: {}, iceServers: spoofed });
    const callee = (await bob.waitFor('offer')).iceServers;
    alice.close();
    bob.close();
    return [caller, callee].map((iceServers) => iceServers.find(({ urls }) => urls.startsWith('turn:')));
}

test('every call gets temporary TURN credentials with a secret', async (t) => {
    const port = await startServer(t, { ...TURN, TURN_SERVER_SECRET: 'shared' });
    for (const { urls, username, credential } of await getCallIceServers(port)) {
        assert.equal(urls, TURN.TURN_SERVER_URL);
        assert.ok(Number(username) > Date.now() / 1000);
        assert.equal(credential, crypto.createHmac('sha1', 'shared').update(username).digest('base64'));
    }
});

test('every call gets the fixed TURN credentials without a secret', async (t) => {
    const port = await startServer(t, { ...TURN, TURN_SERVER_SECRET: '' });
    for (const server of await getCallIceServers(port)) {
        assert.deepEqual(server, { urls: TURN.TURN_SERVER_URL, username: 'user', credential: 'pass' });
    }
});
