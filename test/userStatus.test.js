'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer, connect, signIn } = require('./helpers/signaling');

// Wait for the user list where `name` has the given status
async function waitForStatus(client, name, status) {
    while ((await client.waitFor('users')).statuses[name] !== status);
}

async function startCall(caller, callee, callerName, calleeName) {
    caller.send({ type: 'offerAccept', from: callerName, to: calleeName });
    callee.send({ ...(await callee.waitFor('offerAccept')), type: 'offerCreate' });
    await caller.waitFor('offerCreate');
    caller.send({ type: 'offer', name: calleeName, offer: { type: 'offer', sdp: 'v=0' } });
    await callee.waitFor('offer');
    callee.send({ type: 'answer', name: callerName, answer: {} });
    await caller.waitFor('answer');
}

test('user status', async (t) => {
    const port = await startServer(t);

    await t.test('the room sees the status set at sign-in and its changes', async () => {
        const alice = await signIn(port, 'alice', 'changes');
        const bob = await connect(port);
        bob.send({ type: 'signIn', name: 'bob', room: 'changes', status: 'away' });
        await waitForStatus(alice, 'bob', 'away');

        bob.send({ type: 'userStatus', status: 'dnd' });
        await waitForStatus(alice, 'bob', 'dnd');
    });

    await t.test('unknown statuses are ignored', async () => {
        const alice = await signIn(port, 'alice', 'invalid');
        const bob = await connect(port);
        bob.send({ type: 'signIn', name: 'bob', room: 'invalid', status: '<b>hi</b>' });
        await waitForStatus(alice, 'bob', 'available');

        for (const status of ['in-call', '<b>hi</b>', { a: 1 }, null]) bob.send({ type: 'userStatus', status });
        bob.send({ type: 'userStatus', status: 'away' });
        assert.equal((await alice.waitFor('users')).statuses.bob, 'away');
    });

    await t.test('do not disturb rejects calls without ringing, but not chat', async () => {
        const alice = await signIn(port, 'alice', 'dnd');
        const bob = await signIn(port, 'bob', 'dnd');
        bob.send({ type: 'userStatus', status: 'dnd' });
        await waitForStatus(alice, 'bob', 'dnd');

        alice.send({ type: 'offerAccept', from: 'alice', to: 'bob' });
        const busy = await alice.waitFor('offerBusy');
        assert.deepEqual([busy.from, busy.reason], ['bob', 'dnd']);

        alice.send({ type: 'privateChat', to: 'bob', text: 'hello' });
        await bob.waitFor('privateChat');
        assert.equal(bob.has('offerAccept'), false);

        // The user can still call the others
        await startCall(bob, alice, 'bob', 'alice');
    });

    await t.test('a call shows as in-call, then the chosen status comes back', async () => {
        const alice = await signIn(port, 'alice', 'calls');
        const bob = await signIn(port, 'bob', 'calls');
        const carol = await signIn(port, 'carol', 'calls');
        bob.send({ type: 'userStatus', status: 'away' });
        await waitForStatus(carol, 'bob', 'away');

        await startCall(alice, bob, 'alice', 'bob');
        const { statuses } = await carol.waitFor('users');
        assert.deepEqual(statuses, { alice: 'in-call', bob: 'in-call', carol: 'available' });

        alice.send({ type: 'leave', name: 'bob' });
        assert.deepEqual((await carol.waitFor('users')).statuses, {
            alice: 'available',
            bob: 'away',
            carol: 'available',
        });
    });
});
