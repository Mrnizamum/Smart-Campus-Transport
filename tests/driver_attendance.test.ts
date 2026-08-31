import request from 'supertest';
import app from '../src/app';
import { db } from '../src/config/firebase';
import { COLLECTIONS } from '../src/config/constants';
import { seedStandardUsers } from './testHelper';

describe('Driver Attendance Module Comprehensive Tests', () => {
  const adminAuth = 'Bearer TEST_TOKEN:admin_user_01';
  const driverAuth = 'Bearer TEST_TOKEN:driver_user_01';

  beforeAll(async () => {
    await seedStandardUsers();
    const now = new Date().toISOString();

    await db.collection(COLLECTIONS.DRIVER_ATTENDANCE).doc('dat_seed_01').set({
      driverAttendanceId: 'dat_seed_01',
      driverId: 'DRV001',
      date: '2026-08-29',
      status: 'PRESENT',
      time: '07:30:00',
      session: 'MORNING',
      recordedBy: 'admin_user_01',
      createdAt: now,
      updatedAt: now,
    });
  });

  test('Filters driver attendance by driverId', async () => {
    const res = await request(app)
      .get('/api/v1/driver-attendance?driverId=DRV001')
      .set('Authorization', adminAuth);

    expect(res.status).toBe(200);
    expect(res.body.data.every((r: any) => r.driverId === 'DRV001')).toBe(true);
  });

  test('Admin marks driver attendance with driverId', async () => {
    const res = await request(app)
      .post('/api/v1/driver-attendance')
      .set('Authorization', adminAuth)
      .send({
        driverId: 'DRV001',
        date: '2026-08-28',
        status: 'ABSENT',
        session: 'EVENING',
        notes: 'Medical leave',
      });

    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe('ABSENT');
    expect(res.body.data.notes).toBe('Medical leave');
  });

  test('Rejects admin marking driver attendance without driverId', async () => {
    const res = await request(app)
      .post('/api/v1/driver-attendance')
      .set('Authorization', adminAuth)
      .send({
        date: '2026-08-27',
        status: 'PRESENT',
      });

    expect(res.status).toBe(400);
  });

  test('Driver self-marks attendance with minimal body (no tripId/notes)', async () => {
    const res = await request(app)
      .post('/api/v1/driver-attendance')
      .set('Authorization', driverAuth)
      .send({
        status: 'PRESENT',
        date: '2026-08-31',
        session: 'MORNING',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.driverId).toBe('DRV001');
    expect(res.body.data.status).toBe('PRESENT');
    expect(res.body.data.date).toBe('2026-08-31');
    expect(res.body.data.session).toBe('MORNING');
  });

  test('Rejects duplicate driver attendance for same driver, date, and session', async () => {
    const res = await request(app)
      .post('/api/v1/driver-attendance')
      .set('Authorization', driverAuth)
      .send({
        status: 'PRESENT',
        date: '2026-08-31',
        session: 'MORNING',
      });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('DUPLICATE_ATTENDANCE');
  });
});
