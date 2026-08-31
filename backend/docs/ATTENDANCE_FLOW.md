# End-to-End Attendance Verification Pipeline

This document explains the authoritative 18-step verification pipeline executed by Member 3 upon receiving an attendance scan.

---

## The 18-Step Verification Sequence

When the Driver App submits `POST /api/v1/attendance/scan`:

1. **Driver Authentication**: Validates Bearer Firebase ID token on the request.
2. **Driver Registration Check**: Verifies driver profile exists in `drivers` collection.
3. **Driver Account Active Check**: Ensures driver account status is `ACTIVE`.
4. **Trip Existence Check**: Confirms `tripId` exists in Firestore `trips` collection.
5. **Trip Active State Check**: Asserts `trip.status === 'ACTIVE'`. Rejects if `COMPLETED` or `CANCELLED`.
6. **Driver Trip Authorization**: Verifies `trip.driverId === driver.driverId`.
7. **Bus Existence Check**: Confirms the operating bus exists in `buses` collection.
8. **Bus Allocation Match**: Confirms bus is assigned to the driver and active trip.
9. **Cryptographic QR Validation**: Computes server-side HMAC-SHA256 and verifies token signature.
10. **Timestamp & Expiry Validation**: Verifies QR was generated within the last 10 minutes (600s).
11. **Student Extraction**: Resolves authentic `studentId` from the cryptographically verified token.
12. **Student Active Profile Check**: Confirms student is registered and has `active: true`.
13. **Route Allocation Check**: Ensures `student.assignedRouteId === trip.routeId`.
14. **Bus Allocation Check**: Ensures `student.assignedBusId === trip.busId`.
15. **Morning / Evening Direction Check**: Verifies trip session direction (`MORNING` vs `EVENING`).
16. **GPS Distance Proximity Check**: If scan location is provided, calculates Haversine distance between driver scan coordinates and bus/boarding point. Rejects if distance $> 100\text{m}$ (`GPS_TOO_FAR`).
17. **Duplicate Attendance Check**: Queries deterministic document key `${tripId}_${studentId}` in Firestore.
18. **Atomic Boarding Creation**: In a single atomic Firestore transaction, writes the attendance record with `date`, `session`, `time`, `boardingPointId`, and `status = 'BOARDED'`.

---

## Error Handling & Response Codes

| Failure Condition | Status Code | Error Code |
|---|---|---|
| Invalid / Expired Firebase Token | 401 | `UNAUTHORIZED` / `INVALID_TOKEN` |
| Driver not assigned to trip | 403 | `DRIVER_NOT_AUTHORIZED` |
| Trip completed or cancelled | 400 | `TRIP_NOT_ACTIVE` |
| Tampered or invalid QR payload | 400 | `INVALID_QR` |
| QR token older than 10 minutes | 400 | `QR_EXPIRED` |
| Student assigned to different bus/route | 400 | `WRONG_BUS` / `WRONG_ROUTE` |
| Student already scanned for this trip | 409 | `DUPLICATE_ATTENDANCE` |
| Driver GPS $> 100\text{m}$ from stop | 400 | `GPS_TOO_FAR` |
