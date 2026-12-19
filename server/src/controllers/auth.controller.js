import { createSessionToken, findPublicUser, loginStudent, registerStudent } from '../services/auth.service.js';
import { env } from '../config/env.js';

const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 24 * 60 * 60 * 1000,
  path: '/api/v1',
};

function setSessionCookie(response, userId) {
  response.cookie('placementpilot_token', createSessionToken(userId), cookieOptions);
}

export async function register(request, response, next) {
  try {
    const { user } = await registerStudent(request.validatedBody);
    setSessionCookie(response, user.id);
    response.status(201).json({ user });
  } catch (error) {
    next(error);
  }
}

export async function login(request, response, next) {
  try {
    const user = await loginStudent(request.validatedBody);
    setSessionCookie(response, user.id);
    response.json({ user });
  } catch (error) {
    next(error);
  }
}

export function logout(_request, response) {
  response.clearCookie('placementpilot_token', { ...cookieOptions, maxAge: undefined });
  response.status(204).end();
}

export async function session(request, response, next) {
  try {
    const user = await findPublicUser(request.user.id);
    if (!user) {
      response.clearCookie('placementpilot_token', { ...cookieOptions, maxAge: undefined });
      return response.status(401).json({ message: 'Please sign in to continue.' });
    }
    return response.json({ user });
  } catch (error) {
    return next(error);
  }
}
