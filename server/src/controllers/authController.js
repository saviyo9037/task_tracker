import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { createCsrfToken, CSRF_COOKIE_NAME } from '../middleware/csrf.js';
import { loginSchema, registerSchema } from '../schemas/authSchemas.js';

const cookieName = () => process.env.COOKIE_NAME || 'taskflow_token';
const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 24 * 60 * 60 * 1000,
  path: '/',
});

function publicUser(user) {
  return { id: user._id.toString(), name: user.name, email: user.email };
}

function issueCsrfCookie(response, sessionToken) {
  response.cookie(CSRF_COOKIE_NAME, createCsrfToken(sessionToken), {
    ...cookieOptions(),
    httpOnly: false,
  });
}

function issueCookie(response, userId) {
  const token = jwt.sign({}, process.env.JWT_SECRET, {
    subject: userId.toString(),
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
  response.cookie(cookieName(), token, cookieOptions());
  issueCsrfCookie(response, token);
}

function validationError(response, error) {
  const fields = Object.fromEntries(
    error.issues.map((issue) => [
      issue.path.join('.') || 'request',
      issue.message,
    ]),
  );
  return response.status(400).json({
    success: false,
    error: { code: 'VALIDATION_ERROR', message: 'Invalid request', fields },
  });
}

export async function register(request, response, next) {
  try {
    const result = registerSchema.safeParse(request.body);
    if (!result.success) return validationError(response, result.error);
    const { name, email, password } = result.data;
    const existing = await User.findOne({ email }).select('_id').lean();
    if (existing)
      return response.status(409).json({
        success: false,
        error: {
          code: 'EMAIL_IN_USE',
          message: 'Email is already registered',
        },
      });
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, passwordHash });
    issueCookie(response, user._id);
    return response.status(201).json({ success: true, data: publicUser(user) });
  } catch (error) {
    return next(error);
  }
}

export async function login(request, response, next) {
  try {
    const result = loginSchema.safeParse(request.body);
    if (!result.success) return validationError(response, result.error);
    const { email, password } = result.data;
    const user = await User.findOne({ email }).select('+passwordHash');
    const valid = user && (await bcrypt.compare(password, user.passwordHash));
    if (!valid)
      return response.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password',
        },
      });
    issueCookie(response, user._id);
    return response.json({ success: true, data: publicUser(user) });
  } catch (error) {
    return next(error);
  }
}

export function logout(_request, response) {
  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  };
  response.clearCookie(cookieName(), options);
  response.clearCookie(CSRF_COOKIE_NAME, { ...options, httpOnly: false });
  return response.status(204).send();
}

export async function me(request, response, next) {
  try {
    const user = await User.findById(request.user.id).lean();
    if (!user)
      return response.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHENTICATED',
          message: 'Authentication required',
        },
      });
    issueCsrfCookie(response, request.cookies[cookieName()]);
    return response.json({ success: true, data: publicUser(user) });
  } catch (error) {
    return next(error);
  }
}
