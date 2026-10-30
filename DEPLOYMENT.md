# AAVORA Production Deployment Guide

This guide details how to deploy the 3 tiers of AAVORA:
1. **Database:** Neon (Serverless PostgreSQL)
2. **Backend API:** Render (.NET 10 Web API via Docker)
3. **Frontend:** Vercel (Next.js 16 with Turbopack)

---

## 1. Database Tier — Neon (Serverless PostgreSQL)

The Neon PostgreSQL database is already provisioned, live, and seeded with all 43 Karnataka properties, categories, amenities, launch hubs, and users.

* **Provider:** [Neon Console](https://console.neon.tech)
* **Database Name:** `neondb`
* **Username:** `neondb_owner`
* **Endpoint:** `ep-crimson-breeze-azxjwkvc`
* **Standard Connection String:**
  ```text
  Host=13.251.213.89;Port=5432;Database=neondb;Username=neondb_owner;Password=npg_A38DqaMiylpw;SSL Mode=Require;Trust Server Certificate=true;Options=endpoint=ep-crimson-breeze-azxjwkvc;Command Timeout=60;Timeout=60;Keepalive=30;
  ```
* **Postgres URI format (for Render / Docker):**
  ```text
  postgresql://neondb_owner:npg_A38DqaMiylpw@ep-crimson-breeze-azxjwkvc-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
  ```

---

## 2. Backend Tier — Render (.NET 10 Web API)

The backend is containerized via `services/api/Dockerfile` and configured with `render.yaml`.

### Option A: 1-Click Blueprint (Recommended)
1. Go to [Render Dashboard](https://dashboard.render.com).
2. Click **New +** -> **Blueprint**.
3. Connect your GitHub repository: `https://github.com/prasadvelip2002/AAVORA.git`
4. Select the **`ShreyaUpdates`** branch.
5. Render will automatically detect `render.yaml` and configure the service.
6. Click **Apply**.

### Option B: Manual Web Service
1. In Render, click **New +** -> **Web Service**.
2. Connect `https://github.com/prasadvelip2002/AAVORA.git` (Branch: `ShreyaUpdates`).
3. Set the following fields:
   * **Name:** `aavora-api`
   * **Language / Runtime:** `Docker`
   * **Dockerfile Path:** `./services/api/Dockerfile`
   * **Docker Context:** `.` (root directory)
   * **Instance Type:** `Free`
4. Add **Environment Variables**:
   * `ACTIVE_DATABASE`: `Neon`
   * `DATABASE_URL`: `Host=13.251.213.89;Port=5432;Database=neondb;Username=neondb_owner;Password=npg_A38DqaMiylpw;SSL Mode=Require;Trust Server Certificate=true;Options=endpoint=ep-crimson-breeze-azxjwkvc;Command Timeout=60;Timeout=60;Keepalive=30;`
   * `ASPNETCORE_ENVIRONMENT`: `Production`
   * `JWT_SECRET`: `AavoraMasterSecretKeyForAccommodationBooking2026SecureLongString!`
   * `JWT_ISSUER`: `AavoraApi`
   * `JWT_AUDIENCE`: `AavoraWeb`
5. Click **Create Web Service**.
6. Once deployed, note down your Render service URL (e.g., `https://aavora-api.onrender.com`).
   * Test health: `https://aavora-api.onrender.com/health` -> `{"status":"Healthy"}`
   * Test Swagger: `https://aavora-api.onrender.com/swagger`

---

## 3. Frontend Tier — Vercel (Next.js 16 Web Client)

1. Go to [Vercel Dashboard](https://vercel.com/new).
2. Import your GitHub repository: `https://github.com/prasadvelip2002/AAVORA`.
3. In the project setup screen:
   * **Framework Preset:** `Next.js`
   * **Root Directory:** Click **Edit** and choose `apps/web`.
   * **Build Command:** `npm run build` (default)
   * **Output Directory:** `.next` (default)
4. Under **Environment Variables**, add:
   * **`NEXT_PUBLIC_API_URL`**: `https://<YOUR-RENDER-API-URL>.onrender.com/api/v1`
     *(Example: `https://aavora-api.onrender.com/api/v1`)*
   * **`NEXT_PUBLIC_SITE_URL`**: `https://<YOUR-VERCEL-DOMAIN>.vercel.app`
5. Click **Deploy**.

---

## 4. Verification Checklist

- [ ] Neon database tables auto-seeded on first API launch
- [ ] Render API `/health` returns `HTTP 200 OK`
- [ ] Vercel frontend loads sanctuary stays, activities, and booking modal
- [ ] CORS allows communication between Vercel (`*.vercel.app`) and Render
- [ ] Super Admin portal (`/admin`) loads live graphs and statistics

