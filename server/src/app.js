import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/authRoutes.js';
import taskRoutes from './routes/taskRoutes.js';

const app = express();

app.use(helmet());
app.use((request, response, next) => {
  const allowedOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
  const requestOrigin = request.headers.origin;
  if (requestOrigin === allowedOrigin) {
    response.setHeader('Access-Control-Allow-Origin', requestOrigin);
    response.setHeader('Access-Control-Allow-Credentials', 'true');
    response.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type, X-CSRF-Token',
    );
    response.setHeader(
      'Access-Control-Allow-Methods',
      'GET,POST,PUT,DELETE,OPTIONS',
    );
  }
  if (request.method === 'OPTIONS') return response.sendStatus(204);
  return next();
});
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
function requestLimit(limit, windowMs) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many requests. Please wait before trying again.',
      },
    },
  });
}

app.use('/api/tasks', requestLimit(100, 60_000));
app.use('/api/auth/me', requestLimit(60, 60_000));
app.use('/api/auth/login', requestLimit(15, 15 * 60_000));
app.use('/api/auth/register', requestLimit(10, 15 * 60_000));
app.use('/api/auth/logout', requestLimit(30, 60_000));

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

app.get('/api/health', (_request, response) => {
  response.json({
    success: true,
    data: { service: 'taskflow-api', status: 'ok' },
  });
});

app.use((request, response) => {
  response.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route not found: ${request.method} ${request.path}`,
    },
  });
});

app.use((error, request, response, next) => {
  if (response.headersSent) return next(error);
  if (error.code === 11000 && error.keyPattern?.email) {
    return response.status(409).json({
      success: false,
      error: {
        code: 'EMAIL_IN_USE',
        message: 'Email is already registered',
      },
    });
  }
  const errors = {
    'entity.parse.failed': [400, 'INVALID_JSON', 'Invalid JSON body'],
    'entity.too.large': [413, 'BODY_TOO_LARGE', 'Request exceeds 100 KB'],
    'charset.unsupported': [
      415,
      'UNSUPPORTED_CHARSET',
      'Unsupported text encoding',
    ],
  };
  const [status, code, message] = errors[error.type] || [
    500,
    'INTERNAL_ERROR',
    'Unable to complete request',
  ];
  return response
    .status(status)
    .json({ success: false, error: { code, message } });
});

export default app;
