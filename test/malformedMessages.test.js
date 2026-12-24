'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const net = require('node:net');
const path = require('node:path');
const { spawn } = require('node:child_process');
const webpush = require('web-push');

const SERVER = path.join(__dirname, '../app/server.js');
const TIMEOUT_MS = 5000;

// Cannot be converted to a string: `${UNPRINTABLE}` throws a TypeError.
const UNPRINTABLE = { toString: 1, valueOf: 1 };

function getFreePort() {
    return new Promise((resolve, reject) => {
        const probe = net.createServer();
        probe.once('error', reject);
        probe.listen(0, () => {
            const { port } = probe.address();
            probe.close(() => resolve(port));
        });
    });
}

async function startServer(t) {
    const port = await getFreePort();
    const vapid = webpush.generateVAPIDKeys();
    const child = spawn(process.execPath, [SERVER], {
        stdio: 'ignore',
        env: {
            ...process.env,
            PORT: String(port),
            HOST_PASSWORD_ENABLED: 'false',
            NGROK_ENABLED: 'false',
            SENTRY_ENABLED: 'false',
            WEBHOOK_ENABLED: 'false',
            RATE_LIMIT_ENABLED: 'false',
            PUSH_ENABLED: 'true',
            PUSH_VAPID_PUBLIC_KEY: vapid.publicKey,
            PUSH_VAPID_PRIVATE_KEY: vapid.privateKey,
            PUSH_VAPID_EMAIL: 'mailto:test@example.com',
        },
    });
    t.after(() => child.kill());

    const deadline = Date.now() + 15000;
    while (Date.now() < deadline) {
        assert.equal(child.exitCode, null, 'server exited during startup');
        try {
            await fetch(`http://127.0.0.1:${port}/`);
            return port;
        } catch {
            await new Promise((resolve) => setTimeout(resolve, 100));
        }
    }
    throw new Error('server did not start in time');
}

// Minimal Socket.IO client speaking the raw protocol over a WebSocket.
function connect(port) {
    return new Promise((resolve, reject) => {
        const ws = new WebSocket(`ws://127.0.0.1:${port}/socket.io/?EIO=4&transport=websocket`);
        const received = [];
        const waiters = new Set();

        const client = {
            send: (message) => ws.send(`42${JSON.stringify(['message', message])}`),
            sendRaw: (json) => ws.send(`42["message",${json}]`),
            close: () => ws.close(),
            waitFor: (type) =>
                new Promise((resolveMessage, rejectMessage) => {
                    const waiter = { check, fail };
                    const timer = setTimeout(() => fail(new Error(`timed out waiting for "${type}"`)), TIMEOUT_MS);
                    function finish() {
                        clearTimeout(timer);
                        waiters.delete(waiter);
                    }
                    function fail(err) {
                        finish();
                        rejectMessage(err);
                    }
                    function check() {
                        const index = received.findIndex((message) => message.type === type);
                        if (index === -1) return;
                        finish();
                        resolveMessage(received.splice(index, 1)[0]);
                    }
                    waiters.add(waiter);
                    check();
                }),
        };

        ws.onerror = () => reject(new Error('WebSocket connection failed'));
        ws.onclose = () => waiters.forEach((waiter) => waiter.fail(new Error('connection closed by server')));
        ws.onmessage = ({ data }) => {
            if (data.startsWith('0')) ws.send('40');
            else if (data.startsWith('40')) resolve(client);
            else if (data === '2') ws.send('3');
            else if (data.startsWith('42')) {
                received.push(JSON.parse(data.slice(2))[1]);
                waiters.forEach((waiter) => waiter.check());
            }
        };
    });
}

async function signIn(port, name, room) {
    const client = await connect(port);
    client.send({ type: 'signIn', name, room });
    assert.equal((await client.waitFor('signIn')).success, true);
    return client;
}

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
