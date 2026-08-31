# Rotating Dynamic QR Security & Cryptographic Verification

This document outlines the cryptographic architecture and fraud prevention model designed by Member 3 (Backend, Database & Security).

---

## 1. Threat Model & Design Goals
Static QR codes (printed cards or static screenshots) are vulnerable to:
1. **Proxy Attendance / Screenshot Sharing**: A student screenshots their QR code and sends it to a classmate or friend to scan on their behalf.
2. **Replay Attacks**: A recorded QR code is reused across multiple days or trips.
3. **Identity Spoofing & Tampering**: A client manually creates or alters the student ID in the payload.

---

## 2. Dynamic 10-Minute QR Architecture

```
Student App (M1)              Backend (M3)                    Driver App (M2)
     |                              |                                |
     |--- GET /api/v1/qr/current -->|                                |
     |                              | 1. Generate Timestamp & Nonce  |
     |                              | 2. Sign HMAC-SHA256(studentId, |
     |                              |    timestamp, nonce, SECRET)   |
     |                              | 3. Encode Base64 payload       |
     |<-- Signed QR Code Payload ---|                                |
     |                              |                                |
     |=== Student shows QR =========|===============================>|
     |                              |                                |-- Scans QR code
     |                              |<-- POST /attendance/scan ------|
     |                              | 1. Cryptographic HMAC check    |
     |                              | 2. Timestamp within 10 min     |
     |                              | 3. Student assignment check    |
     |                              | 4. Firestore atomic check      |
     |                              |--- Return BOARDED ------------>|
```

---

## 3. Cryptographic Token Payload
The QR token is a Base64-encoded JSON string:
```json
{
  "studentId": "STU001",
  "timestamp": 1788100000000,
  "nonce": "a1b2c3d4e5f6",
  "signature": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
}
```

### Signature Computation:
$$\text{Signature} = \text{HMAC-SHA256}(\text{SECRET\_KEY}, \text{studentId} + \text{timestamp} + \text{nonce})$$

---

## 4. Verification Guarantees
1. **Cryptographic Integrity**: Any alteration to `studentId`, `timestamp`, or `nonce` invalidates the signature.
2. **Strict Expiry Window (10 Minutes)**: The backend enforces:
   $$\text{CurrentTime} - \text{QR.timestamp} \le 600\text{ seconds}$$
   Expired tokens are rejected with `QR_EXPIRED`.
3. **Atomic Single-Scan Enforcement**: Boarding records are saved to document `${tripId}_${studentId}` within a Firestore transaction. Second scans are immediately rejected with `DUPLICATE_ATTENDANCE`.
4. **Zero Client Trust**: The Driver App merely transmits the scanned string. The backend authoritatively determines validity.
