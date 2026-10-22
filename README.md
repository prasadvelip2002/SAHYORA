# AAVORA — Accommodation Discovery & Booking Platform

> **Find your place. Feel at home.**

A modern accommodation discovery and booking management platform designed for travelers seeking serene nature escapes, homestays, resorts, cottages, and tent stays. Initially focused on **Joida, Uttara Kannada, Karnataka**, AAVORA is architected with a multi-tier destination hierarchy and multi-tenant organization engine for seamless statewide and nationwide expansion.

---

## 1. Key Highlights & Capabilities

- **Original Visual Identity:** Nature-inspired palette featuring Forest Green (`#1B3B2B`), Warm Ivory (`#FBF9F4`), Muted Sage (`#EBF1ED`), and Charcoal typography.
- **Bilingual Interface:** Full English and Kannada (ಕನ್ನಡ) language support with persistent switching and Kannada typography.
- **Robust Booking Engine:**
  - Strict half-open stay intervals: `[CheckInDate, CheckOutDate)`.
  - Atomic database transactions with pessimistic locking to guarantee zero double-bookings.
  - Authoritative server-side price calculation with Indian GST slabs (12% / 18%).
- **Multi-Tenant Organization Engine:** Multi-organization workspace isolation ensuring hosts cannot view or mutate other organizations' listings, reservations, or revenue.
- **Host Portal (`/owner`):** Real-time operational dashboard calculating live occupancy, arrivals, departures, revenue, inventory management, and guest message threads.
- **Platform Administration (`/admin`):** Platform-wide gross booking oversight, listing moderation (approval/suspension), destination expansion manager, and audit logs.
- **Traveler Tools:** Instant search & filter, live quote calculator, travel voucher printing (`/bookings/[ref]`), wishlist (`/saved`), host enquiries (`/enquiries`), and an in-app notification center.

---

## 2. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend Web Client** | Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS, Lucide React, date-fns |
| **Backend REST API** | ASP.NET Core Web API (.NET 10), C#, Swagger/OpenAPI |
| **Data & ORM** | PostgreSQL 18 / 17, Entity Framework Core 10, Npgsql |
| **Security & Auth** | ASP.NET Core Authentication, JWT Bearer tokens, BCrypt password hashing |
| **Testing** | xUnit, FluentAssertions, `Microsoft.AspNetCore.Mvc.Testing` |
| **DevOps & Containers**| Docker, Docker Compose, systemd, Nginx |

---

## 3. Pre-Seeded Demonstration Accounts

The platform includes a pre-seeded demonstration database with realistic listings in Joida (River Mist Homestay, Kali Canopy Nature Retreat, Hornbill Riverside Cottage, Supaa Valley Camps & Glamping).

| Role | Email Address | Password | Workspace / Capabilities |
| :--- | :--- | :--- | :--- |
| **Traveler (Customer)** | `customer@aavora.in` | `Customer@123456` | Search, book stays, manage trips, wishlist, enquiries |
| **Host 1 (Joida Stays)** | `joidastays@aavora.in` | `Owner@123456` | Manages River Mist Homestay & Kali Canopy Retreat |
| **Host 2 (Kali Wilderness)**| `kaliwilderness@aavora.in` | `Owner@123456` | Manages Hornbill Cottage & Supaa Valley Camps |
| **Platform Administrator**| `admin@aavora.in` | `Admin@123456` | Listing moderation, destination expansion, audit logs |

*Tip: The web client's login modal features **one-click demo fast-fill buttons** for each role.*

---

## 4. Quick Start (Local Development)

### Prerequisites
- [.NET 10 SDK](https://dotnet.microsoft.com/)
- [Node.js 20+ and npm](https://nodejs.org/)
- [PostgreSQL 17 or 18](https://www.postgresql.org/) running locally on port 5432 (default credentials `postgres` / `postgres`)

### Step 1: Start PostgreSQL
Ensure PostgreSQL is active and create the database (if not created automatically):
```powershell
# Windows PowerShell
$env:PGPASSWORD='postgres'; & 'C:\Program Files\PostgreSQL\18\bin\psql.exe' -h localhost -U postgres -c "CREATE DATABASE aavora_db;"
```

### Step 2: Run the ASP.NET Core API
```powershell
cd services\api
dotnet run
```
- API will start at: `http://localhost:5183`
- Swagger UI will be available at: `http://localhost:5183/swagger`
- The database schema and seed data will be automatically verified and seeded on first launch.

### Step 3: Run the Next.js Web Client
```powershell
cd apps\web
npm install
npm run dev -- -p 3000
```
- Web Application will be live at: `http://localhost:3000`

---

## 5. Running Automated Tests

To run the automated xUnit integration suite (covering health check, public discovery, JWT authentication, multi-tenant isolation, double-booking prevention, and GST calculations):

```powershell
dotnet test tests\api-tests\Aavora.ApiTests.csproj
```

**Test Suite Coverage:**
1. `HealthCheck_ReturnsHealthy` — Validates system readiness.
2. `PublicDiscovery_ShouldReturnJoidaDestinationsAndStays_WithoutAuth` — Verifies anonymous discovery.
3. `Authentication_ShouldAuthenticateCustomer_AndReturnJwtToken` — Verifies BCrypt hash validation and JWT generation.
4. `MultiTenant_Isolation_HostCannotAccessUnrelatedOrganizationProperties` — Asserts strict tenant isolation.
5. `BookingEngine_DoubleBookingPrevention_ShouldRejectOverlappingExclusiveStay` — Tests pessimistic locking and half-open check-in/check-out boundaries.
6. `QuoteCalculation_ShouldCalculateAccurateNightsAndGst` — Verifies 12%/18% GST tax calculation.

---

## 6. Multi-Container Docker Deployment

To spin up the entire stack with Docker Compose:

```bash
docker compose up -d --build
```

Services started:
- `aavora-postgres`: PostgreSQL container on port 5432
- `aavora-api`: ASP.NET Core API on port 5183
- `aavora-web`: Next.js Web Client on port 3000

---

## 7. Project Structure

```
AAVORA/
├── apps/
│   └── web/                     # Next.js 16 Web Client (React 19, TypeScript, Tailwind)
│       ├── src/
│       │   ├── app/             # App Router pages (/explore, /stays, /bookings, /owner, /admin)
│       │   ├── components/      # Reusable UI (Navbar, MobileBottomNav, PropertyCard, Modals)
│       │   ├── context/         # AuthContext, LanguageContext
│       │   └── lib/             # API client, localization dictionaries (en/kn)
├── services/
│   └── api/                     # ASP.NET Core Web API (.NET 10)
│       ├── Controllers/         # Auth, Discovery, Bookings, Enquiries, Owner, Admin
│       ├── Data/                # AavoraDbContext, EF Core configuration, DbSeeder
│       ├── Domain/              # Entities (User, Organization, Property, Booking, etc.)
│       ├── DTOs/                # Request & response contracts
│       └── Services/            # BookingEngine, JwtService, NotificationService
├── tests/
│   └── api-tests/               # xUnit integration and isolation tests
├── docs/
│   ├── ARCHITECTURE.md          # Comprehensive architecture and domain models
│   ├── API_DOCUMENTATION.md     # REST endpoints catalog
│   └── DEPLOYMENT.md            # Production deployment and DevOps runbook
├── docker-compose.yml           # Multi-container orchestration
├── .env.example                 # Environment configuration specification
└── README.md                    # System documentation
```

---

## 8. License & Commercial Rights

Copyright © 2026 AAVORA Technologies. All rights reserved.
