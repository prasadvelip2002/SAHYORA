# AAVORA — System Architecture & Design Specification

**Brand Tagline:** Find your place. Feel at home.  
**Target Launch Destination:** Joida, Uttara Kannada, Karnataka (designed for statewide and nationwide expansion).

---

## 1. Executive Summary & Vision

AAVORA is a modern accommodation discovery and booking management platform. It unites travelers seeking nature retreats, homestays, resorts, cottages, and camps with accommodation operators managing inventory, availability, enquiries, and reservations.

Initially focused on the pristine Western Ghats destination of **Joida, Karnataka**, the platform's multi-tier destination hierarchy and multi-tenant organization engine ensure seamless expansion across Uttara Kannada, all districts of Karnataka, and beyond without architectural refactoring.

---

## 2. Technology Stack & Monorepo Structure

### Core Components
- **Frontend:** Next.js 15+ (App Router), React 19, TypeScript (strict), Tailwind CSS, Lucide React, accessible headless UI primitives, React Hook Form + Zod, TanStack Query.
- **Backend:** ASP.NET Core Web API (C# .NET), Entity Framework Core, Npgsql PostgreSQL provider, ASP.NET Core Authentication (JWT Bearer + Secure Cookies), Swagger/OpenAPI.
- **Database:** PostgreSQL 18 (shared relational schema with strict multi-tenant isolation, foreign keys, indexes, decimal monetary columns, UTC date-time).
- **Testing:** xUnit + FluentAssertions for backend unit/integration tests; Playwright for end-to-end browser flows.

### Repository Layout
```
d:\AAVORA/
├── apps/
│   └── web/                     # Next.js frontend application
│       ├── src/
│       │   ├── app/             # App Router pages and route handlers
│       │   │   ├── (public)/    # Landing, explore, stay details, destinations
│       │   │   ├── (customer)/  # Bookings, saved stays, enquiries, profile
│       │   │   ├── (owner)/     # Owner portal: properties, inventory, calendar, reports
│       │   │   ├── (admin)/     # Platform admin: moderation, destinations, oversight
│       │   │   └── api/         # Next.js proxy/helper routes
│       │   ├── components/      # Reusable UI system (buttons, modals, cards, badges)
│       │   ├── context/         # Auth, Language, Notification contexts
│       │   ├── lib/             # API client, formatting, storage utils
│       │   └── types/           # Shared TypeScript interfaces
├── services/
│   └── api/                     # ASP.NET Core Web API
│       ├── Controllers/         # REST endpoints versioned under /api/v1
│       ├── Data/                # AavoraDbContext, configurations, migrations, seeders
│       ├── Domain/              # Entities and domain models
│       ├── DTOs/                # Data transfer contracts (request/response)
│       ├── Middleware/          # Global exception handling, tenant resolution, logging
│       ├── Services/            # Booking engine, pricing, payments, notification service
│       └── Program.cs           # Web host configuration and DI
├── tests/
│   ├── api-tests/               # .NET xUnit integration and isolation tests
│   └── e2e-tests/               # Playwright automated browser tests
├── docs/                        # Architecture, API guides, deployment runbooks
├── docker-compose.yml           # Local multi-container setup (Postgres, API, Web)
├── .env.example                 # Environment variables specification
└── README.md                    # Project documentation & launch guide
```

---

## 3. Brand Identity & Design System Tokens

### Palette
- **Forest Green (Primary):** `#1B3B2B` (rich, grounded, calm, nature-inspired)
- **Forest Green Dark:** `#12261C`
- **Forest Green Light:** `#2B533E`
- **Warm Ivory (Background / Surface):** `#FBF9F4`
- **Soft Off-White (Card Surface):** `#FFFFFF`
- **Muted Sage (Accent / Sub-surface):** `#E8EFEA`
- **Sage Border:** `#D2DFD6`
- **Deep Charcoal (Text Primary):** `#1A201C`
- **Muted Slate (Text Secondary):** `#5E6C63`
- **Earthy Sand (Warm Accent):** `#D9C5A0`
- **Amber Warning / Pending:** `#D97706`
- **Success Forest:** `#15803D`
- **Error Rust:** `#B91C1C`

### Typography Hierarchy
- Display Font: Serif-accented or modern clean sans (`Plus Jakarta Sans` / `Outfit` / `Inter`)
- Body Font: Clean, highly legible sans (`Inter` / system-ui)
- Kannada Typography: Noto Sans Kannada fallback for flawless Kannada character rendering.

### Responsive Breakpoints & Mobile Nav
- Mobile: `< 640px` (Full touch-friendly UI, sticky bottom booking CTA, bottom navigation bar: Home, Explore, Bookings, Profile)
- Tablet: `640px - 1024px`
- Desktop: `> 1024px` (Full navigation bar, multi-column booking panels, owner tables and calendar controls)

---

## 4. Multi-Tenant Domain Model & Relationships

```mermaid
erDiagram
    ORGANIZATION ||--o{ ORGANIZATION_MEMBERSHIP : has
    USER ||--o{ ORGANIZATION_MEMBERSHIP : belongs_to
    USER ||--o{ USER_PROFILE : has
    USER ||--o{ BOOKING : places
    USER ||--o{ ENQUIRY : submits
    USER ||--o{ REVIEW : writes
    ORGANIZATION ||--o{ PROPERTY : owns
    DESTINATION ||--o{ PROPERTY : located_in
    ACCOMMODATION_CATEGORY ||--o{ PROPERTY : categorizes
    PROPERTY ||--o{ PROPERTY_IMAGE : contains
    PROPERTY ||--o{ ACCOMMODATION_UNIT : offers
    ACCOMMODATION_UNIT ||--o{ DAILY_RATE : priced_by
    ACCOMMODATION_UNIT ||--o{ AVAILABILITY_BLOCK : restricted_by
    ACCOMMODATION_UNIT ||--o{ BOOKING_ITEM : allocated_to
    BOOKING ||--o{ BOOKING_ITEM : includes
    BOOKING ||--o{ PAYMENT : transacted_by
    BOOKING ||--o{ REVIEW : yields
    PROPERTY ||--o{ ENQUIRY : receives
    ENQUIRY ||--o{ ENQUIRY_MESSAGE : contains
```

### Key Entities
1. **Users & Profiles:** Identifiers, hashed passwords (BCrypt), email, phone, role (Customer, OrgMember, PlatformAdmin), preferred language (en/kn).
2. **Organizations & Memberships:** Multi-tenant workspace containing properties. Membership roles: `Owner`, `Admin`, `Manager`, `Staff`.
3. **Destinations:** Hierarchical model: Country (`India`) -> State (`Karnataka`) -> District (`Uttara Kannada`) -> Taluk (`Joida`) -> Destination (`Joida Town`, `Gund`, `Castlerock`, etc.).
4. **Properties:** Name, slug, description, category, destination, address, coordinates, amenities (JSONB/join), check-in/out times, cancellation policy, approval status (`Draft`, `UnderReview`, `Approved`, `Suspended`), publication status (`Published`, `Unpublished`).
5. **Accommodation Units:** Inventory items (e.g. "Riverside Wooden Cottage #1", "Deluxe Forest Tent", "Dormitory Bed"). Model types: `ExclusiveUnit` (one party per unit) and `SharedCapacity` (multiple beds/guests).
6. **Rates & Inventory Blocks:** Base nightly rate, weekend surcharge, seasonal rate overrides, blocked maintenance dates.
7. **Bookings & Items:** Booking reference (e.g. `AAV-2026-89421`), customer details, check-in date, check-out date, guest counts, pricing breakdown (base, extra guests, taxes, total), reservation status (`PendingPayment`, `Confirmed`, `CheckedIn`, `Completed`, `Cancelled`, `Rejected`), hold expiry.
8. **Enquiries & Messages:** Direct guest-to-host enquiries, message thread, status (`Submitted`, `Responded`, `Accepted`, `Declined`, `Converted`).
9. **Payments:** Payment order ID, provider (`DevelopmentSandbox`, `Razorpay`), status (`Pending`, `Paid`, `Failed`, `Refunded`), gateway transaction ID, signature verification.
10. **Reviews:** Verified reviews linked to completed bookings only; rating (1-5), comments, owner response, moderation status.
11. **Notifications:** In-app notification center for customers and hosts.

---

## 5. Booking Engine & Concurrency Control

### Half-Open Interval Rule
Stay intervals are defined as `[CheckInDate, CheckOutDate)`. Check-in is inclusive; check-out is exclusive. A guest departing on Oct 25 allows a new guest checking in on Oct 25 without conflict.

### Double-Booking Prevention Algorithm
1. Request arrives with `PropertyId`, `UnitId`, `CheckInDate`, `CheckOutDate`, `GuestCount`.
2. Backend starts a PostgreSQL transaction with pessimistic row-locking (`SELECT ... FOR UPDATE` on the target `AccommodationUnit`).
3. Check active conflicting reservations:
   ```sql
   SELECT COUNT(*) FROM "BookingItems" bi
   JOIN "Bookings" b ON bi."BookingId" = b."Id"
   WHERE bi."AccommodationUnitId" = @UnitId
     AND b."Status" IN ('Confirmed', 'PendingPayment', 'CheckedIn')
     AND (b."HoldExpiresAt" IS NULL OR b."HoldExpiresAt" > NOW())
     AND (b."CheckInDate" < @RequestedCheckOut AND b."CheckOutDate" > @RequestedCheckIn);
   ```
4. If conflicting count exceeds unit inventory (1 for exclusive unit), throw `InventoryUnavailableException`.
5. Check owner blocked dates (`AvailabilityBlocks`).
6. If free, compute authoritative price breakdown on server.
7. Create booking with `PendingPayment` or `Confirmed` (for instant bookings), set 15-minute hold expiry if payment pending.
8. Commit transaction.

---

## 6. Multi-Tenant Data Isolation Rules

1. Every private entity (`Property`, `AccommodationUnit`, `Booking`, `Enquiry`, `Report`) is tagged with `OrganizationId`.
2. The authenticated user's JWT contains their `UserId` and active `OrganizationId` memberships.
3. Every owner-facing service query is scoped:
   ```csharp
   query = query.Where(p => p.OrganizationId == currentOrgId);
   ```
4. Platform Administrators have a distinct role (`PlatformAdmin`) permitting platform-wide moderation and audit log inspection.
5. Automated integration tests verify that Organization A cannot read or mutate Organization B's data under any condition.
