import jwt from 'jsonwebtoken';

export function requireAuth(request, response, next) {
  const token = request.cookies?.[process.env.COOKIE_NAME || 'taskflow_token'];

  if (!token) {
    return response.status(401).json({
      success: false,
      error: { code: 'UNAUTHENTICATED', message: 'Authentication required' },
    });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    request.user = { id: payload.sub };
    return next();
  } catch {
    return response.status(401).json({
      success: false,
      error: { code: 'UNAUTHENTICATED', message: 'Authentication required' },
    });
  }
}
