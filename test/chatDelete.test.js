'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer, signIn } = require('./helpers/signaling');

test('chat messages can only be deleted by their sender', async (t) => {
    const port = await startServer(t);
    const alice = await signIn(port, 'alice', 'delete');
    const bob = await signIn(port, 'bob', 'delete');
    const carol = await signIn(port, 'carol', 'delete');
    const otherBob = await signIn(port, 'bob', 'other');

    await t.test('public delete reaches the room, attributed to the real sender', async () => {
        alice.send({ type: 'chat', id: 'm-1', text: 'hello' });
        assert.equal((await bob.waitFor('chat')).id, 'm-1');

        alice.send({ type: 'chatDelete', id: 'm-1', from: 'carol' });
        const expected = { type: 'chatDelete', id: 'm-1', from: 'alice' };
        assert.deepEqual(await bob.waitFor('chatDelete'), expected);
        assert.deepEqual(await carol.waitFor('chatDelete'), expected);
    });

    await t.test('private delete and clear reach only the peer, attributed to the real sender', async () => {
        alice.send({ type: 'privateChat', id: 'p-1', to: 'bob', text: 'secret' });
        assert.equal((await bob.waitFor('privateChat')).id, 'p-1');

        alice.send({ type: 'privateChatDelete', id: 'p-1', to: 'bob', from: 'carol' });
        assert.deepEqual(await bob.waitFor('privateChatDelete'), {
            type: 'privateChatDelete',
            id: 'p-1',
            from: 'alice',
        });

        alice.send({ type: 'privateChatClear', to: 'bob', from: 'carol' });
        assert.deepEqual(await bob.waitFor('privateChatClear'), { type: 'privateChatClear', from: 'alice' });

        alice.send({ type: 'privateChatClear', to: 'nobody' });
        assert.equal((await alice.waitFor('privateChatFailed')).to, 'nobody');
    });

    await t.test('malformed ids are not relayed', async () => {
        alice.send({ type: 'chatDelete', id: { nested: true } });
        alice.send({ type: 'privateChatDelete', id: 'x'.repeat(65), to: 'bob' });
        alice.send({ type: 'chat', id: ['bad'], text: 'sync' });
        const message = await bob.waitFor('chat');
        assert.equal(message.text, 'sync');
        assert.equal('id' in message, false);
        assert.equal(bob.has('chatDelete') || bob.has('privateChatDelete'), false);
    });

    assert.equal(
        ['chatDelete', 'privateChatDelete', 'privateChatClear'].some((type) => otherBob.has(type)),
        false
    );
    assert.equal(carol.has('privateChatDelete') || carol.has('privateChatClear'), false);

    [alice, bob, carol, otherBob].forEach((client) => client.close());
});
