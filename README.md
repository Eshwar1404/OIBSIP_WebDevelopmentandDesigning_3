# Pizza App (React + Node.js + MongoDB)

Full stack pizza ordering system with:
- User and admin registration/login
- JWT authorization with role-based routes
- Email verification and forgot/reset password flows
- Pizza varieties dashboard
- Custom pizza builder (base/sauce/cheese/veggies/meat)
- Razorpay test-mode checkout integration
- Order placement and confirmation after payment success
- Admin inventory management and order status updates
- Real-time order status updates on user dashboard using Socket.IO
- Low-stock email alerts via scheduled cron job

## Project Structure
- `backend` - Express + MongoDB API
- `frontend` - React (Vite) UI

## Backend Setup
1. `cd backend`
2. `cp .env.example .env` (or create `.env` manually on Windows)
3. Fill values:
   - MongoDB URI
   - JWT secret
   - SMTP credentials
   - Razorpay test key id and secret
4. Install deps: `npm install`
5. Seed data: `npm run seed`
6. Start server: `npm run dev`

Default admin auto-created from `.env`:
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

## Frontend Setup
1. `cd frontend`
2. `cp .env.example .env`
3. Set `VITE_API_URL` and `VITE_RAZORPAY_KEY_ID`
4. Install deps: `npm install`
5. Start app: `npm run dev`

## Important Notes
- Razorpay is configured for test mode. Use your own test credentials from Razorpay dashboard.
- Email verification/reset links are sent through configured SMTP. If SMTP is missing, email send is skipped.
- Low-stock cron runs every 2 minutes and emails admin when stock is below threshold.

## API Highlights
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/verify-email?token=...`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`
- `GET /api/pizza/varieties`
- `GET /api/pizza/customization-options`
- `POST /api/orders/payment/create-order`
- `POST /api/orders/place`
- `GET /api/orders/my`
- `GET /api/admin/inventory`
- `POST /api/admin/inventory`
- `GET /api/admin/orders`
- `PATCH /api/admin/orders/:id/status`
