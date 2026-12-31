'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer, signIn } = require('./helpers/signaling');

test('privateChatClear reaches only the peer, attributed to the real sender', async (t) => {
    const port = await startServer(t);
    const alice = await signIn(port, 'alice', 'clear');
    const bob = await signIn(port, 'bob', 'clear');
    const carol = await signIn(port, 'carol', 'clear');
    const otherBob = await signIn(port, 'bob', 'other');

    alice.send({ type: 'privateChatClear', to: 'bob', from: 'carol' });
    assert.deepEqual(await bob.waitFor('privateChatClear'), { type: 'privateChatClear', from: 'alice' });

    alice.send({ type: 'chat', text: 'sync' });
    await carol.waitFor('chat');
    assert.equal(carol.has('privateChatClear'), false);
    assert.equal(otherBob.has('privateChatClear'), false);

    alice.send({ type: 'privateChatClear', to: 'nobody' });
    assert.equal((await alice.waitFor('privateChatFailed')).to, 'nobody');

    [alice, bob, carol, otherBob].forEach((client) => client.close());
});
