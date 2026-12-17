# KaravaliGo Disaster Recovery & Backup Runbook

## 1. Recovery Objectives
- **RPO (Recovery Point Objective):**
  - **Neon Point-in-Time Recovery (PITR):** Continuous WAL history within your Neon plan's restore window (e.g. 24 hours on Neon Free tier, longer on paid plans).
  - **Off-Provider Encrypted Nightly Backups:** Daily automated `pg_dump` at **20:00 UTC (01:30 AM IST)** (`RPO <= 24h` independent of Neon/Render).
- **RTO (Recovery Time Objective):** **< 30 minutes** via Neon Branch Restore or `pg_restore` to a clean PostgreSQL target.

---

## 2. Automated Backup, Encryption, Retention & Tested Restore
Workflow file: [`.github/workflows/disaster-recovery-backup.yml`](../.github/workflows/disaster-recovery-backup.yml)

1. **Regular Automatic Backups:** Runs on a daily cron (`0 20 * * *`) and manually via GitHub Actions `workflow_dispatch`.
2. **Secure Backup Storage:**
   - Connects to Neon over `sslmode=verify-full`.
   - Encrypts the custom-format PostgreSQL dump (`karavaligo-neondb-*.dump`) using **AES-256-CBC + PBKDF2 (`100,000` iterations, salted)** before uploading; plaintext dumps are deleted prior to artifact upload.
3. **Backup Retention:** GitHub Actions artifacts retain encrypted `.dump.enc` + `.sha256` files for **30 days** (`retention-days: 30`), separate from Neon and Render.
4. **Tested Database Restoration (Automated Every Run):**
   - The `verify-restore` job downloads the encrypted artifact, decrypts it, validates the SHA-256 checksum, spins up an isolated `postgres:17` service container, runs `pg_restore --exit-on-error`, and verifies non-zero row counts across core tables (`Users`, `Destinations`, `Properties`, `Bookings`, `Payments`, `UploadedMedia`, `AuditLogs`).

### One-Time GitHub Secrets Required
In GitHub Repository → **Settings → Secrets and variables → Actions**, add:
- `NEON_BACKUP_DATABASE_URL`: Your Neon PostgreSQL `postgresql://...` URI (`sslmode=verify-full`).
- `BACKUP_ENCRYPTION_PASSPHRASE`: A strong, randomly generated passphrase saved in your team password manager/vault.

---

## 3. Critical Key Recovery Requirements
Application-level AES-256-GCM PII column encryption and HMAC-SHA256 OTP verification depend on environment secrets stored outside the database:
- `DATA_ENCRYPTION_KEY` & `DATA_ENCRYPTION_KEY_ID` (Render env vars)
- `OTP_HMAC_SECRET` (Render env var)
- `BACKUP_ENCRYPTION_PASSPHRASE` (GitHub Actions secret)

Store backups of these keys in an offline/team password manager so encrypted columns remain readable after any database restore.

---

## 4. Database Restoration Procedures

### Option A — Fast Recovery via Neon Point-in-Time Restore (Recommended)
1. Open **Neon Console → Branches → Restore**.
2. Choose the exact timestamp before the incident to create a restored branch (non-destructive).
3. Test the restored branch, then point `DATABASE_URL` in Render to the restored branch (or promote it).

### Option B — Full Recovery from Encrypted GitHub Backup Artifact (`.dump.enc`)
1. Download the latest `karavaligo-dr-backup-<timestamp>` artifact from GitHub Actions.
2. Decrypt and verify integrity:
   ```bash
   openssl enc -d -aes-256-cbc -pbkdf2 -iter 100000 \
     -in karavaligo-neondb-YYYYMMDD-HHMMSS.dump.enc \
     -out karavaligo-restore.dump
   sha256sum -c karavaligo-neondb-YYYYMMDD-HHMMSS.dump.sha256
   ```
3. Restore to a fresh/staging PostgreSQL 17 database **first** and verify:
   ```bash
   pg_restore \
     --host="<TARGET_HOST>" \
     --port=5432 \
     --username="<TARGET_USER>" \
     --dbname="<TARGET_DB>" \
     --clean --if-exists --no-owner --no-privileges \
     --exit-on-error \
     karavaligo-restore.dump
   ```
4. Update `DATABASE_URL` on Render (`aavora-api`) after validating row counts and application health (`/health`).

---

## 5. Application & Deployment Rollback
- **Backend (Render):** Render Dashboard → `aavora-api` → **Events** → select previous healthy deploy → **Rollback**.
- **Web / Mobile:** `git revert <commit>` on `ShreyaUpdates` and redeploy.
