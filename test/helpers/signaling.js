'use strict';

const assert = require('node:assert/strict');
const net = require('node:net');
const path = require('node:path');
const { spawn } = require('node:child_process');
const webpush = require('web-push');

const SERVER = path.join(__dirname, '../../app/server.js');
const TIMEOUT_MS = 5000;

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

async function startServer(t, env = {}) {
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
            ...env,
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
            disconnect: () => ws.send('41'),
            has: (type) => received.some((message) => message.type === type),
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

module.exports = { startServer, connect, signIn };
