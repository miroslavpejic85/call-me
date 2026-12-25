'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer, connect, signIn } = require('./helpers/signaling');

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function reSignIn(port, name, room, fields) {
    const client = await connect(port);
    client.send({ type: 'signIn', name, room, ...fields });
    const response = await client.waitFor('signIn');
    return { client, response };
}

async function startCall(port, room) {
    const alice = await signIn(port, 'alice', room);
    const { client: bob, response } = await reSignIn(port, 'bob', room);
    alice.send({ type: 'offerAccept', from: 'alice', to: 'bob' });
    bob.send({ ...(await bob.waitFor('offerAccept')), type: 'offerCreate' });
    await alice.waitFor('offerCreate');
    alice.send({ type: 'offer', name: 'bob', offer: {} });
    await bob.waitFor('offer');
    bob.send({ type: 'answer', name: 'alice', answer: {} });
    await alice.waitFor('answer');
    return { alice, bob, sessionToken: response.sessionToken };
}

async function waitUntilGone(client, name) {
    while ((await client.waitFor('users')).users.includes(name));
}

test('disconnect during a call', async (t) => {
    const port = await startServer(t);

    await t.test('the peer is told when a dropped user does not come back', async () => {
        const { alice, bob } = await startCall(port, 'dropped');
        bob.close();
        assert.equal((await alice.waitFor('leave')).name, 'bob');
    });

    await t.test('an explicit disconnect ends the call without waiting', async () => {
        const { alice, bob } = await startCall(port, 'closed');
        const start = Date.now();
        bob.disconnect();
        await alice.waitFor('leave');
        assert.ok(Date.now() - start < 1000);
    });

    await t.test('the call survives when the same client reconnects', async () => {
        const { alice, bob, sessionToken } = await startCall(port, 'resumed');
        bob.close();
        await waitUntilGone(alice, 'bob');
        const { client } = await reSignIn(port, 'bob', 'resumed', { sessionToken, inCall: true });
        await wait(3500);
        assert.equal(alice.has('leave'), false);
        client.send({ type: 'leave', name: 'alice' });
        await alice.waitFor('leave');
    });

    await t.test('a new client with the same name ends the old call at once', async () => {
        const { alice, bob } = await startCall(port, 'rejoined');
        bob.close();
        await waitUntilGone(alice, 'bob');
        const start = Date.now();
        await reSignIn(port, 'bob', 'rejoined', { sessionToken: 'guess', inCall: true });
        await alice.waitFor('leave');
        assert.ok(Date.now() - start < 1000);
    });

    await t.test('a reconnecting client replaces its stale connection', async () => {
        const { alice, bob, sessionToken } = await startCall(port, 'stale');
        const stranger = await reSignIn(port, 'bob', 'stale', { sessionToken: 'guess', inCall: true });
        assert.equal(stranger.response.reason, 'usernameInUse');

        const { client, response } = await reSignIn(port, 'bob', 'stale', { sessionToken, inCall: true });
        assert.equal(response.success, true);
        bob.close();
        client.send({ type: 'candidate', name: 'alice', candidate: {} });
        await alice.waitFor('candidate');
        alice.send({ type: 'chat', text: 'still here' });
        await client.waitFor('chat');
        assert.equal(alice.has('leave'), false);
    });

    await t.test('a call still ringing is cancelled', async () => {
        const alice = await signIn(port, 'alice', 'ringing');
        const bob = await signIn(port, 'bob', 'ringing');
        alice.send({ type: 'offerAccept', from: 'alice', to: 'bob' });
        await bob.waitFor('offerAccept');
        alice.close();
        assert.equal((await bob.waitFor('leave')).name, 'alice');
    });
});
