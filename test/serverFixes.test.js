'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer, connect, signIn } = require('./helpers/signaling');

const API_KEY = 'test-api-key-secret';

function connectWithPassword(port, password) {
    return new Promise((resolve, reject) => {
        const ws = new WebSocket(`ws://127.0.0.1:${port}/socket.io/?EIO=4&transport=websocket`);
        const waiters = new Set();
        const received = [];

        const client = {
            send: (message) => ws.send(`42${JSON.stringify(['message', message])}`),
            close: () => ws.close(),
            waitFor: (type) =>
                new Promise((resolveMessage, rejectMessage) => {
                    const waiter = { check, fail };
                    const timer = setTimeout(() => fail(new Error(`timed out waiting for "${type}"`)), 5000);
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
            if (data.startsWith('0')) ws.send(`40${JSON.stringify({ password })}`);
            else if (data.startsWith('40')) resolve(client);
            else if (data === '2') ws.send('3');
            else if (data.startsWith('42')) {
                received.push(JSON.parse(data.slice(2))[1]);
                waiters.forEach((waiter) => waiter.check());
            }
        };
    });
}

test('API_DISABLED_ENDPOINTS=connected blocks GET /api/v1/connected', async (t) => {
    const port = await startServer(t, {
        API_KEY_SECRET: API_KEY,
        API_DISABLED_ENDPOINTS: 'connected',
    });

    const res = await fetch(`http://127.0.0.1:${port}/api/v1/connected?user=alice`, {
        headers: { authorization: API_KEY },
    });
    assert.equal(res.status, 403);
    assert.equal((await res.json()).error, 'Endpoint disabled by admin');
});

test('GET /api/v1/connected URL-encodes user, call, and password parameters', async (t) => {
    const hostPassword = 'p&w#1+2';
    const port = await startServer(t, {
        API_KEY_SECRET: API_KEY,
        API_DISABLED_ENDPOINTS: '',
        HOST_PASSWORD_ENABLED: 'true',
        HOST_PASSWORD: hostPassword,
    });

    const callee = await connectWithPassword(port, hostPassword);
    callee.send({ type: 'signIn', name: 'bob@team', room: 'support' });
    assert.equal((await callee.waitFor('signIn')).success, true);

    const res = await fetch(`http://127.0.0.1:${port}/api/v1/connected?user=a%26b&room=support`, {
        headers: { authorization: API_KEY },
    });
    assert.equal(res.status, 200);
    const { connected } = await res.json();
    assert.equal(connected.length, 1);

    const parsed = new URL(connected[0]);
    assert.equal(parsed.pathname, '/join');
    assert.equal(parsed.searchParams.get('user'), 'a&b');
    assert.equal(parsed.searchParams.get('call'), 'bob@team');
    assert.equal(parsed.searchParams.get('room'), 'support');
    assert.equal(parsed.searchParams.get('password'), hostPassword);

    callee.close();
});

test('SOCKET_MAX_CONNECTIONS_PER_IP=0 allows more than 20 concurrent connections', async (t) => {
    const port = await startServer(t, { SOCKET_MAX_CONNECTIONS_PER_IP: '0' });
    const clients = [];
    try {
        for (let i = 0; i < 22; i++) {
            const client = await connect(port);
            clients.push(client);
            await client.waitFor('ping');
        }
        assert.equal(clients.length, 22);
    } finally {
        clients.forEach((c) => c.close());
    }
});

test('SOCKET_RATE_LIMIT_MAX=0 disables socket message rate limiting', async (t) => {
    const port = await startServer(t, {
        RATE_LIMIT_ENABLED: 'true',
        RATE_LIMIT_MAX: '500',
        SOCKET_RATE_LIMIT_MAX: '0',
    });

    const alice = await signIn(port, 'alice', 'unlimited');
    const bob = await signIn(port, 'bob', 'unlimited');

    for (let i = 0; i < 110; i++) {
        alice.send({ type: 'pong', message: i });
    }
    alice.send({ type: 'chat', text: 'after-110' });
    assert.equal((await bob.waitFor('chat')).text, 'after-110');
    assert.equal(alice.has('error'), false);

    alice.close();
    bob.close();
});

test('POST endpoints handle missing request body without HTTP 500', async (t) => {
    const port = await startServer(t, {
        HOST_PASSWORD_ENABLED: 'true',
        HOST_PASSWORD: 'secret-password',
    });

    const pwRes = await fetch(`http://127.0.0.1:${port}/api/hostPasswordValidate`, { method: 'POST' });
    assert.equal(pwRes.status, 200);
    assert.deepEqual(await pwRes.json(), { success: false });

    const pushRes = await fetch(`http://127.0.0.1:${port}/api/v1/pushSubscription`, { method: 'POST' });
    assert.equal(pushRes.status, 400);
    assert.deepEqual(await pushRes.json(), { error: 'Invalid subscription' });
});

test('room chat validates text type, drops blank messages, trims, and caps length at 5000', async (t) => {
    const port = await startServer(t);
    const alice = await signIn(port, 'alice', 'chatroom');
    const bob = await signIn(port, 'bob', 'chatroom');

    alice.send({ type: 'chat', text: 12345 });
    alice.send({ type: 'chat', text: '   ' });
    alice.send({ type: 'chat', text: '  hello  ' });

    const first = await bob.waitFor('chat');
    assert.equal(first.text, 'hello');

    alice.send({ type: 'chat', text: 'x'.repeat(5500) });
    const longMsg = await bob.waitFor('chat');
    assert.equal(longMsg.text.length, 5000);

    alice.close();
    bob.close();
});
