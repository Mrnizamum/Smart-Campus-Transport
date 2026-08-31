import { db } from '../src/config/firebase';
import { COLLECTIONS } from '../src/config/constants';

export async function seedStandardUsers() {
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
}
