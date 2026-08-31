# Driver Attendance System Specification

This document defines the Driver Attendance system built by Member 3, operating independently from student boarding attendance.

---

## 1. System Separation
- **Student Attendance**: Managed per student per trip via dynamic QR scan. Records boarding into `attendance` collection.
- **Driver Attendance**: Managed per driver per day/session into `driverAttendance` collection. Records duty reporting status (`PRESENT` or `ABSENT`).

---

## 2. Driver Attendance Schema
- `driverAttendanceId`: Deterministic ID `dat_${driverId}_${date}_${session}`
- `driverId`: Institutional driver ID
- `date`: `YYYY-MM-DD`
- `status`: `'PRESENT' | 'ABSENT'`
- `time`: Duty check-in time `HH:mm:ss`
- `session`: `'MORNING' | 'EVENING'`
- `tripId`: Optional active trip reference
- `notes`: Optional duty notes or leave reason
- `recordedBy`: User UID of driver (self-marking) or admin

---

## 3. APIs

### Record Attendance:
```http
POST /api/v1/driver-attendance
Authorization: Bearer <DRIVER_OR_ADMIN_TOKEN>
Content-Type: application/json

{
  "date": "2026-08-30",
  "status": "PRESENT",
  "session": "MORNING"
}
```

### Query Attendance Logs:
```http
GET /api/v1/driver-attendance?driverId=DRV001&date=2026-08-30
Authorization: Bearer <ADMIN_OR_DRIVER_TOKEN>
```

### Query Summary Report:
```http
GET /api/v1/reports/driver-attendance?date=2026-08-30
Authorization: Bearer <ADMIN_TOKEN>
```
