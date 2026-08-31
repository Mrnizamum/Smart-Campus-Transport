import { db } from '../src/config/firebase';
import { COLLECTIONS } from '../src/config/constants';
import { User, Student, Driver, Bus, Route, BoardingPoint, Trip } from '../src/types';

async function seed() {
  console.log('🌱 Starting Smart Campus Transport Database Seed...');

  const now = new Date().toISOString();

  // 1. Users
  const users: User[] = [
    {
      uid: 'admin_user_01',
      name: 'Dr. Robert Vance (Transport Director)',
      email: 'admin@campus.edu',
      role: 'ADMIN',
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      uid: 'driver_user_01',
      name: 'John Miller (Driver 1)',
      email: 'john.miller@campus.edu',
      role: 'DRIVER',
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      uid: 'driver_user_02',
      name: 'Sarah Connor (Driver 2)',
      email: 'sarah.connor@campus.edu',
      role: 'DRIVER',
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      uid: 'student_user_01',
      name: 'Alice Smith (CS Dept)',
      email: 'alice.smith@student.campus.edu',
      role: 'STUDENT',
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      uid: 'student_user_02',
      name: 'Bob Johnson (ECE Dept)',
      email: 'bob.johnson@student.campus.edu',
      role: 'STUDENT',
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      uid: 'student_user_03',
      name: 'Charlie Brown (ME Dept)',
      email: 'charlie.brown@student.campus.edu',
      role: 'STUDENT',
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      uid: 'student_user_04',
      name: 'Diana Prince (Civil Dept)',
      email: 'diana.prince@student.campus.edu',
      role: 'STUDENT',
      active: true,
      createdAt: now,
      updatedAt: now,
    },
  ];

  // 2. Boarding Points
  const boardingPoints: BoardingPoint[] = [
    {
      boardingPointId: 'BP001',
      name: 'Central Railway Station Gate 2',
      latitude: 13.0827,
      longitude: 80.2707,
      sequence: 1,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      boardingPointId: 'BP002',
      name: 'Anna Nagar West Bus Depot',
      latitude: 13.0878,
      longitude: 80.1996,
      sequence: 2,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      boardingPointId: 'BP003',
      name: 'Guindy Metro Junction',
      latitude: 13.0067,
      longitude: 80.202,
      sequence: 1,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      boardingPointId: 'BP004',
      name: 'Tambaram East Station',
      latitude: 12.9252,
      longitude: 80.1274,
      sequence: 2,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
  ];

  // 3. Routes
  const routes: Route[] = [
    {
      routeId: 'ROUTE_NORTH_01',
      name: 'North City Express (Station to Campus)',
      number: 'R101',
      boardingPointIds: ['BP001', 'BP002'],
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      routeId: 'ROUTE_SOUTH_02',
      name: 'South Corridor Line (Guindy-Tambaram)',
      number: 'R102',
      boardingPointIds: ['BP003', 'BP004'],
      active: true,
      createdAt: now,
      updatedAt: now,
    },
  ];

  // 4. Buses
  const buses: Bus[] = [
    {
      busId: 'BUS_101',
      busNumber: 'TN-09-CB-1234',
      assignedRouteId: 'ROUTE_NORTH_01',
      driverId: 'DRV001',
      status: 'AVAILABLE',
      currentLocation: {
        latitude: 13.0827,
        longitude: 80.2707,
        accuracy: 5,
        timestamp: now,
      },
      lastLocationUpdate: now,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      busId: 'BUS_102',
      busNumber: 'TN-09-CB-5678',
      assignedRouteId: 'ROUTE_SOUTH_02',
      driverId: 'DRV002',
      status: 'AVAILABLE',
      currentLocation: {
        latitude: 13.0067,
        longitude: 80.202,
        accuracy: 5,
        timestamp: now,
      },
      lastLocationUpdate: now,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
  ];

  // 5. Drivers
  const drivers: Driver[] = [
    {
      driverId: 'DRV001',
      userId: 'driver_user_01',
      name: 'John Miller',
      email: 'john.miller@campus.edu',
      assignedBusId: 'BUS_101',
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      driverId: 'DRV002',
      userId: 'driver_user_02',
      name: 'Sarah Connor',
      email: 'sarah.connor@campus.edu',
      assignedBusId: 'BUS_102',
      active: true,
      createdAt: now,
      updatedAt: now,
    },
  ];

  // 6. Students
  const students: Student[] = [
    {
      studentId: 'STU001',
      userId: 'student_user_01',
      name: 'Alice Smith',
      email: 'alice.smith@student.campus.edu',
      assignedBusId: 'BUS_101',
      assignedRouteId: 'ROUTE_NORTH_01',
      boardingPointId: 'BP001',
      dailyStatus: 'WAITING_FOR_BUS',
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      studentId: 'STU002',
      userId: 'student_user_02',
      name: 'Bob Johnson',
      email: 'bob.johnson@student.campus.edu',
      assignedBusId: 'BUS_101',
      assignedRouteId: 'ROUTE_NORTH_01',
      boardingPointId: 'BP002',
      dailyStatus: 'COMING',
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      studentId: 'STU003',
      userId: 'student_user_03',
      name: 'Charlie Brown',
      email: 'charlie.brown@student.campus.edu',
      assignedBusId: 'BUS_102',
      assignedRouteId: 'ROUTE_SOUTH_02',
      boardingPointId: 'BP003',
      dailyStatus: 'COMING',
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      studentId: 'STU004',
      userId: 'student_user_04',
      name: 'Diana Prince',
      email: 'diana.prince@student.campus.edu',
      assignedBusId: 'BUS_102',
      assignedRouteId: 'ROUTE_SOUTH_02',
      boardingPointId: 'BP004',
      dailyStatus: 'NOT_COMING',
      active: true,
      createdAt: now,
      updatedAt: now,
    },
  ];

  // 7. Trips (1 Morning, 1 Evening)
  const trips: Trip[] = [
    {
      tripId: 'TRIP_MORN_101',
      busId: 'BUS_101',
      routeId: 'ROUTE_NORTH_01',
      driverId: 'DRV001',
      direction: 'MORNING',
      status: 'ACTIVE',
      startTime: now,
      currentLocation: {
        latitude: 13.0827,
        longitude: 80.2707,
        accuracy: 5,
        timestamp: now,
      },
      lastLocationUpdate: now,
      createdAt: now,
      updatedAt: now,
    },
    {
      tripId: 'TRIP_EVE_102',
      busId: 'BUS_102',
      routeId: 'ROUTE_SOUTH_02',
      driverId: 'DRV002',
      direction: 'EVENING',
      status: 'SCHEDULED',
      createdAt: now,
      updatedAt: now,
    },
  ];

  // Batch Write to Firestore
  const batch = db.batch();

  users.forEach((u) => batch.set(db.collection(COLLECTIONS.USERS).doc(u.uid), u));
  boardingPoints.forEach((bp) => batch.set(db.collection(COLLECTIONS.BOARDING_POINTS).doc(bp.boardingPointId), bp));
  routes.forEach((r) => batch.set(db.collection(COLLECTIONS.ROUTES).doc(r.routeId), r));
  buses.forEach((b) => batch.set(db.collection(COLLECTIONS.BUSES).doc(b.busId), b));
  drivers.forEach((d) => batch.set(db.collection(COLLECTIONS.DRIVERS).doc(d.driverId), d));
  students.forEach((s) => batch.set(db.collection(COLLECTIONS.STUDENTS).doc(s.studentId), s));
  trips.forEach((t) => batch.set(db.collection(COLLECTIONS.TRIPS).doc(t.tripId), t));

  await batch.commit();
  console.log('✅ Database seeded successfully with test records!');
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed script error:', err);
  process.exit(1);
});
