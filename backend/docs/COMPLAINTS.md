# Complaints Module & M4 Analytics Contract

This document specifies the Complaints module developed by Member 3 to support student issue reporting and furnish breakdown data for Member 4's Admin Dashboard pie charts.

---

## 1. Complaint Categories
- `RASH_DRIVING`: Dangerous driving or speeding
- `BUS_DELAY`: Bus arriving late at stops
- `OVERCROWDING`: Exceeding seated capacity
- `CLEANLINESS`: Hygiene, dust, or trash inside vehicle
- `AC_ISSUE`: Air conditioning / ventilation malfunction
- `STAFF_BEHAVIOR`: Misbehavior by driver or helper
- `ROUTE_DEVIATION`: Unauthorized detours
- `OTHER`: Miscellaneous issues

---

## 2. Complaint Lifecycle & States
$$\text{PENDING} \longrightarrow \text{IN\_PROGRESS} \longrightarrow \text{RESOLVED}$$

1. **Student Submission (`POST /api/v1/complaints`)**:
   Student submits `busId`, `category`, `description`, optional `photoUrl`. Complaint is assigned status `PENDING`.
2. **Admin Review (`GET /api/v1/complaints` or `GET /api/v1/reports/complaints`)**:
   Admin filters complaints by bus, category, or status.
3. **Admin Resolution (`PATCH /api/v1/complaints/:id/status`)**:
   Admin marks status as `RESOLVED` and provides `adminResponse`. Backend automatically dispatches FCM push notification `COMPLAINT_RESOLVED` to the student.

---

## 3. M4 Admin Dashboard Pie Chart Data Contract
Member 4 builds the complaint distribution pie charts using `GET /api/v1/reports/complaints`.

**Response Format**:
```json
{
  "success": true,
  "data": {
    "summary": {
      "totalComplaints": 42,
      "pending": 8,
      "inProgress": 4,
      "resolved": 30,
      "categoryBreakdown": {
        "RASH_DRIVING": 12,
        "BUS_DELAY": 15,
        "CLEANLINESS": 8,
        "AC_ISSUE": 5,
        "OTHER": 2
      },
      "busBreakdown": {
        "BUS_101": 18,
        "BUS_102": 14,
        "BUS_202": 10
      },
      "statusBreakdown": {
        "PENDING": 8,
        "IN_PROGRESS": 4,
        "RESOLVED": 30
      }
    },
    "complaints": [ ... ]
  }
}
```
M4 directly binds `summary.categoryBreakdown` and `summary.busBreakdown` to Chart.js / Recharts pie chart components.
