'use strict';

const crypto = require('crypto');

const TURN_CREDENTIAL_TTL = 24 * 60 * 60; // seconds

/**
 * Temporary TURN credential, checked by coturn with the same secret (use-auth-secret, static-auth-secret)
 * @param {string} secret TURN_SERVER_SECRET
 * @returns {{username: string, credential: string}}
 */
function createTurnCredential(secret) {
    const username = String(Math.floor(Date.now() / 1000) + TURN_CREDENTIAL_TTL);
    const credential = crypto.createHmac('sha1', secret).update(username).digest('base64');
    return { username, credential };
}

/**
 * @param {object} env
 * @returns {object[]} RTCPeerConnection iceServers
 */
function getIceServers(env = process.env) {
    const iceServers = [];
    if (env.STUN_SERVER_ENABLED === 'true' && env.STUN_SERVER_URL) iceServers.push({ urls: env.STUN_SERVER_URL });
    if (env.TURN_SERVER_ENABLED === 'true' && env.TURN_SERVER_URL) {
        const { TURN_SERVER_URL: urls, TURN_SERVER_USERNAME: username, TURN_SERVER_CREDENTIAL: credential } = env;
        if (env.TURN_SERVER_SECRET) iceServers.push({ urls, ...createTurnCredential(env.TURN_SERVER_SECRET) });
        else if (username && credential) iceServers.push({ urls, username, credential });
    }
    return iceServers;
}

module.exports = { getIceServers };
