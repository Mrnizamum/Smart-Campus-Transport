export type UserRole = 'STUDENT' | 'DRIVER' | 'ADMIN' | 'TRANSPORT_OFFICER';

export type AccountStatus = 'ACTIVE' | 'INACTIVE';

export interface User {
  uid: string;
  userId?: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  accountStatus?: AccountStatus;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export type MorningDailyStatus = 'WAITING' | 'NOT_COMING' | 'BOARDED' | 'COMING';
export type EveningDailyStatus = 'PLEASE_WAIT' | 'NOT_RETURNING' | 'BOARDED' | 'RETURNED';
export type StudentDailyStatus = MorningDailyStatus | EveningDailyStatus;

export interface Student {
  studentId: string;
  userId: string;
  name: string;
  email: string;
  phone?: string;
  assignedBusId: string;
  busId?: string;
  assignedRouteId: string;
  routeId?: string;
  boardingPointId: string;
  accountStatus?: AccountStatus;
  dailyStatus?: StudentDailyStatus;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Driver {
  driverId: string;
  userId: string;
  name: string;
  email: string;
  phone?: string;
  assignedBusId: string;
  busId?: string;
  accountStatus?: AccountStatus;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export type BusStatus = 'AVAILABLE' | 'RUNNING' | 'BREAKDOWN' | 'INACTIVE';

export interface LocationCoordinates {
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp?: string;
}

export interface Bus {
  busId: string;
  busNumber: string;
  assignedRouteId: string;
  routeId?: string;
  driverId?: string;
  status: BusStatus;
  currentLocation?: LocationCoordinates;
  lastLocationUpdate?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Route {
  routeId: string;
  name: string;
  routeName?: string;
  number: string;
  boardingPointIds: string[];
  stops?: string[];
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BoardingPoint {
  boardingPointId: string;
  stopId?: string;
  name: string;
  stopName?: string;
  latitude: number;
  longitude: number;
  routeId?: string;
  sequence: number;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type TripDirection = 'MORNING' | 'EVENING';
export type TripStatus = 'SCHEDULED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';

export interface Trip {
  tripId: string;
  busId: string;
  routeId: string;
  driverId: string;
  direction: TripDirection;
  status: TripStatus;
  startTime?: string;
  endTime?: string;
  currentLocation?: LocationCoordinates;
  lastLocationUpdate?: string;
  createdAt: string;
  updatedAt: string;
}

export type GPSLocationSource =
  | 'DRIVER_PHONE'
  | 'COLLEGE_BUS_GPS'
  | 'VEHICLE_OBD'
  | 'SIMULATOR'
  | 'OTHER';

export interface GPSLocation {
  locationId: string;
  busId: string;
  tripId?: string;
  latitude: number;
  longitude: number;
  accuracy?: number;
  speed?: number;
  heading?: number;
  timestamp: string;
  source: GPSLocationSource;
  recordedBy?: string;
  createdAt: string;
}

export type AttendanceStatus = 'BOARDED' | 'REJECTED';

export interface Attendance {
  attendanceId: string; // Deterministic: `${tripId}_${studentId}`
  studentId: string;
  tripId: string;
  busId: string;
  routeId: string;
  driverId: string;
  date: string; // YYYY-MM-DD
  session: TripDirection; // MORNING | EVENING
  time: string; // ISO / HH:mm:ss
  boardingTime: string;
  boardingPointId: string;
  location?: LocationCoordinates;
  scanLocation?: LocationCoordinates;
  status: AttendanceStatus;
  attendanceStatus?: AttendanceStatus;
  qrPayloadNonce: string;
  createdAt: string;
}

export type DriverAttendanceStatus = 'PRESENT' | 'ABSENT';

export interface DriverAttendance {
  driverAttendanceId: string;
  driverId: string;
  date: string; // YYYY-MM-DD
  status: DriverAttendanceStatus;
  time: string;
  session?: TripDirection;
  tripId?: string;
  notes?: string;
  recordedBy: string;
  createdAt: string;
  updatedAt: string;
}

export type WaitStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'WAITING'
  | 'PICKED_UP'
  | 'MISSED'
  | 'CANCELLED';

export interface WaitRequest {
  requestId: string;
  studentId: string;
  tripId: string;
  busId?: string;
  boardingPointId: string;
  boardingPoint?: string;
  requestedWaitMinutes?: number;
  requestedWaitTime?: string;
  status: WaitStatus;
  respondedBy?: string;
  respondedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type BreakdownIssueType =
  | 'ENGINE_FAILURE'
  | 'FLAT_TYRE'
  | 'BRAKE_ISSUE'
  | 'ELECTRICAL'
  | 'ACCIDENT'
  | 'FUEL_EMPTY'
  | 'OVERHEATING'
  | 'OTHER';

export type BreakdownStatus =
  | 'REPORTED'
  | 'BEING_HANDLED'
  | 'ACKNOWLEDGED'
  | 'RESOLVED';

export interface Breakdown {
  breakdownId: string;
  tripId?: string;
  busId: string;
  driverId: string;
  issueType?: BreakdownIssueType;
  location: LocationCoordinates;
  description: string;
  replacementBusId?: string;
  status: BreakdownStatus;
  createdAt: string;
  updatedAt: string;
}

export type ComplaintCategory =
  | 'RASH_DRIVING'
  | 'BUS_DELAY'
  | 'OVERCROWDING'
  | 'CLEANLINESS'
  | 'AC_ISSUE'
  | 'STAFF_BEHAVIOR'
  | 'ROUTE_DEVIATION'
  | 'OTHER';

export type ComplaintStatus = 'PENDING' | 'IN_PROGRESS' | 'RESOLVED';

export interface Complaint {
  complaintId: string;
  studentId: string;
  busId: string;
  category: ComplaintCategory;
  description: string;
  photoUrl?: string;
  status: ComplaintStatus;
  adminResponse?: string;
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type NotificationType =
  | 'BUS_APPROACHING'
  | 'BUS_DELAY'
  | 'ROUTE_CHANGE'
  | 'BUS_BREAKDOWN'
  | 'WAITING_STUDENT'
  | 'WAIT_ACCEPTED'
  | 'WAIT_REJECTED'
  | 'MISSED_STUDENT'
  | 'TRIP_STARTED'
  | 'TRIP_COMPLETED'
  | 'TRIP_UPDATE'
  | 'ADMIN_ANNOUNCEMENT'
  | 'COMPLAINT_RESOLVED';

export interface Notification {
  notificationId: string;
  userId: string;
  title: string;
  body: string;
  message?: string;
  type: NotificationType;
  data?: Record<string, string>;
  read: boolean;
  createdAt: string;
}

export interface AuthenticatedUser {
  uid: string;
  email?: string;
  role: UserRole;
  studentId?: string;
  driverId?: string;
}

export interface QRPayload {
  studentId: string;
  timestamp: number;
  nonce: string;
  signature: string;
}
