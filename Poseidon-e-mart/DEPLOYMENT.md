# Deployment guide

## MongoDB Atlas
1. Create a free MongoDB Atlas cluster.
2. Create a database user and allow your deployment provider's IP access (for a student demo, `0.0.0.0/0` is convenient but less restrictive access is preferable).
3. Copy the connection string and replace the password/database placeholders.

## Deploy backend to Render
1. Push this project to GitHub.
2. In Render, create **New > Web Service** and select the repository.
3. Set **Root Directory** to `backend`.
4. Build command: `npm install`
5. Start command: `npm start`
6. Add environment variables:
   - `MONGODB_URI` = your Atlas connection string
   - `JWT_SECRET` = a long random secret
   - `CLIENT_URL` = your deployed frontend URL (you can update this after deploying frontend)
   - `ADMIN_EMAIL` = optional email used for admin role assignment
   - `NODE_ENV` = `production`
7. Deploy and verify `https://YOUR-BACKEND.onrender.com/api/health`.

## Deploy frontend to Vercel
1. Import the same GitHub repository into Vercel.
2. Set **Root Directory** to `frontend`.
3. Framework preset: Vite.
4. Add environment variable `VITE_API_URL` = `https://YOUR-BACKEND.onrender.com/api` (no trailing slash).
5. Deploy.
6. Copy the Vercel URL and update backend `CLIENT_URL` to that exact URL, then redeploy backend.

## Final verification
- Open the frontend URL in a private browser window.
- Register, log in, add an item to cart, and place a test order.
- Confirm the order appears in the account's order history.
- Verify the backend `/api/health` endpoint.
- Capture genuine screenshots of the working deployed app and add them to `screenshots/`.
