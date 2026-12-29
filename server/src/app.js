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
    response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    response.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  }
  if (request.method === 'OPTIONS') return response.sendStatus(204);
  return next();
});
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 }));

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

app.get('/api/health', (_request, response) => {
  response.json({ success: true, data: { service: 'taskflow-api', status: 'ok' } });
});

app.use((request, response) => {
  response.status(404).json({
    success: false,
    error: { code: 'NOT_FOUND', message: `Route not found: ${request.method} ${request.path}` },
  });
});

export default app;
