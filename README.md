# PinnaxaOS - Enterprise Operating System

PinnaxaOS is a comprehensive cloud-based collaboration and execution platform designed for **Pinnaxa Industries Pvt. Ltd.** It streamlines international trading, project management, and strategic decision-making.

## 🚀 Core Features

- **Mission Control Dashboard**: Real-time analytics for revenue, shipments, and project health.
- **AI Idea Lab**: Propose business ideas and get instant SWOT/Feasibility analysis via Gemini AI.
- **Shipment Logistics**: End-to-end tracking of international trade with margin calculators.
- **Partner CRM**: Manage distributor relationships and monitor credit risks.
- **AI Reporting Engine**: Generate professional weekly/monthly executive summaries in seconds.

## 🛠 Tech Stack

- **Frontend**: React 19, Tailwind CSS, Recharts, Framer Motion.
- **Backend**: Node.js, Express, Better-SQLite3 (Demo) / PostgreSQL (Prod).
- **AI**: Google Gemini 3.1 Pro.
- **Deployment**: Dockerized for AWS/Vercel.

## 📦 Setup Instructions

1. **Environment Variables**:
   Copy `.env.example` to `.env` and add your `GEMINI_API_KEY`.

2. **Installation**:
   ```bash
   npm install
   ```

3. **Development**:
   ```bash
   npm run dev
   ```

4. **Production Build**:
   ```bash
   npm run build
   npm start
   ```

## 📂 Project Structure

- `/server.ts`: Express backend with SQLite integration.
- `/src/pages/`: Core modules (Dashboard, Ideas, Shipments, CRM, Reports).
- `/src/lib/gemini.ts`: AI service integration.
- `/src/lib/api.ts`: Frontend API client.

## 🔐 Roles & Permissions

- **Admin**: Full system access.
- **Partner**: View-only with budget approval rights.
- **Manager**: Project and task assignment.
- **Executive**: Task execution and personal dashboard.

---
© 2026 Pinnaxa Industries Pvt. Ltd.
