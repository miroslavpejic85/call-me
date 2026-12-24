'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer, connect, signIn } = require('./helpers/signaling');

// Cannot be converted to a string: `${UNPRINTABLE}` throws a TypeError.
const UNPRINTABLE = { toString: 1, valueOf: 1 };

test('malformed socket messages do not stop the server', async (t) => {
    const port = await startServer(t);

    const messages = [
        { type: UNPRINTABLE },
        { type: 'signIn', name: UNPRINTABLE },
        { type: 'leave', name: UNPRINTABLE },
        { type: 'offer', name: UNPRINTABLE },
        { type: 'candidate', name: UNPRINTABLE },
        { type: 'offerAccept', to: UNPRINTABLE },
        { type: 'offerCreate', from: UNPRINTABLE },
        { type: 'offerDecline', from: 'bob', name: UNPRINTABLE },
        { type: 'offerBusy', from: 'bob', name: UNPRINTABLE },
    ];

    for (const message of messages) {
        await t.test(JSON.stringify(message), async () => {
            const client = await connect(port);
            client.send(message);
            client.send({ type: 'signIn', name: '<b>' });
            assert.equal((await client.waitFor('signIn')).success, false);
            client.close();
        });
    }

    await t.test('payload nested too deeply to be relayed', async () => {
        const alice = await signIn(port, 'alice', 'nested');
        const bob = await signIn(port, 'bob', 'nested');
        const depth = 100000;
        alice.sendRaw(`{"type":"chat","text":${'['.repeat(depth)}${']'.repeat(depth)}}`);
        alice.send({ type: 'chat', text: 'still here' });
        assert.equal((await bob.waitFor('chat')).text, 'still here');
        alice.close();
        bob.close();
    });

    await t.test('push notification for a room that cannot be URL-encoded', async () => {
        const room = 'room\ud800';
        const callee = await signIn(port, 'callee', room);
        callee.send({
            type: 'pushSubscription',
            subscription: { endpoint: 'https://fcm.googleapis.com/fcm/send/token' },
        });
        const caller = await signIn(port, 'caller', room);
        await caller.waitFor('users');
        callee.close();
        await caller.waitFor('users');

        caller.send({ type: 'offerAccept', from: 'caller', to: 'callee' });
        assert.equal((await caller.waitFor('notfound')).username, 'callee');
        caller.close();
    });
});

test('a username must be a string', async (t) => {
    const port = await startServer(t);
    const client = await connect(port);

    client.send({ type: 'signIn' });
    assert.equal((await client.waitFor('signIn')).success, false);

    client.send({ type: 'signIn', name: ['alice'] });
    client.send({ type: 'signIn', name: 'alice' });
    assert.equal((await client.waitFor('signIn')).success, true);
    assert.deepEqual((await client.waitFor('users')).users, ['alice']);
    client.close();
});
