const jwt = require('jsonwebtoken');

// The secret that signs every token. It lives in .env and is never written in the code.
const getSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('JWT_SECRET is missing or too short. Add a long random value to backend/.env (see .env.example).');
  }
  return secret;
};

// Called once when the server starts, so a missing secret stops the app immediately.
exports.assertJwtConfig = () => {
  getSecret();
};

// Creates a signed token that proves who the user is. It expires automatically.
exports.signToken = (user) =>
  jwt.sign({ id: user._id.toString(), role: user.role }, getSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// Throws if the token is fake, changed or expired.
exports.verifyToken = (token) => jwt.verify(token, getSecret());
