# AAVORA — Production Deployment & DevOps Runbook

This guide details the procedures for deploying the **AAVORA** accommodation discovery and booking management platform into staging and production environments.

---

## 1. System Architecture Overview

```
                      [ Internet / Cloudflare CDN ]
                                   │
                           HTTPS (Port 443)
                                   ▼
                       [ Reverse Proxy: Nginx / Caddy ]
                                   │
                 ┌─────────────────┴─────────────────┐
                 │                                   │
      HTTP Port 3000 (Internal)           HTTP Port 5183 (Internal)
                 ▼                                   ▼
       [ Next.js 16 Web Client ]          [ ASP.NET Core Web API ]
       (SSR, SSG, React 19)               (JWT Auth, Booking Engine,
                                           Multi-Tenant Isolation)
                                                     │
                                             PostgreSQL 5432
                                                     ▼
                                          [ PostgreSQL Database ]
                                          (Schema, pessimistic locks,
                                           decimal monetary, UTC dates)
```

---

## 2. Infrastructure Prerequisites

| Component | Minimum Specification | Recommended Production |
| :--- | :--- | :--- |
| **Operating System** | Ubuntu 22.04 LTS / Debian 12 / Windows Server 2022 | Ubuntu 24.04 LTS |
| **CPU / vCPU** | 2 vCPU | 4+ vCPU |
| **RAM** | 4 GB | 8 GB+ |
| **Storage** | 40 GB NVMe SSD | 100 GB+ SSD with automated snapshot backups |
| **Runtimes** | .NET 10 SDK/Runtime, Node.js 20+, Docker 24+ | Containerized Docker Compose / Kubernetes |

---

## 3. Containerized Deployment (Recommended)

AAVORA provides a pre-configured `docker-compose.yml` orchestrating PostgreSQL, the ASP.NET Core API, and the Next.js Web Client.

### Step 1: Clone Repository and Configure Environment

```bash
git clone https://github.com/aavora/aavora.git /opt/aavora
cd /opt/aavora

# Copy and configure environment variables
cp .env.example .env
nano .env
```

Ensure you set:
- `POSTGRES_PASSWORD`: Strong random database password.
- `JWT_SECRET`: High-entropy 32+ character key.
- `NEXT_PUBLIC_API_URL`: Your public API domain, e.g., `https://api.aavora.in/api/v1`.

### Step 2: Build and Start Containers

```bash
docker compose up -d --build
```

### Step 3: Verify Health Checks

```bash
docker compose ps
docker compose logs -f api
```

The database seeder automatically initializes the schema and seeds baseline destinations (Joida, Dandeli, Gokarna, Karwar), accommodation categories, and demonstration listings if empty.

---

## 4. Bare-Metal / Virtual Machine Deployment (Linux Ubuntu)

### A. Database Setup (PostgreSQL)

```bash
sudo apt update && sudo apt install -y postgresql postgresql-contrib

# Create database and user
sudo -u postgres psql -c "CREATE USER aavora_user WITH PASSWORD 'SecurePassword123!';"
sudo -u postgres psql -c "CREATE DATABASE aavora_db OWNER aavora_user;"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE aavora_db TO aavora_user;"
```

### B. ASP.NET Core API Setup (systemd)

1. **Publish .NET API:**
   ```bash
   dotnet publish services/api/Aavora.Api.csproj -c Release -o /var/www/aavora-api
   ```

2. **Create systemd Service (`/etc/systemd/system/aavora-api.service`):**
   ```ini
   [Unit]
   Description=AAVORA ASP.NET Core Web API
   After=network.target postgresql.service

   [Service]
   WorkingDirectory=/var/www/aavora-api
   ExecStart=/usr/bin/dotnet /var/www/aavora-api/Aavora.Api.dll
   Restart=always
   RestartSec=10
   KillSignal=SIGINT
   SyslogIdentifier=aavora-api
   User=www-data
   Environment=ASPNETCORE_ENVIRONMENT=Production
   Environment=ASPNETCORE_URLS=http://127.0.0.1:5183
   Environment=ConnectionStrings__DefaultConnection="Host=127.0.0.1;Port=5432;Database=aavora_db;Username=aavora_user;Password=SecurePassword123!"
   Environment=Jwt__SecretKey="AavoraSuperSecureProductionJwtSecretKey2026!Min256BitsLongKeyRequired"

   [Install]
   WantedBy=multi-user.target
   ```

3. **Start Service:**
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable aavora-api
   sudo systemctl start aavora-api
   ```

### C. Next.js Web Client Setup (PM2 or systemd)

1. **Build Application:**
   ```bash
   cd /opt/aavora/apps/web
   npm ci
   npm run build
   ```

2. **Start with PM2:**
   ```bash
   npm install -g pm2
   pm2 start npm --name "aavora-web" -- start -- -p 3000
   pm2 save
   pm2 startup
   ```

---

## 5. Reverse Proxy Configuration (Nginx + Let's Encrypt SSL)

Create `/etc/nginx/sites-available/aavora.conf`:

```nginx
# 1. Frontend Web Client
server {
    server_name aavora.in www.aavora.in;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# 2. Backend REST API
server {
    server_name api.aavora.in;

    location / {
        proxy_pass http://127.0.0.1:5183;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable site and acquire free SSL certificates:
```bash
sudo ln -s /etc/nginx/sites-available/aavora.conf /etc/nginx/sites-enabled/
sudo certbot --nginx -d aavora.in -d www.aavora.in -d api.aavora.in
```

---

## 6. Database Backup & Disaster Recovery

### Automated Nightly PostgreSQL Backup
Create a script `/usr/local/bin/backup-aavora-db.sh`:

```bash
#!/bin/bash
BACKUP_DIR="/var/backups/aavora"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
mkdir -p "$BACKUP_DIR"

export PGPASSWORD="YourProductionPassword"
pg_dump -h localhost -U aavora_user -d aavora_db -F c -b -v -f "$BACKUP_DIR/aavora_db_$TIMESTAMP.dump"

# Retain backups for 30 days
find "$BACKUP_DIR" -type f -name "*.dump" -mtime +30 -exec rm {} +
```

Add to cron (`sudo crontab -e`):
```cron
0 3 * * * /usr/local/bin/backup-aavora-db.sh > /var/log/aavora_backup.log 2>&1
```

### Database Restore Procedure
```bash
pg_restore -h localhost -U aavora_user -d aavora_db -v "/var/backups/aavora/aavora_db_YYYYMMDD_HHMMSS.dump"
```

---

## 7. Operational Health Checks

- API Liveness / Readiness: `GET http://localhost:5183/api/v1/health`
- Swagger Documentation (Staging/Dev): `http://localhost:5183/swagger`
- Next.js Web: `http://localhost:3000/`
