import request from 'supertest';
import app from '../src/app';
import { db } from '../src/config/firebase';
import { COLLECTIONS } from '../src/config/constants';
import { seedStandardUsers } from './testHelper';

describe('Complaints Module Comprehensive Tests', () => {
  const adminAuth = 'Bearer TEST_TOKEN:admin_user_01';
  const studentAuth = 'Bearer TEST_TOKEN:student_user_01';

  beforeAll(async () => {
    await seedStandardUsers();
    const now = new Date().toISOString();

    await db.collection(COLLECTIONS.COMPLAINTS).doc('cmp_seed_01').set({
      complaintId: 'cmp_seed_01',
      studentId: 'STU001',
      busId: 'BUS_101',
      category: 'RASH_DRIVING',
      description: 'Bus was overspeeding on the highway',
      status: 'PENDING',
      createdAt: now,
      updatedAt: now,
    });

    await db.collection(COLLECTIONS.COMPLAINTS).doc('cmp_seed_02').set({
      complaintId: 'cmp_seed_02',
      studentId: 'STU001',
      busId: 'BUS_101',
      category: 'AC_ISSUE',
      description: 'AC was not working during afternoon trip',
      status: 'IN_PROGRESS',
      createdAt: now,
      updatedAt: now,
    });
  });

  test('Filters complaints by status', async () => {
    const res = await request(app)
      .get('/api/v1/complaints?status=PENDING')
      .set('Authorization', adminAuth);

    expect(res.status).toBe(200);
    expect(res.body.data.every((c: any) => c.status === 'PENDING')).toBe(true);
  });

  test('Filters complaints by category', async () => {
    const res = await request(app)
      .get('/api/v1/complaints?category=RASH_DRIVING')
      .set('Authorization', adminAuth);

    expect(res.status).toBe(200);
    expect(res.body.data.some((c: any) => c.category === 'RASH_DRIVING')).toBe(true);
  });

  test('Fetches complaint by ID', async () => {
    const res = await request(app)
      .get('/api/v1/complaints/cmp_seed_01')
      .set('Authorization', adminAuth);

    expect(res.status).toBe(200);
    expect(res.body.data.complaintId).toBe('cmp_seed_01');
    expect(res.body.data.category).toBe('RASH_DRIVING');
  });

  test('Returns 404 for non-existent complaint ID', async () => {
    const res = await request(app)
      .get('/api/v1/complaints/cmp_non_existent')
      .set('Authorization', adminAuth);

    expect(res.status).toBe(404);
  });
});
