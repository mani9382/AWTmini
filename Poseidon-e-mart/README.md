# Poseidon e mart

A full-stack online shopping mini-project built with React, Vite, Node.js, Express and MongoDB.

## Features
- Responsive storefront with product search, category filters and sorting
- Product details and shopping cart
- JWT-based registration and login
- Checkout that creates an order in MongoDB
- Order history for signed-in users
- Admin-ready product API (protect routes with `ADMIN_EMAIL`)
- Seed script with sample products

## Requirements
Node.js 18+ and MongoDB (local or MongoDB Atlas).

## Run locally

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm run dev
```
Set `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` and (optionally) `ADMIN_EMAIL` in `backend/.env`.
API runs at `http://localhost:5000`; health check: `http://localhost:5000/api/health`.

### 2. Frontend
In a second terminal:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open the Vite URL shown in the terminal (usually `http://localhost:5173`).

## Demo accounts
Register a new account through the site. To create an admin account, register using the exact email configured as `ADMIN_EMAIL` in the backend environment.

## Deployment
See [DEPLOYMENT.md](DEPLOYMENT.md) for Render (backend) + Vercel (frontend) instructions.

## GitHub
```bash
git init
git add .
git commit -m "Initial Poseidon e mart project"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

## Practical submission
Use `PRACTICAL-SUBMISSION.md`. Add your real deployed URLs and genuine application screenshots before submitting. This ZIP does not contain fabricated deployment links or screenshots.
