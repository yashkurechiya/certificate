# Steadfast Certificate Verification — MERN Demo

A runnable MERN starter for Steadfast English Spoken Coaching:
- Admin creates certificate records (demo API-key protection).
- Each record gets a unique certificate ID and QR code.
- Public visitors verify by ID or by scanning the QR URL.
- Valid, revoked, and not-found states are supported.
- Includes a seed script for a sample certificate.

> Demo note: sample records and institute details are illustrative. Only publish real certificates after the institute has approved each record. Do not claim ISO certification unless the institute can substantiate that claim.

## Requirements
- Node.js 18+
- MongoDB running locally or a MongoDB Atlas connection string

## 1. Backend setup

```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm run dev
```

Backend runs at `http://localhost:5000`.

Set `MONGO_URI` and `ADMIN_API_KEY` in `backend/.env`.

## 2. Frontend setup

In another terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs at `http://localhost:3000`.

## Demo workflow
1. Open `/admin` and enter the admin API key from `backend/.env`.
2. Create a certificate with the student's name, course, and issue date.
3. The backend returns a certificate ID and verification URL. A QR code is generated automatically.
4. Open `/verify` and enter the certificate ID, or open the returned verification URL.
5. Use the admin page to revoke a certificate and test the revoked state.

Seeded demo certificate:
`STF-DEMO-2026-0001`

## API

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/certificates` | Admin API key | Issue certificate |
| GET | `/api/certificates` | Admin API key | List certificates |
| PATCH | `/api/certificates/:id/revoke` | Admin API key | Revoke certificate |
| GET | `/api/verify/:certificateId` | Public | Verify certificate |
| GET | `/api/health` | Public | Health check |

Admin endpoints require header:
`x-admin-api-key: <ADMIN_API_KEY>`

### Example issue request

```json
{
  "studentName": "Aarav Sharma",
  "courseName": "English Speaking & Communication Skills",
  "issueDate": "2026-11-29"
}
```

## Before production
This is a demonstration starter, not a production-ready credentialing platform. Before real deployment:
- Replace the shared demo API key with proper admin authentication (hashed passwords, secure sessions/HTTP-only cookies, roles, MFA where appropriate).
- Add organization-level authorization if multiple institutes will use it.
- Add audit logs for issue/revoke/reissue actions and restrict revocation.
- Validate and approve all certificate data before issuance.
- Add rate limiting, request validation, security headers, CORS allow-list, backups, monitoring, and privacy controls.
- Store generated certificate PDFs in private object storage; issue short-lived download links.
- Use a durable job queue for bulk issuance and PDF generation.
- Keep public verification responses limited to approved fields.
- Verify the institute's exact ISO certification wording and scope before displaying it.
