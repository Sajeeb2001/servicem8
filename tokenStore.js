const { v4: uuidv4 } = require('uuid');

const tokens = {}; // token: { jobId, clientName, expiresAt }

function createToken(jobId, clientName) {
    const token = uuidv4();
    const expiresAt = Date.now() + 1000 * 60 * 60; // 1 hour expiry
    tokens[token] = { jobId, clientName, expiresAt };
    return token;
}

function verifyToken(token) {
    const data = tokens[token];
    if (!data) return null;
    if (Date.now() > data.expiresAt) {
        delete tokens[token];
        return null;
    }
    return data;
}

module.exports = { createToken, verifyToken };
