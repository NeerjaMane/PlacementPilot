import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { getDatabaseStatus } from './config/database.js';
import authRoutes from './routes/auth.routes.js';
import profileRoutes from './routes/profile.routes.js';
import opportunityRoutes from './routes/opportunity.routes.js';
import applicationRoutes from './routes/application.routes.js';
import interviewPrepRoutes from './routes/interviewPrep.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';

export const app = express();

app.use(helmet());
app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', database: getDatabaseStatus() });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/profile', profileRoutes);
app.use('/api/v1/opportunities', opportunityRoutes);
app.use('/api/v1/applications', applicationRoutes);
app.use('/api/v1/interview-prep', interviewPrepRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);

app.use((error, _request, response, _next) => {
  console.error(error);
  const status = error.status || (error.code === 11000 ? 409 : 500);
  const message = status < 500 ? error.message : 'An unexpected server error occurred.';
  response.status(status).json({ message });
});
