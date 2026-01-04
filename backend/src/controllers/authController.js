import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';

const DEFAULT_SALT_ROUNDS = 10;
const COOKIE_NAME = 'token_info';

const getSaltRounds = () => {
  const rounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '', 10);
  return Number.isNaN(rounds) ? DEFAULT_SALT_ROUNDS : rounds;
};

const buildToken = (payload) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });
};

export const signup = async (req, res) => {
  const { name, email, password } = req.body || {};

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'name, email, and password are required' });
  }

  try {
    const existing = await query('SELECT 1 FROM login WHERE email = ? LIMIT 1', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Email already registered. Please log in.' });
    }

    const hash = await bcrypt.hash(String(password), getSaltRounds());
    await query('INSERT INTO login (`name`, `email`, `password`) VALUES (?, ?, ?)', [
      name,
      email,
      hash,
    ]);

    return res.status(201).json({ message: 'Account created successfully' });
  } catch (error) {
    console.error('Signup error', error);
    return res.status(500).json({ message: 'Unable to sign up right now' });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ message: 'email and password are required' });
  }

  try {
    const users = await query('SELECT * FROM login WHERE email = ? LIMIT 1', [email]);
    const user = users[0];

    if (!user) {
      return res.status(401).json({ message: 'Username or password is incorrect' });
    }

    const isPasswordValid = await bcrypt.compare(String(password), user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Username or password is incorrect' });
    }

    const token = buildToken({ email: user.email });
    res.cookie(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 1000, // 1 hour
    });

    return res.json({ name: user.name, email: user.email });
  } catch (error) {
    console.error('Login error', error);
    return res.status(500).json({ message: 'Unable to log in right now' });
  }
};


