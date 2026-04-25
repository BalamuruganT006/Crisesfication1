# Rapid Crisis Response - Web Dashboard

## Quick Start

```bash
cd frontend/web

# Install dependencies
npm install

# Run development server
npm run dev
```

## Features

- **Dashboard** - Overview stats and quick actions
- **Incidents** - View, filter, and create incidents
- **Alerts** - Emergency alert management
- **Resources** - Resource tracking (ambulances, fire trucks, etc.)
- **Settings** - API configuration

## Pages

- Dashboard: `/`
- Incidents: `/incidents`
- Alerts: `/alerts`
- Resources: `/resources`
- Settings: `/settings`

## Environment Variables

Create `.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Tech Stack

- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- Axios