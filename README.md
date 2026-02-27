# 💼 Job Pipeline

A CRM-style Kanban board for tracking job applications — from discovery to offer.

![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?logo=vite)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)

## Features

- **Kanban pipeline** — Drag & drop cards between stages: Discovered → Applied → Interviewing → Offer / Rejected
- **Detail panel** — Click any card to edit company, role, location, salary range, contact info, notes
- **Search** — Filter by company, role, or location
- **Persistent** — Data saved to localStorage (survives refresh)
- **Import / Export** — Backup and restore your pipeline as JSON
- **Zero dependencies** — Pure React, no UI libraries

## Quick Start

```bash
# Install dependencies
npm install

# Start dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Deploy to Vercel (free)

1. Push this folder to a GitHub repo
2. Go to [vercel.com](https://vercel.com) and sign in with GitHub
3. Click **"Add New Project"** → import your repo
4. Vercel auto-detects Vite — just click **Deploy**
5. Done! You'll get a live URL like `your-project.vercel.app`

### Alternative: Deploy via Vercel CLI

```bash
npm i -g vercel
vercel
```

## Deploy to Netlify (free)

```bash
npm run build
# Drag the `dist` folder to https://app.netlify.com/drop
```

Or connect your GitHub repo for auto-deploys.

## Custom Domain

Both Vercel and Netlify support custom domains on their free tiers. Add your domain in the project settings after deploying.

## Project Structure

```
job-pipeline/
├── index.html          # Entry HTML
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx        # React mount
    └── App.jsx         # Full application (single component)
```

## Data Storage

Data is stored in the browser's `localStorage`. To move your data between devices, use the **Export** / **Import** buttons in the top bar.

## License

MIT — use it however you like.
