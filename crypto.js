const crypto = require('crypto');

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  const test = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(test, 'hex'));
}

function signJwt(payload, secret, expiresIn = '24h') {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const expSeconds = expiresIn.endsWith('h')
    ? parseInt(expiresIn, 10) * 3600
    : parseInt(expiresIn, 10) || 86400;

  const body = {
    ...payload,
    iat: now,
    exp: now + expSeconds,
  };
  const payloadPart = Buffer.from(JSON.stringify(body)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', secret)
    .update(`${header}.${payloadPart}`)
    .digest('base64url');

  return `${header}.${payloadPart}.${signature}`;
}

function verifyJwt(token, secret) {
  const parts = token.split('.');
  if (parts.length !== 3) throw new Error('Invalid token');

  const [header, payload, signature] = parts;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${header}.${payload}`)
    .digest('base64url');

  if (signature !== expected) throw new Error('Invalid signature');

  const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
  if (data.exp && data.exp < Math.floor(Date.now() / 1000)) {
    throw new Error('Token expired');
  }
  return data;
}

module.exports = { hashPassword, verifyPassword, signJwt, verifyJwt };
