# Deployment Guide — CSBS Portal

This document outlines instructions for local development setup and staging/production deployments.

---

## 1. Local Development Setup

### Server (.env configuration)
Create a `.env` file inside `/server` with:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/csbs_portal
JWT_ACCESS_SECRET=your_access_secret_token_123
JWT_REFRESH_SECRET=your_refresh_secret_token_123
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### Client (.env configuration)
Create a `.env` file inside `/client` with:
```env
VITE_API_URL=http://localhost:5000/api/v1
```

### Execution Commands
1. **Initialize and Seed Database**:
   ```bash
   cd server
   node scripts/seed.js
   ```
2. **Start Backend Server**:
   ```bash
   cd server
   npm run dev
   ```
3. **Start Frontend Client**:
   ```bash
   cd client
   npm run dev
   ```

---

## 2. MongoDB Atlas Configuration
1. Register a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a free shared cluster.
3. Under **Database Access**, add a user with read/write privileges.
4. Under **Network Access**, whitelist your hosting IPs (or `0.0.0.0/0` for Render).
5. Retrieve your cluster connection URI string, replace `<password>` with your database user password, and set it as the value of `MONGO_URI` in your production environments.

---

## 3. Render or AWS Deployment (Backend)
1. Link your backend repository to [Render](https://render.com) as a **Web Service**.
2. Set Environment settings:
   - Build Command: `npm install`
   - Start Command: `node server.js`
3. Add environment keys (`MONGO_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CLIENT_URL`, `NODE_ENV=production`).

---

## 4. Vercel Deployment (Frontend React)
1. Link your frontend repository to [Vercel](https://vercel.com).
2. Configure environment settings:
   - `VITE_API_URL`: Set to your Render backend API base (e.g. `https://csbs-backend.onrender.com/api/v1`).
3. Set the Root Directory as `client/` if deploy is managed in a monorepo setup, or specify the build options:
   - Build Command: `npm run build`
   - Output Directory: `dist`
