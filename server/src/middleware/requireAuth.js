import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export function requireAuth(request, response, next) {
  const token = request.cookies.placementpilot_token;

  if (!token) {
    return response.status(401).json({ message: 'Please sign in to continue.' });
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    request.user = { id: payload.sub };
    return next();
  } catch {
    return response.status(401).json({ message: 'Please sign in to continue.' });
  }
}
