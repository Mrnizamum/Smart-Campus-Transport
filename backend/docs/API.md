# Smart Campus Transport REST API Specification (Member 3)

Base URL: `/api/v1`

---

## 1. Authentication & Users
- `POST /auth/register` (Register new user account)
- `POST /auth/login` (Verify credentials and return user profile)
- `GET /auth/me` (Fetch current authenticated user profile)

---

## 2. Student Profile & Status
- `GET /students/me` (Fetch student profile)
- `GET /students/me/transport` (Fetch student's assigned bus, route, and stop)
- `PATCH /students/me/daily-status` (or `/students/me/status`) (Update student's session travel status)
  - Payload: `{ "session": "MORNING" | "EVENING", "dailyStatus": "WAITING" | "NOT_COMING" | "PLEASE_WAIT" | "NOT_RETURNING" }`
  - Validates session compatibility (rejects cross-session statuses with 400 `INVALID_SESSION_STATUS`).

---

## 3. QR Dynamic Attendance System
- `GET /qr/current` (Student retrieves 10-minute dynamic signed QR code)
- `POST /attendance/scan` (or `/attendance/validate-qr`)
  - Driver scans student QR code and submits payload.
  - Payload: `{ "tripId": "TRIP_101", "qrPayload": "<signed_qr_payload>", "scanLocation": { "latitude": 13.0827, "longitude": 80.2707 } }`
  - Executes 18-step atomic server-side verification.
  - Returns `BOARDED` or throws structured errors (e.g. `DUPLICATE_ATTENDANCE`, `GPS_TOO_FAR`, `QR_EXPIRED`, `WRONG_BUS`).

---

## 4. Driver Attendance (Separate from Student Boarding)
- `POST /driver-attendance`
  - Records driver daily attendance (`status`: `PRESENT` | `ABSENT`, `session`: `MORNING` | `EVENING`).
- `GET /driver-attendance`
  - Queries driver attendance records with filters (`driverId`, `date`, `status`, `session`).
- `GET /driver-attendance/:id`
  - Retrieves single driver attendance record.

---

## 5. Generic GPS Tracking System
- `POST /gps/update-location` (and `/gps/location`)
  - Ingests GPS telemetry from any hardware or app source.
  - Payload:
    ```json
    {
      "busId": "BUS_101",
      "latitude": 13.0827,
      "longitude": 80.2707,
      "tripId": "TRIP_101",
      "timestamp": "2026-08-30T10:00:00Z",
      "source": "DRIVER_PHONE" | "COLLEGE_BUS_GPS"
    }
    ```
- `GET /gps/bus/:busId` (Fetch latest known coordinates for bus)
- `GET /gps/trip/:tripId` (Fetch historical breadcrumb coordinates for trip)

---

## 6. Wait Requests
- `POST /wait-requests` (and `/wait-request`)
  - Student creates a hold request: `{ "tripId": "TRIP_101", "requestedWaitMinutes": 5, "boardingPointId": "BP001" }`.
- `POST /wait-requests/accept` (and `/wait-request/accept`)
  - Driver/Admin accepts wait request: `{ "requestId": "wait_123" }`. Triggers push notification `WAIT_ACCEPTED`.
- `POST /wait-requests/reject` (and `/wait-request/reject`)
  - Driver/Admin rejects wait request: `{ "requestId": "wait_123", "reason": "Traffic delay" }`. Triggers `WAIT_REJECTED`.
- `GET /wait-requests` (Query by `tripId` or `studentId`)

---

## 7. Breakdown Emergency Reporting
- `POST /breakdowns` (or `/breakdowns/report`)
  - Driver reports issue: `{ "busId": "BUS_101", "tripId": "TRIP_101", "issueType": "ENGINE_FAILURE", "location": { "latitude": 13.08, "longitude": 80.27 }, "description": "Engine smoke" }`.
  - Dispatches `BUS_BREAKDOWN` alerts to Admin and route students.
- `GET /breakdowns` (List all reported breakdowns)
- `PATCH /breakdowns/:id/status` (Update status to `BEING_HANDLED`, `RESOLVED`, dispatch replacement bus)

---

## 8. Student Complaints System (For M4 Pie Charts)
- `POST /complaints`
  - Student submits complaint: `{ "busId": "BUS_101", "category": "RASH_DRIVING" | "CLEANLINESS" | "AC_ISSUE" | "BUS_DELAY" | "OVERCROWDING" | "STAFF_BEHAVIOR" | "ROUTE_DEVIATION" | "OTHER", "description": "...", "photoUrl": "..." }`.
- `GET /complaints`
  - Query complaints with filters: `?busId=...&category=...&status=...&studentId=...`.
- `GET /complaints/:id`
  - Retrieve single complaint details.
- `PATCH /complaints/:id/status`
  - Admin resolves complaint: `{ "status": "RESOLVED", "adminResponse": "Driver counseled and re-trained." }`. Dispatches `COMPLAINT_RESOLVED` push alert.

---

## 9. Admin Reports & Analytics (M4 Integration)
- `GET /reports/attendance`
  - Provides attendance summaries and filtering by date, bus, route, session, and boarding stats.
- `GET /reports/complaints`
  - Aggregates category-wise, bus-wise, and status-wise distribution data formatted directly for M4 Admin Dashboard pie charts.
- `GET /reports/driver-attendance`
  - Aggregates driver presence/absence percentages and per-driver attendance logs.
- `GET /reports/summary` (or `GET /admin/overview`)
  - System-wide KPIs: active trips, bus fleet statuses, total attendance, open breakdowns, and pending complaints.

---

## 10. Push Notifications
- `POST /notifications/send` (Send targeted FCM notification and persist in Firestore)
- `GET /notifications` (Retrieve recipient's notifications)
- `PATCH /notifications/:id/read` (Mark notification as read)
