// JWT helpers and the "must be logged in" middleware.
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'sprint-zero-dev-secret';

function signToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: '7d',
  });
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  try {
    if (!token) throw new Error('missing token');
    const payload = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
    req.user = { id: payload.sub };
    next();
  } catch (err) {
    res.status(401).json({ error: 'unauthorized', message: 'Please log in.' });
  }
}

module.exports = { signToken, requireAuth };
