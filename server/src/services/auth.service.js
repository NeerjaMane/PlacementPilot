import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { User } from '../models/User.js';

const SALT_ROUNDS = 12;

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

export async function registerStudent({ name, email, password }) {
  const normalizedEmail = email.toLowerCase();
  const existing = await User.exists({ email: normalizedEmail });
  if (existing) {
    const error = new Error('An account with this email already exists.');
    error.status = 409;
    throw error;
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({ name, email: normalizedEmail, passwordHash });

  try {
    const profile = await StudentProfile.create({ userId: user.id });
    return { user: publicUser(user), profile };
  } catch (error) {
    await User.deleteOne({ _id: user.id });
    throw error;
  }
}

export async function loginStudent({ email, password }) {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  const passwordMatches = user && await bcrypt.compare(password, user.passwordHash);

  if (!passwordMatches) {
    const error = new Error('Email or password is incorrect.');
    error.status = 401;
    throw error;
  }

  return publicUser(user);
}

export function createSessionToken(userId) {
  return jwt.sign({}, env.JWT_SECRET, { subject: userId, expiresIn: '1d' });
}

export async function findPublicUser(userId) {
  const user = await User.findById(userId).select('name email');
  return user ? publicUser(user) : null;
}
