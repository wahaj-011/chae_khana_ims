# Deployment Guide: PakResto ERP on Cloudflare Pages

This project has been configured for Cloudflare Pages with support for D1 Databases.

## Prerequisites
1. Node.js (v18 or later)
2. Cloudflare Account
3. Wrangler CLI (`npm install -g wrangler`)

## 1. Setup

Install dependencies:
```bash
npm install
```

## 2. Database Setup (Cloudflare D1)

Since you have a `schema.sql`, we will set up a D1 database on the Edge.

1. **Create the Database:**
   ```bash
   npx wrangler d1 create pakresto-db
   ```

2. **Update Configuration:**
   Copy the `database_id` output from the previous command and paste it into `wrangler.toml` (replace `REPLACE_WITH_YOUR_D1_DATABASE_ID`).

3. **Apply Schema:**
   Apply your existing SQL schema to the remote database:
   ```bash
   npx wrangler d1 execute pakresto-db --file=./schema.sql --remote
   ```

## 3. Development

Run the local development server (Vite):
```bash
npm run dev
```

## 4. Deployment

### Method A: Direct Upload (Easiest)
Build the project and deploy directly via Wrangler:

```bash
npm run deploy
```
This command runs `vite build` (creating the `dist` folder) and then pushes it to Cloudflare Pages.

### Method B: Git Integration (Recommended)
1. Push this code to a GitHub/GitLab repository.
2. Log in to the [Cloudflare Dashboard](https://dash.cloudflare.com).
3. Go to **Workers & Pages** > **Create Application** > **Pages** > **Connect to Git**.
4. Select your repository.
5. **Build Settings:**
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Build Output Directory:** `dist`
6. Save and Deploy.

## Notes on Architecture
- **Frontend:** The React app currently uses `localStorage`. To fully utilize D1, you should create Cloudflare Pages Functions in a `/functions` directory to act as your API, replacing the localStorage calls in `App.tsx` with `fetch('/api/...')` calls.
- **Node.js:** All Node.js dependencies have been removed from the runtime code. The build process uses Node, but the result is static HTML/JS/CSS compatible with Cloudflare Edge.
