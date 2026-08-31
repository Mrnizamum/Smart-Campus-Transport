# SMART CAMPUS TRANSPORT INTELLIGENCE SYSTEM — BACKEND ENGINE

> **Authoritative, Real-Time Node.js / TypeScript / Firebase Backend**
> Built for College Transportation Systems with 10-Minute Cryptographic Rotating QR Attendance & GPS Verification.

---

## 🚌 System Architecture Overview

The backend acts as the central **brain** of the Smart Campus Transport system. Frontend clients (Student App, Driver App, Admin Web Dashboard) interact exclusively via REST APIs.

```
Client Applications (Student App / Driver App / Admin Dashboard)
                  │
                  ▼  REST API (JSON)
       Node.js + Express (TypeScript)
                  │
  ┌───────────────┼───────────────┐
  ▼               ▼               ▼
Middleware    Services       Repositories
(Auth/Roles/  (QR/Attendance/ (Firestore Layer)
RateLimit)    GPS/Notify)         │
                                  ▼
                        Firebase Admin SDK
                                  │
          ┌───────────────────────┼───────────────────────┐
          ▼                       ▼                       ▼
Firebase Authentication    Cloud Firestore    Firebase Cloud Messaging
```

---

## 🛠️ Technology Stack

* **Runtime**: Node.js (v18+ / v20+ / v22+)
* **Language**: TypeScript (v5.7+)
* **Framework**: Express.js
* **Database & Auth**: Firebase Admin SDK (Cloud Firestore, Firebase Authentication, Cloud Messaging)
* **Request Validation**: Zod
* **Security**: Helmet, CORS, Express Rate Limit, HMAC-SHA256 Signatures
* **Testing Framework**: Jest + Supertest + ts-jest

---

## 📁 Repository Folder Structure

```
src/
├── config/             # Environment, Firebase Admin SDK, and System Constants
├── middleware/         # Auth (Firebase ID Token), Roles, Rate Limiting, Error Handling
├── routes/             # Express API Routers (Auth, Students, Drivers, Buses, Trips, Attendance, etc.)
├── controllers/        # Request & Response Handlers
├── services/           # Core Business Logic (Rotating QR, 18-step Attendance, GPS, FCM)
├── repositories/       # Firestore Data Access Layer
├── validators/         # Zod Request Schemas
├── utils/              # Cryptographic QR Generator, Haversine GPS Distance, Structured Logger
├── types/              # TypeScript Interfaces & Express Request Extensions
├── app.ts              # Express App setup & middleware pipeline
└── server.ts           # Server listener entrypoint

firebase/
├── firestore.rules     # Production Cloud Firestore Security Rules
└── firestore.indexes.json # Custom query composite indexes

scripts/
└── seed.ts             # Development & testing seed script

tests/                  # Comprehensive Jest Integration & Unit Tests
docs/                   # Technical Architecture Documentation
```

---

## 🚀 Quick Start Guide

### 1. Environment Setup

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Ensure variables are configured:

```env
NODE_ENV=development
PORT=5000
API_PREFIX=/api/v1
QR_SECRET_KEY=super-secret-smart-campus-transport-qr-key-2026-secure
QR_ROTATION_INTERVAL_SECONDS=600
ATTENDANCE_GPS_RADIUS_METERS=100
FIREBASE_PROJECT_ID=smart-campus-transport-dev
```

### 2. Installation

Install all required dependencies:

```bash
npm install
```

### 3. Build & Run Locally

```bash
# Start development server with auto-reload (tsx watch)
npm run dev

# Or build TypeScript for production
npm run build
npm start
```

### 4. Seed Database

To populate local emulators or Firestore with sample test data (1 Admin, 2 Drivers, 4 Students, 2 Buses, 2 Routes, 4 Stops, 2 Trips):

```bash
npm run seed
```

### 5. Run Test Suite

Run the full automated unit & integration test suite (16 tests across Auth, Roles, QR, GPS, and Attendance):

```bash
npm run test
```

---

## 🔐 Key Features & Technical Principles

### 1. 10-Minute Cryptographic Rotating QR System
* QR codes rotate automatically every **10 minutes**.
* Cryptographically signed server-side using **HMAC-SHA256** with `QR_SECRET_KEY`.
* Contains `studentId`, `timestampWindow`, `nonce`, and `signature`.
* Prevents screenshot sharing, replay attacks, and identity forgery.
* Expiration strictly enforced by backend (clients cannot fake validity).

### 2. Authoritative 18-Check Attendance Verification
When a driver scans a student QR code via `POST /api/v1/attendance/scan`:
1. Driver token verification & active check
2. Driver trip assignment verification
3. Trip status check (`ACTIVE` only)
4. Bus & route validity check
5. Cryptographic QR HMAC signature verification
6. 10-minute rotation expiration check
7. Student profile & assignment match (`assignedBusId`, `assignedRouteId`)
8. Morning/Evening direction compatibility check
9. GPS distance verification (student/driver proximity check within 100m radius)
10. **Atomic Concurrency Protection**: Deterministic key `${tripId}_${studentId}` written inside a **Firestore Transaction** to prevent duplicate scans.

### 3. Bus Approach & Emergency Breakdown Notifications
* Driver sends periodic live GPS location updates (`POST /trips/:id/location`).
* System calculates distance to route boarding points and triggers `BUS_APPROACHING` notifications with 10-minute cooldown deduplication.
* Driver breakdown reports immediately update bus status to `BREAKDOWN` and notify affected students on the route.

---

## 📚 Technical Documentation & Resources

* [QR_SECURITY.md](file:///E:/Smart-Campus-Transport/docs/QR_SECURITY.md) — Cryptographic rotating QR algorithm detailed breakdown.
* [ATTENDANCE_FLOW.md](file:///E:/Smart-Campus-Transport/docs/ATTENDANCE_FLOW.md) — 18-step verification pipeline & transaction lock diagram.
* [DATABASE_SCHEMA.md](file:///E:/Smart-Campus-Transport/docs/DATABASE_SCHEMA.md) — Complete Firestore document schema & field types.
* [API.md](file:///E:/Smart-Campus-Transport/docs/API.md) — Full API reference manual with JSON request/response examples.
* [Postman Collection](file:///E:/Smart-Campus-Transport/Smart-Campus-Transport-Backend.postman_collection.json) — Ready-to-import Postman workspace.
