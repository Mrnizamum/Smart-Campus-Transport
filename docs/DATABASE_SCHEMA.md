# Firestore Database Schema Specification

This document defines the schema for all 14 Firestore collections utilized across the Smart Campus Transport system by Member 3 (Backend, Database & Security).

---

## 1. `users` Collection
Stores authentication metadata, system roles, and account statuses.
- **Document ID**: `userId` (Firebase Auth UID)
- **Fields**:
  - `uid` (string): Firebase Auth UID
  - `name` (string): Full name of the user
  - `email` (string): User email address
  - `phone` (string, optional): Contact telephone number
  - `role` (string): `'STUDENT' | 'DRIVER' | 'ADMIN' | 'TRANSPORT_OFFICER'`
  - `accountStatus` (string): `'ACTIVE' | 'INACTIVE'`
  - `active` (boolean): Active boolean flag
  - `createdAt` (string): ISO-8601 timestamp
  - `updatedAt` (string): ISO-8601 timestamp

---

## 2. `students` Collection
Stores profile and route allocation metadata for enrolled students.
- **Document ID**: `studentId` (e.g. `STU001`)
- **Fields**:
  - `studentId` (string): Unique institutional student identifier
  - `userId` (string): Linked `users` document UID
  - `name` (string): Student name
  - `email` (string): Student institutional email
  - `phone` (string, optional): Student phone number
  - `assignedBusId` (string): ID of the bus assigned to student
  - `assignedRouteId` (string): ID of the route assigned to student
  - `boardingPointId` (string): Assigned pickup/drop stop ID
  - `accountStatus` (string): `'ACTIVE' | 'INACTIVE'`
  - `dailyStatus` (string, optional): Morning (`WAITING`, `NOT_COMING`, `BOARDED`, `COMING`) or Evening (`PLEASE_WAIT`, `NOT_RETURNING`, `BOARDED`, `RETURNED`)
  - `active` (boolean): True if student has valid transport enrollment
  - `createdAt` (string): ISO-8601 timestamp
  - `updatedAt` (string): ISO-8601 timestamp

---

## 3. `drivers` Collection
Stores profile and bus allocation details for drivers.
- **Document ID**: `driverId` (e.g. `DRV001`)
- **Fields**:
  - `driverId` (string): Institutional driver ID
  - `userId` (string): Linked `users` document UID
  - `name` (string): Driver full name
  - `email` (string): Driver email
  - `phone` (string, optional): Driver mobile number
  - `assignedBusId` (string): Primary assigned bus ID
  - `accountStatus` (string): `'ACTIVE' | 'INACTIVE'`
  - `active` (boolean): Active status flag
  - `createdAt` (string): ISO-8601 timestamp
  - `updatedAt` (string): ISO-8601 timestamp

---

## 4. `buses` Collection
Stores physical bus metadata, operating status, and current GPS coordinates.
- **Document ID**: `busId` (e.g. `BUS_101`)
- **Fields**:
  - `busId` (string): Bus identifier
  - `busNumber` (string): Vehicle registration plate (e.g. `TN-09-1234`)
  - `assignedRouteId` (string): Primary assigned route
  - `driverId` (string, optional): Assigned driver ID
  - `status` (string): `'AVAILABLE' | 'RUNNING' | 'BREAKDOWN' | 'INACTIVE'`
  - `currentLocation` (object, optional):
    - `latitude` (number)
    - `longitude` (number)
    - `accuracy` (number, optional)
    - `timestamp` (string)
  - `lastLocationUpdate` (string, optional): ISO-8601 timestamp
  - `active` (boolean): Active flag
  - `createdAt` (string): ISO-8601 timestamp
  - `updatedAt` (string): ISO-8601 timestamp

---

## 5. `routes` Collection
Stores route definitions and ordered stop sequences.
- **Document ID**: `routeId` (e.g. `ROUTE_NORTH_01`)
- **Fields**:
  - `routeId` (string): Unique route identifier
  - `name` (string): Route name (e.g. "North Campus Express")
  - `number` (string): Route number (e.g. "R101")
  - `boardingPointIds` (array of strings): Ordered list of `boardingPointId`s
  - `active` (boolean): Active status flag
  - `createdAt` (string): ISO-8601 timestamp
  - `updatedAt` (string): ISO-8601 timestamp

---

## 6. `boardingPoints` Collection
Stores geographic stops along bus routes.
- **Document ID**: `boardingPointId` (e.g. `BP001`)
- **Fields**:
  - `boardingPointId` (string): Unique stop ID
  - `name` (string): Stop title (e.g. "Central Station Gate 2")
  - `latitude` (number): GPS latitude
  - `longitude` (number): GPS longitude
  - `routeId` (string, optional): Associated route ID
  - `sequence` (number): Stop order along route
  - `active` (boolean): Stop availability flag
  - `createdAt` (string): ISO-8601 timestamp
  - `updatedAt` (string): ISO-8601 timestamp

---

## 7. `trips` Collection
Stores active and historical morning/evening bus journeys.
- **Document ID**: `tripId` (e.g. `TRIP_101`)
- **Fields**:
  - `tripId` (string): Unique trip session ID
  - `busId` (string): Operating bus ID
  - `routeId` (string): Operating route ID
  - `driverId` (string): Operating driver ID
  - `direction` (string): `'MORNING' | 'EVENING'`
  - `status` (string): `'SCHEDULED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED'`
  - `startTime` (string, optional): Trip start ISO timestamp
  - `endTime` (string, optional): Trip end ISO timestamp
  - `currentLocation` (object, optional): Latest coordinates
  - `lastLocationUpdate` (string, optional): Timestamp of last GPS ping
  - `createdAt` (string): ISO-8601 timestamp
  - `updatedAt` (string): ISO-8601 timestamp

---

## 8. `gpsLocations` Collection (Generic GPS Telemetry)
Stores raw GPS telemetry logs decoupled from client hardware.
- **Document ID**: `locationId` (e.g. `gps_BUS_101_1788100000_abcd`)
- **Fields**:
  - `locationId` (string): Unique ping ID
  - `busId` (string): Associated bus ID
  - `tripId` (string, optional): Associated trip ID
  - `latitude` (number): Latitude coordinate
  - `longitude` (number): Longitude coordinate
  - `accuracy` (number, optional): Accuracy radius in meters
  - `speed` (number, optional): Speed in km/h
  - `heading` (number, optional): Heading in degrees (0-360)
  - `source` (string): `'DRIVER_PHONE' | 'COLLEGE_BUS_GPS' | 'VEHICLE_OBD' | 'SIMULATOR' | 'OTHER'`
  - `recordedBy` (string, optional): User ID or IoT gateway identity
  - `timestamp` (string): Event timestamp
  - `createdAt` (string): Server insertion timestamp

---

## 9. `attendance` Collection (Atomic Student Attendance)
Stores tamper-proof student boarding records.
- **Document ID**: Deterministic `${tripId}_${studentId}` (Enforces single-scan per trip)
- **Fields**:
  - `attendanceId` (string): `${tripId}_${studentId}`
  - `studentId` (string): Boarded student ID
  - `tripId` (string): Associated trip ID
  - `busId` (string): Associated bus ID
  - `routeId` (string): Associated route ID
  - `driverId` (string): Operating driver ID
  - `date` (string): Date in `YYYY-MM-DD`
  - `session` (string): `'MORNING' | 'EVENING'`
  - `time` (string): Boarding time `HH:mm:ss`
  - `boardingTime` (string): Full ISO timestamp
  - `boardingPointId` (string): Pickup boarding point
  - `location` / `scanLocation` (object, optional): Driver GPS coordinates at scan
  - `status` / `attendanceStatus` (string): `'BOARDED' | 'REJECTED'`
  - `qrPayloadNonce` (string): Cryptographic nonce preventing token replay
  - `createdAt` (string): ISO timestamp

---

## 10. `driverAttendance` Collection
Stores driver daily attendance records separate from student boarding.
- **Document ID**: `driverAttendanceId` (e.g. `dat_DRV001_2026-08-30_MORNING`)
- **Fields**:
  - `driverAttendanceId` (string): Deterministic identifier
  - `driverId` (string): Institutional driver ID
  - `date` (string): Date `YYYY-MM-DD`
  - `status` (string): `'PRESENT' | 'ABSENT'`
  - `time` (string): Time string
  - `session` (string, optional): `'MORNING' | 'EVENING'`
  - `tripId` (string, optional): Linked trip ID
  - `notes` (string, optional): Notes / reason for absence
  - `recordedBy` (string): Submitter UID
  - `createdAt` (string): ISO timestamp
  - `updatedAt` (string): ISO timestamp

---

## 11. `waitRequests` Collection
Stores student wait submissions and driver acceptance/rejection states.
- **Document ID**: `requestId` (e.g. `wait_1788100000_abcd`)
- **Fields**:
  - `requestId` (string): Unique request ID
  - `studentId` (string): Requesting student ID
  - `tripId` (string): Target trip ID
  - `busId` (string, optional): Target bus ID
  - `boardingPointId` (string): Stop ID
  - `boardingPoint` (string, optional): Stop name
  - `requestedWaitMinutes` (number): Requested hold duration (default: 5 mins)
  - `requestedWaitTime` (string): Human readable duration (e.g. "5 minutes")
  - `status` (string): `'PENDING' | 'ACCEPTED' | 'REJECTED' | 'WAITING' | 'PICKED_UP' | 'MISSED' | 'CANCELLED'`
  - `respondedBy` (string, optional): Driver UID
  - `respondedAt` (string, optional): Response ISO timestamp
  - `createdAt` (string): ISO timestamp
  - `updatedAt` (string): ISO timestamp

---

## 12. `breakdowns` Collection
Stores emergency vehicle breakdown logs.
- **Document ID**: `breakdownId` (e.g. `bkd_1788100000_abcd`)
- **Fields**:
  - `breakdownId` (string): Unique breakdown ID
  - `tripId` (string, optional): Active trip ID
  - `busId` (string): Breakdown bus ID
  - `driverId` (string): Driver ID
  - `issueType` (string): `'ENGINE_FAILURE' | 'FLAT_TYRE' | 'BRAKE_ISSUE' | 'ELECTRICAL' | 'ACCIDENT' | 'FUEL_EMPTY' | 'OVERHEATING' | 'OTHER'`
  - `location` (object): Latitude, longitude, accuracy
  - `description` (string): Breakdown explanation
  - `replacementBusId` (string, optional): Dispatched replacement bus ID
  - `status` (string): `'REPORTED' | 'BEING_HANDLED' | 'ACKNOWLEDGED' | 'RESOLVED'`
  - `createdAt` (string): ISO timestamp
  - `updatedAt` (string): ISO timestamp

---

## 13. `complaints` Collection (For M4 Pie Charts & Resolution)
Stores student feedback and incident reports.
- **Document ID**: `complaintId` (e.g. `cmp_1788100000_abcd`)
- **Fields**:
  - `complaintId` (string): Unique complaint ID
  - `studentId` (string): Submitting student ID
  - `busId` (string): Bus subject of complaint
  - `category` (string): `'RASH_DRIVING' | 'BUS_DELAY' | 'OVERCROWDING' | 'CLEANLINESS' | 'AC_ISSUE' | 'STAFF_BEHAVIOR' | 'ROUTE_DEVIATION' | 'OTHER'`
  - `description` (string): Detailed description
  - `photoUrl` (string, optional): Supporting evidence URL
  - `status` (string): `'PENDING' | 'IN_PROGRESS' | 'RESOLVED'`
  - `adminResponse` (string, optional): Officer resolution text
  - `resolvedAt` (string, optional): Resolution timestamp
  - `createdAt` (string): ISO timestamp
  - `updatedAt` (string): ISO timestamp

---

## 14. `notifications` Collection
Stores push notification logs and alerts.
- **Document ID**: `notificationId` (e.g. `notif_1788100000_abcd`)
- **Fields**:
  - `notificationId` (string): Unique notification ID
  - `userId` (string): Recipient Firebase Auth UID
  - `title` (string): Notification title
  - `body` / `message` (string): Notification message
  - `type` (string): `'BUS_APPROACHING' | 'BUS_DELAY' | 'ROUTE_CHANGE' | 'BUS_BREAKDOWN' | 'WAITING_STUDENT' | 'WAIT_ACCEPTED' | 'WAIT_REJECTED' | 'MISSED_STUDENT' | 'TRIP_STARTED' | 'TRIP_COMPLETED' | 'TRIP_UPDATE' | 'ADMIN_ANNOUNCEMENT' | 'COMPLAINT_RESOLVED'`
  - `data` (map, optional): Custom key-value pairs
  - `read` (boolean): Read flag
  - `createdAt` (string): ISO timestamp
