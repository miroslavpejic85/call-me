'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer, connect, signIn } = require('./helpers/signaling');

const OFFER = { type: 'offer', sdp: 'v=0' };

// Messages are handled in order, so once this chat arrives everything `from` sent before
// it has been processed and any relayed message is already in the inbox of `to`.
async function assertNotReceived(from, to, type) {
    from.send({ type: 'chat', text: 'sync' });
    await to.waitFor('chat');
    assert.equal(to.has(type), false, `unexpected "${type}" relayed`);
}

test('call consent', async (t) => {
    const port = await startServer(t);

    await t.test('a call the callee accepted is relayed end to end', async () => {
        const alice = await signIn(port, 'alice', 'accepted');
        const bob = await signIn(port, 'bob', 'accepted');

        alice.send({ type: 'offerAccept', from: 'alice', to: 'bob' });
        const invitation = await bob.waitFor('offerAccept');
        bob.send({ ...invitation, type: 'offerCreate' });
        assert.equal((await alice.waitFor('offerCreate')).to, 'bob');

        alice.send({ type: 'offer', name: 'bob', offer: OFFER });
        assert.equal((await bob.waitFor('offer')).name, 'alice');
        bob.send({ type: 'answer', name: 'alice', answer: {} });
        assert.equal((await alice.waitFor('answer')).name, 'bob');
        alice.send({ type: 'candidate', name: 'bob', candidate: {} });
        await bob.waitFor('candidate');
        bob.send({ type: 'leave', name: 'alice' });
        await alice.waitFor('leave');
    });

    await t.test('offer and answer carry the media status changed while ringing', async () => {
        const alice = await signIn(port, 'alice', 'media-status');
        const bob = await signIn(port, 'bob', 'media-status');

        alice.send({ type: 'offerAccept', from: 'alice', to: 'bob' });
        const invitation = await bob.waitFor('offerAccept');
        assert.equal(invitation.callerMediaStatus.video, true);
        alice.send({ type: 'mediaStatus', video: false, audio: true, screenSharing: false });
        bob.send({ ...invitation, type: 'offerCreate' });
        await alice.waitFor('offerCreate');

        alice.send({ type: 'offer', name: 'bob', offer: OFFER });
        assert.equal((await bob.waitFor('offer')).callerMediaStatus.video, false);

        bob.send({ type: 'mediaStatus', video: true, audio: false, screenSharing: false });
        bob.send({ type: 'answer', name: 'alice', answer: {} });
        assert.equal((await alice.waitFor('answer')).callerMediaStatus.audio, false);
    });

    await t.test('a caller cannot accept its own invitation', async () => {
        const mallory = await signIn(port, 'mallory', 'self-accept');
        const bob = await signIn(port, 'bob', 'self-accept');

        mallory.send({ type: 'offerAccept', from: 'mallory', to: 'bob' });
        await bob.waitFor('offerAccept');
        mallory.send({ type: 'offerCreate', from: 'bob', to: 'mallory' });
        await assertNotReceived(mallory, bob, 'offerCreate');

        bob.send({ type: 'offer', name: 'mallory', offer: OFFER });
        await assertNotReceived(bob, mallory, 'offer');
    });

    await t.test('the caller identity cannot be spoofed', async () => {
        const mallory = await signIn(port, 'mallory', 'spoofed');
        const bob = await signIn(port, 'bob', 'spoofed');

        mallory.send({ type: 'offerAccept', from: 'alice', to: 'bob', name: 'alice' });
        const invitation = await bob.waitFor('offerAccept');
        assert.equal(invitation.from, 'mallory');
        assert.equal(invitation.name, 'mallory');
    });

    await t.test('only the invited callee can decline', async () => {
        const alice = await signIn(port, 'alice', 'declined');
        const bob = await signIn(port, 'bob', 'declined');
        const mallory = await signIn(port, 'mallory', 'declined');

        alice.send({ type: 'offerAccept', from: 'alice', to: 'bob' });
        await bob.waitFor('offerAccept');
        for (const type of ['offerDecline', 'offerBusy']) {
            mallory.send({ type, from: 'alice', name: 'bob' });
            await assertNotReceived(mallory, alice, type);
        }

        bob.send({ type: 'offerDecline', from: 'alice', name: 'bob' });
        assert.equal((await alice.waitFor('offerDecline')).from, 'bob');
    });

    await t.test('either side can leave before signaling starts', async () => {
        const alice = await signIn(port, 'alice', 'cancelled');
        const bob = await signIn(port, 'bob', 'cancelled');

        for (const [leaver, other, name] of [
            [alice, bob, 'bob'],
            [bob, alice, 'alice'],
        ]) {
            alice.send({ type: 'offerAccept', from: 'alice', to: 'bob' });
            await bob.waitFor('offerAccept');
            leaver.send({ type: 'leave', name });
            await other.waitFor('leave');
        }

        bob.send({ type: 'offerCreate', from: 'alice', to: 'bob' });
        await assertNotReceived(bob, alice, 'offerCreate');
    });

    await t.test('names a missing value turns into are reserved', async () => {
        const client = await connect(port);
        for (const name of ['undefined', 'null']) {
            client.send({ type: 'signIn', name });
            assert.equal((await client.waitFor('signIn')).success, false);
        }
    });

    await t.test('calling an invalid username reports it as not found', async () => {
        const alice = await signIn(port, 'alice', 'invalid');
        alice.send({ type: 'offerAccept', from: 'alice', to: 'no such user' });
        assert.equal((await alice.waitFor('notfound')).username, 'no such user');
    });

    await t.test('a socket that is not signed in cannot reach the room "undefined"', async () => {
        const bob = await signIn(port, 'bob', 'undefined');
        const stranger = await connect(port);

        stranger.send({ type: 'offerAccept', from: 'alice', to: 'bob' });
        stranger.send({ type: 'chat', text: 'hello' });
        stranger.send({ type: 'signIn', name: 'stranger', room: 'undefined' });
        await stranger.waitFor('signIn');
        stranger.send({ type: 'chat', text: 'signed in' });
        assert.equal((await bob.waitFor('chat')).text, 'signed in');
        assert.equal(bob.has('offerAccept'), false);
    });
});
