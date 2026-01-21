# WillPay - Payment Platform PRD

## Original Problem Statement
Build WillPay - a fintech platform by CherryCo. It's a behavioral wallet and payment platform with "Pay with WillPay" universal payment method. Features include user wallets, merchant payment acceptance, deep links/payment URLs, and merchant dashboard for transactions, payouts, API keys, and settings.

## User Personas
1. **Merchants**: Business owners who want to accept payments
2. **Developers**: Technical users integrating WillPay API
3. **End Users**: Customers making payments via QR code

## Core Requirements
- JWT-based authentication
- QR code payment generation
- Real-time payment status polling
- Merchant dashboard with payments, transactions, payouts
- API keys and webhooks management
- Notification system

## Implemented Features (Jan 21, 2025)

### Public Pages
- [x] Landing page with hero, features, how-it-works
- [x] How it Works page
- [x] Features page
- [x] Developers page with API documentation
- [x] About page

### Authentication
- [x] User registration (email, password, full name, business name)
- [x] User login with JWT
- [x] Protected routes

### Merchant Dashboard
- [x] Overview with stats (revenue, balance, payments count)
- [x] Payments page with creation modal
- [x] QR code generation with qrcode.react
- [x] Payment completion simulation
- [x] 10-minute countdown timer
- [x] Transactions list
- [x] Payouts management
- [x] API Keys CRUD
- [x] Webhooks configuration
- [x] Settings (profile, notifications)

### Payment Flow
- [x] Create payment request
- [x] Generate QR code URL
- [x] Deep link URL generation
- [x] Status polling every 3 seconds
- [x] Payment completion updates
- [x] Balance updates
- [x] Transaction creation

### Backend API
- [x] All auth routes (/auth/register, /auth/login, /auth/me)
- [x] Merchant routes (/merchant/profile, /merchant/balance, /merchant/payout)
- [x] Payment routes (/payments/create, /payments, /payments/:id, /payments/:id/complete)
- [x] API Keys routes (/apikeys, /apikeys/create, /apikeys/:id)
- [x] Webhooks routes (/webhooks, /webhooks/create, /webhooks/test)
- [x] Notifications routes
- [x] Dashboard stats

## Tech Stack
- Frontend: React + React Router + TailwindCSS + Shadcn UI
- Backend: FastAPI + MongoDB
- Auth: JWT (python-jose)
- QR Code: qrcode.react

## Prioritized Backlog

### P0 - Done
All core features implemented

### P1 - Future Enhancements
- Real WebSocket for payment status
- Email notifications
- Multi-currency support
- Analytics charts/graphs

### P2 - Nice to Have
- Mobile app simulation
- Bulk payment creation
- CSV export
- Two-factor authentication
