# Team Integration & Interface Contracts (M3 ↔ M1, M2, M4, M5)

This document establishes the official integration contract between Member 3 (Backend Developer) and all other team members.

---

## 1. M3 ↔ M1 (Student App)
Student App consumes:
- `POST /api/v1/auth/login` (Student authentication)
- `GET /api/v1/students/me` (Profile and transport info)
- `GET /api/v1/qr/current` (Dynamic 10-minute rotating QR code for boarding)
- `PATCH /api/v1/students/me/daily-status` (Morning/Evening attendance intention)
- `POST /api/v1/wait-requests` (Submit "Please wait 5 minutes" request)
- `POST /api/v1/complaints` (Submit complaint against a bus)
- `GET /api/v1/notifications` (Receive breakdown, delay, and wait acceptance alerts)

---

## 2. M3 ↔ M2 (Driver App)
Driver App consumes:
- `POST /api/v1/driver-attendance` (Driver duty check-in)
- `POST /api/v1/trips/start` & `POST /api/v1/trips/end` (Trip lifecycle management)
- `POST /api/v1/gps/update-location` (Real-time telemetry pings)
- `POST /api/v1/attendance/scan` (Send scanned student QR to backend for 18-step verification)
- `GET /api/v1/wait-requests` (View student hold requests)
- `POST /api/v1/wait-requests/accept` & `/reject` (Accept or decline wait request)
- `POST /api/v1/breakdowns` (Report emergency bus breakdown)

---

## 3. M3 ↔ M4 (Admin Dashboard)
Admin Dashboard consumes:
- `GET /api/v1/admin/overview` & `GET /api/v1/reports/summary` (System health KPIs)
- `GET /api/v1/reports/attendance` (Daily attendance records and route filters)
- `GET /api/v1/reports/complaints` (Aggregated category/bus data for Pie Charts)
- `GET /api/v1/reports/driver-attendance` (Driver duty logs and presence rates)
- `PATCH /api/v1/complaints/:id/status` (Admin complaint resolution)
- `PATCH /api/v1/breakdowns/:id/status` (Breakdown handling & replacement dispatch)

---

## 4. M3 ↔ M5 (API Integration & Testing Protocol)
- **Role Boundary**: M5 tests and verifies API contracts. M5 must not modify core backend logic.
- **Issue Resolution Protocol**:
  1. M5 executes automated integration tests and identifies any schema or status code discrepancies.
  2. M5 files an issue report referencing endpoint, payload, and expected behavior.
  3. M3 patches backend logic, updates test suites, and verifies via `npm run test`.
  4. M5 re-tests and confirms compliance.
