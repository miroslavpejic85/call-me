'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer, connect, signIn } = require('./helpers/signaling');

test('a taken username is reported and can be retried on the same connection', async (t) => {
    const port = await startServer(t);
    const alice = await signIn(port, 'alice', 'room');
    const other = await connect(port);

    other.send({ type: 'signIn', name: 'alice', room: 'room' });
    const rejected = await other.waitFor('signIn');
    assert.equal(rejected.success, false);
    assert.equal(rejected.reason, 'usernameInUse');

    other.send({ type: 'signIn', name: 'alice2', room: 'room' });
    assert.equal((await other.waitFor('signIn')).success, true);

    alice.close();
    other.close();
});
