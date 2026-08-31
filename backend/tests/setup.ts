import { mockDb } from './mockDb';

process.env.NODE_ENV = 'test';
process.env.PORT = '5001';
process.env.QR_SECRET_KEY = 'test-secret-key-smart-campus-transport-2026';
process.env.QR_ROTATION_INTERVAL_SECONDS = '600';
process.env.QR_VALIDITY_WINDOW_SECONDS = '600';
process.env.ATTENDANCE_GPS_RADIUS_METERS = '100';
process.env.FIREBASE_PROJECT_ID = 'smart-campus-transport-test';

jest.mock('firebase-admin/app', () => ({
  initializeApp: jest.fn(),
  getApps: jest.fn(() => [{}]),
  cert: jest.fn(),
}));

jest.mock('firebase-admin/firestore', () => ({
  getFirestore: jest.fn(() => mockDb),
}));

jest.mock('firebase-admin/auth', () => ({
  getAuth: jest.fn(() => ({
    verifyIdToken: jest.fn(async (token: string) => {
      if (token.startsWith('TEST_TOKEN:')) {
        const uid = token.split(':')[1];
        return { uid, email: `${uid}@campus.edu` };
      }
      throw new Error('Invalid test token');
    }),
  })),
}));

jest.mock('firebase-admin/messaging', () => ({
  getMessaging: jest.fn(() => ({
    send: jest.fn(async () => 'mock-message-id'),
  })),
}));
