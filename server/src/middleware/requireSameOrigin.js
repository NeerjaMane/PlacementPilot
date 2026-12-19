import { env } from '../config/env.js';

export function requireSameOrigin(request, response, next) {
  if (request.get('origin') !== env.CLIENT_ORIGIN) {
    return response.status(403).json({ message: 'Request origin is not allowed.' });
  }

  return next();
}
