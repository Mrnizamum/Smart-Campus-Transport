import request from 'supertest';
import app from '../src/app';
import { db } from '../src/config/firebase';
import { COLLECTIONS } from '../src/config/constants';
import { seedStandardUsers } from './testHelper';

describe('Wait Requests Extended Tests', () => {
  const driverAuth = 'Bearer TEST_TOKEN:driver_user_01';
  const studentAuth = 'Bearer TEST_TOKEN:student_user_01';

  beforeAll(async () => {
    await seedStandardUsers();
    const now = new Date().toISOString();

    await db.collection(COLLECTIONS.WAIT_REQUESTS).doc('wait_test_reject').set({
      requestId: 'wait_test_reject',
      studentId: 'STU001',
      tripId: 'TRIP_101',
      busId: 'BUS_101',
      boardingPointId: 'BP001',
      requestedWaitMinutes: 5,
      status: 'PENDING',
      createdAt: now,
      updatedAt: now,
    });
  });

  test('Driver rejects wait request with reason', async () => {
    const res = await request(app)
      .post('/api/v1/wait-requests/reject')
      .set('Authorization', driverAuth)
      .send({
        requestId: 'wait_test_reject',
        reason: 'Heavy traffic, must stay on schedule',
      });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('REJECTED');
  });

  test('Student creates wait request and writes notification document for driver', async () => {
    const res = await request(app)
      .post('/api/v1/wait-requests')
      .set('Authorization', studentAuth)
      .send({
        tripId: 'TRIP_NEW_101',
        busId: 'BUS_101',
        boardingPointId: 'BP001',
        requestedWaitMinutes: 5,
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('PENDING');

    const notifSnapshot = await db
      .collection(COLLECTIONS.NOTIFICATIONS)
      .where('userId', '==', 'driver_user_01')
      .where('type', '==', 'WAITING_STUDENT')
      .get();

    expect(notifSnapshot.empty).toBe(false);
    const notif = notifSnapshot.docs[0].data();
    expect(notif.title).toBe('Student Wait Request');
    expect(notif.userId).toBe('driver_user_01');
  });

  test('Fetches wait requests by studentId', async () => {
    const res = await request(app)
      .get('/api/v1/wait-requests?studentId=STU001')
      .set('Authorization', studentAuth);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});
