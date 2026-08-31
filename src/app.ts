import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';
import { globalRateLimiter } from './middleware/rateLimiter';
import { notFound } from './middleware/notFound';
import { errorHandler } from './middleware/errorHandler';

import authRoutes from './routes/auth.routes';
import studentsRoutes from './routes/students.routes';
import driversRoutes from './routes/drivers.routes';
import busesRoutes from './routes/buses.routes';
import routesRoutes from './routes/routes.routes';
import boardingPointsRoutes from './routes/boardingPoints.routes';
import tripsRoutes from './routes/trips.routes';
import qrRoutes from './routes/qr.routes';
import attendanceRoutes from './routes/attendance.routes';
import driverAttendanceRoutes from './routes/driverAttendance.routes';
import gpsRoutes from './routes/gps.routes';
import waitRequestsRoutes from './routes/waitRequests.routes';
import breakdownsRoutes from './routes/breakdowns.routes';
import complaintsRoutes from './routes/complaints.routes';
import notificationsRoutes from './routes/notifications.routes';
import reportsRoutes from './routes/reports.routes';
import adminRoutes from './routes/admin.routes';

const app: Application = express();

// Security & Base Middleware
app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(globalRateLimiter);

// Health Check Endpoint
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Smart Campus Transport Backend is running',
    timestamp: new Date().toISOString(),
    env: env.NODE_ENV,
    firebaseProject: env.FIREBASE_PROJECT_ID,
  });
});

// API Routes
const apiPrefix = env.API_PREFIX;
app.use(`${apiPrefix}/auth`, authRoutes);
app.use(`${apiPrefix}/students`, studentsRoutes);
app.use(`${apiPrefix}/drivers`, driversRoutes);
app.use(`${apiPrefix}/buses`, busesRoutes);
app.use(`${apiPrefix}/routes`, routesRoutes);
app.use(`${apiPrefix}/boarding-points`, boardingPointsRoutes);
app.use(`${apiPrefix}/trips`, tripsRoutes);
app.use(`${apiPrefix}/qr`, qrRoutes);
app.use(`${apiPrefix}/attendance`, attendanceRoutes);
app.use(`${apiPrefix}/driver-attendance`, driverAttendanceRoutes);
app.use(`${apiPrefix}/gps`, gpsRoutes);
app.use(`${apiPrefix}/wait-requests`, waitRequestsRoutes);
app.use(`${apiPrefix}/wait-request`, waitRequestsRoutes); // Alias
app.use(`${apiPrefix}/breakdowns`, breakdownsRoutes);
app.use(`${apiPrefix}/complaints`, complaintsRoutes);
app.use(`${apiPrefix}/notifications`, notificationsRoutes);
app.use(`${apiPrefix}/reports`, reportsRoutes);
app.use(`${apiPrefix}/admin`, adminRoutes);

// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

export default app;
