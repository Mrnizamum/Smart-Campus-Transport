# Smart-Campus-Transport 
# Smart Campus Transport Intelligence System — Backend

The central backend engine powering the Smart Campus Transport Intelligence System[span_0](start_span)[span_0](end_span)[span_1](start_span)[span_1](end_span). It manages data validation, role-based access control, QR-based digital attendance, real-time GPS tracking, wait request processing, bus breakdown dispatches, and administrative reporting across student, driver, and transport office platforms[span_2](start_span)[span_2](end_span)[span_3](start_span)[span_3](end_span).

---

## Key System Capabilities

* **QR Attendance & Verification:** Handles dynamic QR scanning logic to verify student authorization, trip active states, route matching, shift duplicate checks, and location proximity before recording boarding status[span_4](start_span)[span_4](end_span)[span_5](start_span)[span_5](end_span).
* **Live GPS Tracking Ingestion:** Receives flexible, source-agnostic bus coordinate payloads (`busId`, `latitude`, `longitude`, `timestamp`) for real-time fleet mapping[span_6](start_span)[span_6](end_span).
* **Operational Shift Management:** Tracks driver attendance and morning/evening trip lifecycles[span_7](start_span)[span_7](end_span).
* **Wait Request Processing:** Manages student hold requests at boarding stops and handles driver accept/reject decisions with automated push notifications[span_8](start_span)[span_8](end_span).
* **Emergency Breakdown Dispatch:** Logs vehicle mechanical issues and broadcasts instant alert notifications to affected passengers and administrators[span_9](start_span)[span_9](end_span)[span_10](start_span)[span_10](end_span).
* **Complaints & Feedback Pipeline:** Captures categorised student complaints and enables administrators to update statuses and append official responses[span_11](start_span)[span_11](end_span).
* **Transport Analytics & Reports:** Provides structured data endpoints for generating attendance logs and complaint summaries[span_12](start_span)[span_12](end_span).

---

## Tech Stack

* **Core Runtime & Framework:** Node.js, Express.js[span_13](start_span)[span_13](end_span)
* **Database & Authentication:** Cloud Firestore, Firebase Authentication[span_14](start_span)[span_14](end_span)
* **Push Notifications:** Firebase Cloud Messaging (FCM)[span_15](start_span)[span_15](end_span)
* **Security & Authorization:** Firebase Admin SDK, Custom Role-Based Middlewares, Firestore Security Rules[span_16](start_span)[span_16](end_span)
