# Generic GPS Telemetry Architecture

This document describes how the Smart Campus Transport backend decouples GPS ingestion from specific hardware or mobile devices, supporting both Driver Phone GPS and Dedicated College Bus GPS Trackers.

---

## 1. Architectural Philosophy

The backend is built around a **generic location telemetry interface**:
- **Prototype Ingestion**: `DRIVER_PHONE → POST /api/v1/gps/update-location → BACKEND`
- **Production Hardware Ingestion**: `COLLEGE_BUS_GPS (OBD-II / GPS Tracker) → POST /api/v1/gps/update-location → BACKEND`

The rest of the backend (live bus tracking, approaching stop alerts, attendance GPS proximity verification, admin dashboards) interacts purely with abstract bus and trip location states without knowing or caring about the underlying hardware.

---

## 2. Ingestion API

```http
POST /api/v1/gps/update-location
Content-Type: application/json
Authorization: Bearer <TOKEN>

{
  "busId": "BUS_101",
  "tripId": "TRIP_101",
  "latitude": 13.082700,
  "longitude": 80.270700,
  "accuracy": 5.2,
  "speed": 35.4,
  "heading": 180.0,
  "source": "DRIVER_PHONE" | "COLLEGE_BUS_GPS" | "VEHICLE_OBD",
  "timestamp": "2026-08-30T10:00:00.000Z"
}
```

---

## 3. Data Processing & Side Effects

Upon receiving a GPS ping, `GPSService`:
1. **Validates Coordinates**: Confirms $-90 \le \text{lat} \le 90$ and $-180 \le \text{lon} \le 180$.
2. **Stores Historical Telemetry**: Inserts a log into `gpsLocations` collection for route replay and audit logs.
3. **Updates Live Bus State**: Updates `buses/{busId}.currentLocation` and `lastLocationUpdate`.
4. **Updates Live Trip State**: If the bus is running an active trip, updates `trips/{tripId}.currentLocation`.
5. **Geofenced Proximity Alerts**: Calculates distance to upcoming stops along the route. If within 500 meters, automatically triggers FCM `BUS_APPROACHING` alerts to waiting students.

---

## 4. Seamless Hardware Transition Guide

To replace the prototype driver phone GPS with permanent vehicle-mounted GPS units:
1. Configure the hardware tracker / cellular IoT modem to send HTTP POST requests to `/api/v1/gps/update-location` with `"source": "COLLEGE_BUS_GPS"`.
2. Authenticate the tracker using a secure device service token.
3. **Zero backend code changes are required.** The student app, driver app, attendance engine, and admin dashboard continue operating seamlessly.
