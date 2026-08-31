import request from 'supertest';
import app from '../src/app';
import { db } from '../src/config/firebase';
import { COLLECTIONS } from '../src/config/constants';
import { QRUtils } from '../src/utils/qr';

describe('Attendance Edge Cases and 18-Step Verification Pipeline', () => {
  const driverAuthHeader = 'Bearer TEST_TOKEN:driver_user_02';
  const unauthorizedDriverHeader = 'Bearer TEST_TOKEN:driver_user_unauth';

  beforeAll(async () => {
    const now = new Date().toISOString();

    // Setup driver 2
    await db.collection(COLLECTIONS.USERS).doc('driver_user_02').set({
      uid: 'driver_user_02',
      name: 'Driver Two',
      email: 'driver2@campus.edu',
      role: 'DRIVER',
      accountStatus: 'ACTIVE',
      active: true,
      createdAt: now,
      updatedAt: now,
    });

    await db.collection(COLLECTIONS.DRIVERS).doc('DRV002').set({
      driverId: 'DRV002',
      userId: 'driver_user_02',
      name: 'Driver Two',
      email: 'driver2@campus.edu',
      assignedBusId: 'BUS_202',
      accountStatus: 'ACTIVE',
      active: true,
      createdAt: now,
      updatedAt: now,
    });

    // Unauthorized Driver
    await db.collection(COLLECTIONS.USERS).doc('driver_user_unauth').set({
      uid: 'driver_user_unauth',
      name: 'Driver Unauth',
      email: 'driverunauth@campus.edu',
      role: 'DRIVER',
      accountStatus: 'ACTIVE',
      active: true,
      createdAt: now,
      updatedAt: now,
    });

    await db.collection(COLLECTIONS.DRIVERS).doc('DRV999').set({
      driverId: 'DRV999',
      userId: 'driver_user_unauth',
      name: 'Driver Unauth',
      email: 'driverunauth@campus.edu',
      assignedBusId: 'BUS_999',
      accountStatus: 'ACTIVE',
      active: true,
      createdAt: now,
      updatedAt: now,
    });

    // Setup Bus 202
    await db.collection(COLLECTIONS.BUSES).doc('BUS_202').set({
      busId: 'BUS_202',
      busNumber: 'TN-09-5678',
      assignedRouteId: 'ROUTE_SOUTH_02',
      driverId: 'DRV002',
      status: 'RUNNING',
      currentLocation: {
        latitude: 13.0000,
        longitude: 80.2000,
      },
      active: true,
      createdAt: now,
      updatedAt: now,
    });

    // Setup Route
    await db.collection(COLLECTIONS.ROUTES).doc('ROUTE_SOUTH_02').set({
      routeId: 'ROUTE_SOUTH_02',
      name: 'South Route',
      number: 'R202',
      boardingPointIds: ['BP202'],
      active: true,
      createdAt: now,
      updatedAt: now,
    });

    // Setup Boarding Point
    await db.collection(COLLECTIONS.BOARDING_POINTS).doc('BP202').set({
      boardingPointId: 'BP202',
      name: 'South Gate',
      latitude: 13.0000,
      longitude: 80.2000,
      sequence: 1,
      active: true,
      createdAt: now,
      updatedAt: now,
    });

    // Setup Student 2
    await db.collection(COLLECTIONS.STUDENTS).doc('STU002').set({
      studentId: 'STU002',
      userId: 'student_user_02',
      name: 'Student Two',
      email: 'student2@campus.edu',
      assignedBusId: 'BUS_202',
      assignedRouteId: 'ROUTE_SOUTH_02',
      boardingPointId: 'BP202',
      accountStatus: 'ACTIVE',
      active: true,
      createdAt: now,
      updatedAt: now,
    });

    // Setup Inactive Student
    await db.collection(COLLECTIONS.STUDENTS).doc('STU_INACTIVE').set({
      studentId: 'STU_INACTIVE',
      userId: 'student_inactive',
      name: 'Student Inactive',
      email: 'inactive@campus.edu',
      assignedBusId: 'BUS_202',
      assignedRouteId: 'ROUTE_SOUTH_02',
      boardingPointId: 'BP202',
      accountStatus: 'INACTIVE',
      active: false,
      createdAt: now,
      updatedAt: now,
    });

    // Setup Active Trip
    await db.collection(COLLECTIONS.TRIPS).doc('TRIP_202').set({
      tripId: 'TRIP_202',
      busId: 'BUS_202',
      routeId: 'ROUTE_SOUTH_02',
      driverId: 'DRV002',
      direction: 'MORNING',
      status: 'ACTIVE',
      currentLocation: {
        latitude: 13.0000,
        longitude: 80.2000,
      },
      createdAt: now,
      updatedAt: now,
    });

    // Setup Completed Trip
    await db.collection(COLLECTIONS.TRIPS).doc('TRIP_COMPLETED').set({
      tripId: 'TRIP_COMPLETED',
      busId: 'BUS_202',
      routeId: 'ROUTE_SOUTH_02',
      driverId: 'DRV002',
      direction: 'MORNING',
      status: 'COMPLETED',
      createdAt: now,
      updatedAt: now,
    });
  });

  test('Rejects attendance scan if driver is not assigned to the trip', async () => {
    const qrData = QRUtils.generateQRPayload('STU002');

    const res = await request(app)
      .post('/api/v1/attendance/scan')
      .set('Authorization', unauthorizedDriverHeader)
      .send({
        tripId: 'TRIP_202',
        qrPayload: qrData.qrCodeString,
      });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('DRIVER_NOT_AUTHORIZED');
  });

  test('Rejects attendance scan if trip is not active (e.g. COMPLETED)', async () => {
    const qrData = QRUtils.generateQRPayload('STU002');

    const res = await request(app)
      .post('/api/v1/attendance/scan')
      .set('Authorization', driverAuthHeader)
      .send({
        tripId: 'TRIP_COMPLETED',
        qrPayload: qrData.qrCodeString,
      });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('TRIP_NOT_ACTIVE');
  });

  test('Rejects attendance scan for inactive student profile', async () => {
    const qrData = QRUtils.generateQRPayload('STU_INACTIVE');

    const res = await request(app)
      .post('/api/v1/attendance/scan')
      .set('Authorization', driverAuthHeader)
      .send({
        tripId: 'TRIP_202',
        qrPayload: qrData.qrCodeString,
      });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('STUDENT_NOT_ASSIGNED');
  });

  test('Rejects attendance scan when GPS distance exceeds allowed radius threshold', async () => {
    const qrData = QRUtils.generateQRPayload('STU002');

    // 10km away from bus location
    const res = await request(app)
      .post('/api/v1/attendance/scan')
      .set('Authorization', driverAuthHeader)
      .send({
        tripId: 'TRIP_202',
        qrPayload: qrData.qrCodeString,
        scanLocation: {
          latitude: 13.1000,
          longitude: 80.3000,
        },
      });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('GPS_TOO_FAR');
  });

  test('Accepts attendance scan when GPS is within proximity', async () => {
    const qrData = QRUtils.generateQRPayload('STU002');

    const res = await request(app)
      .post('/api/v1/attendance/scan')
      .set('Authorization', driverAuthHeader)
      .send({
        tripId: 'TRIP_202',
        qrPayload: qrData.qrCodeString,
        scanLocation: {
          latitude: 13.00001,
          longitude: 80.20001,
        },
      });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('BOARDED');
  });

  test('Returns 404 RESOURCE_NOT_FOUND when querying non-existent attendance ID', async () => {
    const res = await request(app)
      .get('/api/v1/attendance/NON_EXISTENT_RECORD_ID')
      .set('Authorization', driverAuthHeader);

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('RESOURCE_NOT_FOUND');
    expect(res.body.error.message).toContain('Attendance record not found');
  });
});

