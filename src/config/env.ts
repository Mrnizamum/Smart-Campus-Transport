import dotenv from 'dotenv';
import path from 'path';
import { z } from 'zod';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(5000),
  API_PREFIX: z.string().default('/api/v1'),
  CORS_ORIGIN: z.string().default('*'),

  QR_SECRET_KEY: z.string().default('super-secret-smart-campus-transport-qr-key-2026-secure'),
  QR_ROTATION_INTERVAL_SECONDS: z.coerce.number().default(600),
  QR_VALIDITY_WINDOW_SECONDS: z.coerce.number().default(600),
  ATTENDANCE_GPS_RADIUS_METERS: z.coerce.number().default(100),
  BUS_APPROACH_RADIUS_METERS: z.coerce.number().default(500),

  FIREBASE_PROJECT_ID: z.string().default('smart-campus-transport-dev'),
  FIREBASE_CLIENT_EMAIL: z.string().optional(),
  FIREBASE_PRIVATE_KEY: z.string().optional(),

  FIRESTORE_EMULATOR_HOST: z.string().optional(),
  FIREBASE_AUTH_EMULATOR_HOST: z.string().optional(),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error('Invalid environment variables:', parsedEnv.error.format());
  throw new Error('Invalid environment variables');
}

export const env = parsedEnv.data;
