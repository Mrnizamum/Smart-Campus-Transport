import request from 'supertest';
import app from '../src/app';
import { db } from '../src/config/firebase';
import { COLLECTIONS } from '../src/config/constants';
import { QRUtils } from '../src/utils/qr';

describe('Smart Campus Transport Backend API Integration Suite', () => {
  const adminAuthHeader = 'Bearer TEST_TOKEN:admin_user_01';
  const driverAuthHeader = 'Bearer TEST_TOKEN:driver_user_01';
  const studentAuthHeader = 'Bearer TEST_TOKEN:student_user_01';

  beforeAll(async () => {
    // Seed in-memory / emulator database for integration tests
    const now = new Date().toISOString();

    await db.collection(COLLECTIONS.USERS).doc('admin_user_01').set({
      uid: 'admin_user_01',
      name: 'Admin User',
      email: 'admin@campus.edu',
      role: 'ADMIN',
      accountStatus: 'ACTIVE',
      active: true,
      createdAt: now,
      updatedAt: now,
    });

    await db.collection(COLLECTIONS.USERS).doc('driver_user_01').set({
      uid: 'driver_user_01',
      name: 'Driver One',
      email: 'driver1@campus.edu',
      role: 'DRIVER',
      accountStatus: 'ACTIVE',
      active: true,
      createdAt: now,
      updatedAt: now,
    });

    await db.collection(COLLECTIONS.USERS).doc('student_user_01').set({
      uid: 'student_user_01',
      name: 'Student One',
      email: 'student1@campus.edu',
      role: 'STUDENT',
      accountStatus: 'ACTIVE',
      active: true,
      createdAt: now,
      updatedAt: now,
    });

    await db.collection(COLLECTIONS.STUDENTS).doc('STU001').set({
      studentId: 'STU001',
      userId: 'student_user_01',
      name: 'Student One',
      email: 'student1@campus.edu',
      assignedBusId: 'BUS_101',
      assignedRouteId: 'ROUTE_NORTH_01',
      boardingPointId: 'BP001',
      accountStatus: 'ACTIVE',
      active: true,
      createdAt: now,
      updatedAt: now,
    });

    await db.collection(COLLECTIONS.DRIVERS).doc('DRV001').set({
      driverId: 'DRV001',
      userId: 'driver_user_01',
      name: 'Driver One',
      email: 'driver1@campus.edu',
      assignedBusId: 'BUS_101',
      accountStatus: 'ACTIVE',
      active: true,
      createdAt: now,
      updatedAt: now,
    });

    await db.collection(COLLECTIONS.BUSES).doc('BUS_101').set({
      busId: 'BUS_101',
      busNumber: 'TN-09-1234',
      assignedRouteId: 'ROUTE_NORTH_01',
      driverId: 'DRV001',
      status: 'AVAILABLE',
      active: true,
      createdAt: now,
      updatedAt: now,
    });

    await db.collection(COLLECTIONS.ROUTES).doc('ROUTE_NORTH_01').set({
      routeId: 'ROUTE_NORTH_01',
      name: 'North Route',
      number: 'R101',
      boardingPointIds: ['BP001'],
      active: true,
      createdAt: now,
      updatedAt: now,
    });

    await db.collection(COLLECTIONS.BOARDING_POINTS).doc('BP001').set({
      boardingPointId: 'BP001',
      name: 'Central Station',
      latitude: 13.0827,
      longitude: 80.2707,
      sequence: 1,
      active: true,
      createdAt: now,
      updatedAt: now,
    });

    await db.collection(COLLECTIONS.TRIPS).doc('TRIP_101').set({
      tripId: 'TRIP_101',
      busId: 'BUS_101',
      routeId: 'ROUTE_NORTH_01',
      driverId: 'DRV001',
      direction: 'MORNING',
      status: 'ACTIVE',
      createdAt: now,
      updatedAt: now,
    });
  });

  describe('GET /health', () => {
    test('Returns 200 OK and health status', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toContain('Backend is running');
    });
  });

  describe('Authentication & Role Authorization', () => {
    test('Rejects request without authorization header', async () => {
      const res = await request(app).get('/api/v1/students/me');
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('UNAUTHORIZED');
    });

    test('Allows student to fetch personal profile', async () => {
      const res = await request(app)
        .get('/api/v1/students/me')
        .set('Authorization', studentAuthHeader);
      expect(res.status).toBe(200);
      expect(res.body.data.studentId).toBe('STU001');
    });

    test('Rejects student attempting to access admin-only endpoint', async () => {
      const res = await request(app)
        .post('/api/v1/buses')
        .set('Authorization', studentAuthHeader)
        .send({
          busNumber: 'TN-99-9999',
          assignedRouteId: 'ROUTE_NORTH_01',
        });
      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe('FORBIDDEN');
    });
  });

  describe('Morning / Evening Session Status Validation', () => {
    test('Allows valid status for MORNING session (COMING)', async () => {
      const res = await request(app)
        .patch('/api/v1/students/me/daily-status')
        .set('Authorization', studentAuthHeader)
        .send({
          session: 'MORNING',
          dailyStatus: 'WAITING',
        });
      expect(res.status).toBe(200);
      expect(res.body.data.dailyStatus).toBe('WAITING');
    });

    test('Rejects invalid evening status in MORNING session', async () => {
      const res = await request(app)
        .patch('/api/v1/students/me/daily-status')
        .set('Authorization', studentAuthHeader)
        .send({
          session: 'MORNING',
          dailyStatus: 'PLEASE_WAIT',
        });
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('INVALID_SESSION_STATUS');
    });
  });

  describe('QR Generation & Attendance Scanning Workflow', () => {
    test('Allows student to request current rotating QR token', async () => {
      const res = await request(app)
        .get('/api/v1/qr/current')
        .set('Authorization', studentAuthHeader);

      expect(res.status).toBe(200);
      expect(res.body.data.studentId).toBe('STU001');
      expect(res.body.data.qrCodeString).toBeDefined();
    });

    test('Driver scans valid student QR payload and records attendance successfully', async () => {
      const qrData = QRUtils.generateQRPayload('STU001');

      const res = await request(app)
        .post('/api/v1/attendance/scan')
        .set('Authorization', driverAuthHeader)
        .send({
          tripId: 'TRIP_101',
          qrPayload: qrData.qrCodeString,
          scanLocation: {
            latitude: 13.0827,
            longitude: 80.2707,
          },
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('BOARDED');
      expect(res.body.data.attendanceId).toBe('TRIP_101_STU001');
      expect(res.body.data.date).toBeDefined();
      expect(res.body.data.session).toBe('MORNING');
    });

    test('Rejects duplicate scan attempt for the same student and trip', async () => {
      const qrData = QRUtils.generateQRPayload('STU001');

      const res = await request(app)
        .post('/api/v1/attendance/scan')
        .set('Authorization', driverAuthHeader)
        .send({
          tripId: 'TRIP_101',
          qrPayload: qrData.qrCodeString,
        });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('DUPLICATE_ATTENDANCE');
    });
  });

  describe('Generic GPS Location Ingestion & Query', () => {
    test('Accepts GPS update from DRIVER_PHONE source', async () => {
      const res = await request(app)
        .post('/api/v1/gps/update-location')
        .set('Authorization', driverAuthHeader)
        .send({
          busId: 'BUS_101',
          latitude: 13.083,
          longitude: 80.271,
          tripId: 'TRIP_101',
          source: 'DRIVER_PHONE',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.source).toBe('DRIVER_PHONE');
    });

    test('Accepts GPS update from COLLEGE_BUS_GPS source', async () => {
      const res = await request(app)
        .post('/api/v1/gps/update-location')
        .set('Authorization', adminAuthHeader)
        .send({
          busId: 'BUS_101',
          latitude: 13.0835,
          longitude: 80.2715,
          source: 'COLLEGE_BUS_GPS',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.source).toBe('COLLEGE_BUS_GPS');
    });

    test('Rejects invalid GPS coordinates', async () => {
      const res = await request(app)
        .post('/api/v1/gps/update-location')
        .set('Authorization', driverAuthHeader)
        .send({
          busId: 'BUS_101',
          latitude: 150.0,
          longitude: 80.271,
        });

      expect(res.status).toBe(400);
    });
  });

  describe('Driver Attendance Module', () => {
    test('Driver records daily attendance', async () => {
      const res = await request(app)
        .post('/api/v1/driver-attendance')
        .set('Authorization', driverAuthHeader)
        .send({
          date: '2026-08-30',
          status: 'PRESENT',
          session: 'MORNING',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.driverId).toBe('DRV001');
      expect(res.body.data.status).toBe('PRESENT');
    });

    test('Rejects duplicate driver attendance for the same date & session', async () => {
      const res = await request(app)
        .post('/api/v1/driver-attendance')
        .set('Authorization', driverAuthHeader)
        .send({
          date: '2026-08-30',
          status: 'PRESENT',
          session: 'MORNING',
        });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('DUPLICATE_ATTENDANCE');
    });

    test('Fetches driver attendance logs', async () => {
      const res = await request(app)
        .get('/api/v1/driver-attendance')
        .set('Authorization', adminAuthHeader);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
    });
  });

  describe('Complaints Module', () => {
    let createdComplaintId: string;

    test('Student creates a new complaint', async () => {
      const res = await request(app)
        .post('/api/v1/complaints')
        .set('Authorization', studentAuthHeader)
        .send({
          busId: 'BUS_101',
          category: 'CLEANLINESS',
          description: 'Bus seats were untidy and dusty this morning.',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.category).toBe('CLEANLINESS');
      expect(res.body.data.status).toBe('PENDING');
      createdComplaintId = res.body.data.complaintId;
    });

    test('Admin resolves complaint with response', async () => {
      const res = await request(app)
        .patch(`/api/v1/complaints/${createdComplaintId}/status`)
        .set('Authorization', adminAuthHeader)
        .send({
          status: 'RESOLVED',
          adminResponse: 'Bus interior deep cleaned by sanitation staff.',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('RESOLVED');
      expect(res.body.data.adminResponse).toContain('deep cleaned');
    });
  });

  describe('Wait Requests Accept / Reject Workflow', () => {
    let waitReqId: string;

    test('Student submits a wait request (Please wait 5 minutes)', async () => {
      const res = await request(app)
        .post('/api/v1/wait-requests')
        .set('Authorization', studentAuthHeader)
        .send({
          tripId: 'TRIP_101',
          busId: 'BUS_101',
          boardingPointId: 'BP001',
          requestedWaitMinutes: 5,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.status).toBe('PENDING');
      expect(res.body.data.requestedWaitMinutes).toBe(5);
      waitReqId = res.body.data.requestId;
    });

    test('Driver accepts wait request', async () => {
      const res = await request(app)
        .post('/api/v1/wait-requests/accept')
        .set('Authorization', driverAuthHeader)
        .send({
          requestId: waitReqId,
        });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('ACCEPTED');
    });
  });

  describe('Breakdown Reporting', () => {
    test('Driver reports bus breakdown with issueType', async () => {
      const res = await request(app)
        .post('/api/v1/breakdowns')
        .set('Authorization', driverAuthHeader)
        .send({
          tripId: 'TRIP_101',
          busId: 'BUS_101',
          issueType: 'ENGINE_FAILURE',
          location: {
            latitude: 13.0827,
            longitude: 80.2707,
          },
          description: 'Engine overheating near Central Railway station',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.status).toBe('REPORTED');
      expect(res.body.data.issueType).toBe('ENGINE_FAILURE');
    });
  });

  describe('Admin Reports Module', () => {
    test('Fetches attendance analytics report', async () => {
      const res = await request(app)
        .get('/api/v1/reports/attendance?busId=BUS_101')
        .set('Authorization', adminAuthHeader);

      expect(res.status).toBe(200);
      expect(res.body.data.summary).toBeDefined();
      expect(res.body.data.summary.boarded).toBeGreaterThan(0);
    });

    test('Fetches complaints distribution report for M4 pie charts', async () => {
      const res = await request(app)
        .get('/api/v1/reports/complaints')
        .set('Authorization', adminAuthHeader);

      expect(res.status).toBe(200);
      expect(res.body.data.summary.categoryBreakdown).toBeDefined();
      expect(res.body.data.summary.categoryBreakdown.CLEANLINESS).toBe(1);
    });

    test('Fetches driver attendance summary report', async () => {
      const res = await request(app)
        .get('/api/v1/reports/driver-attendance')
        .set('Authorization', adminAuthHeader);

      expect(res.status).toBe(200);
      expect(res.body.data.summary.present).toBeGreaterThan(0);
    });

    test('Fetches system overview summary', async () => {
      const res = await request(app)
        .get('/api/v1/reports/summary')
        .set('Authorization', adminAuthHeader);

      expect(res.status).toBe(200);
      expect(res.body.data.overview.totalStudents).toBeGreaterThan(0);
      expect(res.body.data.overview.totalBuses).toBeGreaterThan(0);
    });
  });
});
