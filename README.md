# Smart Service Booking System

A small full-stack service booking app: customers register, discover services, receive an LLM-based service recommendation, create/view/cancel bookings, and administrators manage services and booking status.

## Features
- React + Vite frontend; Express modular REST API
- MongoDB/Mongoose models: User, Service, Booking
- JWT authentication, bcrypt password hashing, customer/admin role authorization
- CRUD service management (admin), booking create/read/status update/cancel
- LLM request classification using the Gemini generateContent REST API
- AI fallback: on provider failure the API returns a safe message; users can manually choose a service
- Redis cache for service list (key `services:all`, 300-second TTL); invalidated after service CRUD
- Rate limiting on AI endpoint (10 requests/minute per IP)
- Jest + Supertest tests with AI provider mocked
- Dockerfile for backend; GitHub Actions CI workflow

## Architecture
```mermaid
flowchart TD
  Client[React / Vite] --> API[Express REST API]
  API --> Auth[Auth module]
  API --> Service[Service module]
  API --> Booking[Booking module]
  API --> AI[AI classification module]
  Auth --> Mongo[(MongoDB)]
  Service --> Mongo
  Booking --> Mongo
  Service --> Redis[(Redis cache)]
  AI --> LLM[LLM provider]
```

## Database schema
- **User**: name, email (unique), password (bcrypt hash), role (`customer` or `admin`)
- **Service**: name, description, category, price, availability
- **Booking**: userId (User reference), serviceId (Service reference), description, bookingDate, bookingTime, status, AI category/issue

## API flow
1. Customer registers/logs in; API returns JWT.
2. Frontend sends JWT in `Authorization: Bearer <token>`.
3. Customer selects service, date/time, and issue text.
4. Optional AI classification: `POST /api/ai/classify`; recommendation is reviewed by customer.
5. Booking: `POST /api/bookings`; API validates and persists a `Pending` booking.
6. Admin views bookings and updates status via `PUT /api/bookings/:id/status`.

## API endpoints
| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/services` | Public |
| POST | `/api/services` | Admin |
| PUT | `/api/services/:id` | Admin |
| DELETE | `/api/services/:id` | Admin |
| POST | `/api/bookings` | Customer |
| GET | `/api/bookings/my` | Customer |
| GET | `/api/bookings` | Admin |
| PUT | `/api/bookings/:id/status` | Admin |
| DELETE | `/api/bookings/:id` | Booking owner |
| POST | `/api/ai/classify` | Authenticated; rate-limited |
| GET | `/api/health` | Public |

## Local setup
Requirements: Node.js 20+, MongoDB, and optionally Redis.

### Backend
```bash
cd backend
cp .env.example .env
# Set MONGO_URI and JWT_SECRET; configure Redis and Gemini credentials if desired
npm install
npm run dev
```
API default: `http://localhost:5000`. Health check: `/api/health`.

### Seed sample services
After backend starts, create an admin account manually in MongoDB (set `role` to `admin` on a registered user). Then use the admin login token to POST service entries to `/api/services`, or insert sample services directly:
```json
[
  {"name":"AC Repair","description":"AC inspection and cooling repair","category":"AC Repair","price":500,"availability":true},
  {"name":"Plumbing","description":"Tap, pipe and sink repair","category":"Plumbing","price":300,"availability":true},
  {"name":"Electrical Repair","description":"Safe electrical troubleshooting","category":"Electrical Repair","price":400,"availability":true},
  {"name":"Home Cleaning","description":"Home and room cleaning service","category":"Home Cleaning","price":600,"availability":true}
]
```
For convenience, create these documents in MongoDB Compass. Registration always creates a customer; never make public self-registration assign admin privileges.

### Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Frontend default: `http://localhost:5173`.

## Environment variables (names only)
Backend `.env`:
- `PORT`
- `MONGO_URI`
- `JWT_SECRET`
- `REDIS_URL`
- `LLM_API_KEY`
- `LLM_API_URL`
- `LLM_MODEL`
- `CLIENT_URL`

Frontend `.env`:
- `VITE_API_URL`

No secrets should be committed.

## Testing
```bash
cd backend
npm test
```
Tests include health/unknown route/auth gate and mocked AI success, category validation, and provider failure. Integration tests requiring MongoDB should use a dedicated test database if expanded.

## Docker
```bash
cd backend
docker build -t smart-service-booking-api .
docker run --env-file .env -p 5000:5000 smart-service-booking-api
```
The container requires reachable MongoDB and optional Redis.

## CI/CD
GitHub Actions workflow at `.github/workflows/ci.yml` installs backend dependencies and runs Jest tests on pushes and pull requests to `main`. Extend with frontend build and deployment jobs after secrets and platform settings are configured.

## Deployment
- Frontend: Vercel (Root Directory `frontend`; build `npm run build`; set `VITE_API_URL` to deployed backend `/api`)
- Backend: Render (Root Directory `backend`; build `npm ci`; start `npm start`; configure environment variables)
- MongoDB: MongoDB Atlas
- Redis: managed Redis service
- Set backend `CLIENT_URL` to the deployed frontend origin.
- Live URLs: **Not deployed yet**. Add actual Vercel and Render URLs after deployment.

## Scope and privacy
Uses only synthetic/sample service descriptions. Do not enter confidential company data or personal sensitive information.
