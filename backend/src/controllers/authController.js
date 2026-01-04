import admin from '../config/firebase.js';
import fetch from 'node-fetch';

const COOKIE_NAME = 'token_info';
const FIREBASE_API_KEY = process.env.FIREBASE_API_KEY;

export const signup = async (req, res) => {
  const { name, email, password } = req.body || {};

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'name, email, and password are required' });
  }

  try {
    const userRecord = await admin.auth().createUser({
      email,
      password: String(password),
      displayName: name,
    });

    return res.status(201).json({ uid: userRecord.uid, email: userRecord.email, name: userRecord.displayName });
  } catch (error) {
    console.error('Signup error', error);
    if (error.code === 'auth/email-already-exists') {
      return res.status(409).json({ message: 'Email already registered. Please log in.' });
    }
    return res.status(500).json({ message: 'Unable to sign up right now' });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ message: 'email and password are required' });
  }

  if (!FIREBASE_API_KEY) {
    console.error('Missing FIREBASE_API_KEY env var');
    return res.status(500).json({ message: 'Auth provider not configured' });
  }

  try {
    const r = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${FIREBASE_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, returnSecureToken: true }),
      },
    );

    const data = await r.json();
    if (!r.ok) {
      return res.status(401).json({ message: data.error?.message || 'Username or password is incorrect' });
    }

    const idToken = data.idToken;
    const decoded = await admin.auth().verifyIdToken(idToken);
    const userRecord = await admin.auth().getUser(decoded.uid);

    res.cookie(COOKIE_NAME, idToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 1000, // 1 hour
    });

    return res.json({ name: userRecord.displayName, email: userRecord.email });
  } catch (error) {
    console.error('Login error', error);
    return res.status(500).json({ message: 'Unable to log in right now' });
  }
};

export const me = async (req, res) => {
  const token = req.cookies?.token_info;
  if (!token) return res.status(401).json({ message: 'Not authenticated' });
  try {
    const decoded = await admin.auth().verifyIdToken(token);
    const user = await admin.auth().getUser(decoded.uid);
    return res.json({ uid: user.uid, email: user.email, name: user.displayName });
  } catch (err) {
    console.error('Me error', err);
    return res.status(401).json({ message: 'Invalid token', error: err.message });
  }
};

export const logout = (req, res) => {
  res.clearCookie(COOKIE_NAME, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' });
  return res.json({ message: 'Logged out' });
};


