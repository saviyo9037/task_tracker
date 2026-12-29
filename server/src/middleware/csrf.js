import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export const CSRF_COOKIE_NAME = 'taskflow_csrf';

export function createCsrfToken(sessionToken) {
  const nonce = randomBytes(32).toString('base64url');
  const signature = createHmac('sha256', process.env.JWT_SECRET)
    .update(`${sessionToken}.${nonce}`)
    .digest('base64url');
  return `${nonce}.${signature}`;
}

function equalTokens(left, right) {
  if (typeof left !== 'string' || typeof right !== 'string') return false;
  const leftBytes = Buffer.from(left);
  const rightBytes = Buffer.from(right);
  return (
    leftBytes.length === rightBytes.length &&
    timingSafeEqual(leftBytes, rightBytes)
  );
}

function isValidCsrfToken(value, sessionToken) {
  if (typeof value !== 'string' || typeof sessionToken !== 'string')
    return false;
  const [nonce, signature, extra] = value.split('.');
  if (!nonce || !signature || extra !== undefined) return false;

  const expected = createHmac('sha256', process.env.JWT_SECRET)
    .update(`${sessionToken}.${nonce}`)
    .digest('base64url');
  return equalTokens(signature, expected);
}

function csrfError(response) {
  return response.status(403).json({
    success: false,
    error: {
      code: 'CSRF_INVALID',
      message:
        'Security token missing or invalid. Refresh your session and try again.',
    },
  });
}

export function requireTrustedOrigin(request, response, next) {
  const origin = request.get('Origin');
  const allowedOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
  if (origin && origin !== allowedOrigin) return csrfError(response);
  return next();
}

export function requireCsrf(request, response, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) return next();

  const csrfCookie = request.cookies?.[CSRF_COOKIE_NAME];
  const csrfHeader = request.get('X-CSRF-Token');
  const sessionToken =
    request.cookies?.[process.env.COOKIE_NAME || 'taskflow_token'];

  if (!sessionToken && request.path === '/logout') return next();

  if (
    !equalTokens(csrfCookie, csrfHeader) ||
    !isValidCsrfToken(csrfCookie, sessionToken)
  ) {
    return csrfError(response);
  }

  return next();
}
