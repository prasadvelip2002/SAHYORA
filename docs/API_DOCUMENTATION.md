# AAVORA — REST API Specification & Developer Guide

The **AAVORA REST API** is built with ASP.NET Core (.NET 10), following RESTful design principles, standard HTTP status codes, structured JSON payloads, and JWT Bearer token authentication.

Base Path: `/api/v1`  
Interactive Swagger UI: `http://localhost:5183/swagger` (in development/staging)

---

## 1. Authentication Scheme

All secured endpoints require an `Authorization` header containing a valid Bearer token:

```http
Authorization: Bearer <jwt_token>
```

Tokens are acquired via `POST /api/v1/auth/login` or `POST /api/v1/auth/register`.  
Tokens contain user claims:
- `sub` (User ID GUID)
- `email`
- `role` (`Customer`, `OrgMember`, `PlatformAdmin`)
- `org_id` (Organization ID for organization members)

---

## 2. Standard Error Response Format

All error responses strictly adhere to RFC 7807 problem details or a uniform JSON error envelope:

```json
{
  "message": "Human readable error description",
  "errors": {
    "fieldName": ["Validation message"]
  }
}
```

---

## 3. Endpoints Catalog

### A. Authentication & Profiles (`/api/v1/auth`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register new customer account |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user; returns JWT & user profile |
| `GET` | `/api/v1/auth/me` | Authenticated | Get current user's profile and roles |
| `POST` | `/api/v1/auth/change-password` | Authenticated | Update user password |

### B. Public Accommodation Discovery (`/api/v1/discovery`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/discovery/destinations` | Public | List active destinations (Joida, Dandeli, etc.) |
| `GET` | `/api/v1/discovery/categories` | Public | List accommodation categories (Homestays, Resorts, etc.) |
| `GET` | `/api/v1/discovery/stays` | Public | Search properties with filters (destination, price, category, guests, instant book) |
| `GET` | `/api/v1/discovery/stays/{slug}` | Public | Get complete property details, units, amenities, house rules, policies |

### C. Booking Engine (`/api/v1/bookings`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/bookings/quote` | Public | Calculate authoritative stay price breakdown (nights, subtotal, GST 12%/18%, total) |
| `POST` | `/api/v1/bookings` | Customer | Create reservation with atomic double-booking check |
| `GET` | `/api/v1/bookings/my` | Customer | List customer's reservations |
| `GET` | `/api/v1/bookings/{reference}` | Customer | Get full booking details & travel voucher |
| `POST` | `/api/v1/bookings/{id}/cancel` | Customer / Host | Cancel booking according to property cancellation policy |

### D. Guest Enquiries (`/api/v1/enquiries`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/enquiries` | Customer | Submit enquiry to property host |
| `GET` | `/api/v1/enquiries/my` | Customer | View customer's enquiry threads |
| `POST` | `/api/v1/enquiries/{id}/messages` | Customer / Host | Append message to enquiry thread |

### E. Host / Organization Portal (`/api/v1/owner`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/owner/metrics` | Host | Get live computed operational metrics (occupancy, revenue, arrivals, departures) |
| `GET` | `/api/v1/owner/properties` | Host | List properties belonging to host's organization |
| `POST` | `/api/v1/owner/properties` | Host | Create new property listing |
| `POST` | `/api/v1/owner/properties/{id}/units` | Host | Add accommodation unit (room/cottage/tent) |
| `GET` | `/api/v1/owner/reservations` | Host | View all reservations across organization properties |
| `PUT` | `/api/v1/owner/reservations/{id}/status`| Host | Update reservation status (`CheckedIn`, `Completed`, `Cancelled`) |
| `GET` | `/api/v1/owner/enquiries` | Host | View guest enquiry inbox |

### F. Customer Actions (`/api/v1/customer`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/customer/saved` | Customer | Get customer's saved stays wishlist |
| `POST` | `/api/v1/customer/saved/{propertyId}` | Customer | Toggle saved stay (add/remove) |
| `GET` | `/api/v1/customer/notifications` | Customer | Get in-app notification center alerts |
| `POST` | `/api/v1/customer/notifications/{id}/read`| Customer | Mark notification as read |

### G. Platform Administration (`/api/v1/admin`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/admin/dashboard` | Admin | Platform-wide stats (total properties, GMV, organizations, users) |
| `GET` | `/api/v1/admin/properties` | Admin | Review all platform properties across organizations |
| `PUT` | `/api/v1/admin/properties/{id}/approval`| Admin | Moderate property (`Approved`, `Suspended`, `UnderReview`) |
| `POST` | `/api/v1/admin/destinations` | Admin | Add new destination (Karnataka regional expansion) |
| `GET` | `/api/v1/admin/audit-logs` | Admin | Inspect platform security and operation audit trail |

---

## 4. Health Checks

- Endpoint: `GET /api/v1/health`
- Response:
  ```json
  {
    "status": "Healthy",
    "timestamp": "2026-10-21T16:47:00Z",
    "version": "1.0.0"
  }
  ```
