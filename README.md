# WeaveYourAD

**WeaveYourAD** is an AI-powered commercial advertisement generator that turns product photos and model references into studio-grade ad creatives, multi-angle bundles, and short-form social videos.

---

## Key Features

- **3D Interactive Video Showcase**: Minimalist dark landing page featuring an interactive 3D rotating video carousel, pricing plans, and FAQ.
- **AI Ad Image Generation**: Generates commercial product-in-context imagery using **Google Gemini (`gemini-2.5-flash-image`)** from uploaded product and model photos.
- **3-Angle Ad Bundles**: Generates **Hero Shot**, **Feature Detail**, and **Lifestyle Action** creatives in parallel.
- **AI Video Generation**: Animates generated ad images into `.mp4` video commercials via **Gemini Omni (`gemini-omni-1.2-flash`)**.
- **Community Showcase**: Public gallery of published ads with live search and hover-to-play audio previews.
- **Credits & Payments**: New accounts start with **80 free credits**, with Razorpay integration for purchasing additional credit plans.
- **Authentication & Admin Portal**: Powered by **Clerk** with role-based access control, analytics charts, user/credit management, AI monitoring, and audit logs.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS, Framer Motion, React Router, Clerk |
| **Backend** | Node.js, Express 5, TypeScript, Winston, Multer, Sentry |
| **Database** | PostgreSQL (Neon Serverless), Prisma 7 |
| **AI & Media** | Google Gemini (`gemini-2.5-flash-image`, `gemini-omni-1.2-flash`), Cloudinary |
| **Payments** | Razorpay |

---

## Folder Structure

```text
WeaveYourAD/
├── client/          # React + TypeScript + Vite frontend
│   ├── src/
│   │   ├── assets/      # Static images, carousel videos, plans/FAQ data
│   │   ├── components/  # CircularCarousel, Navbar, FloatingNav, ProjectCard, Pricing, Faq
│   │   ├── configs/     # Axios API client
│   │   ├── pages/       # Home, Genetator, Result, Community, MyGenerations, Plans, Admin
│   │   └── services/    # Razorpay payment helpers
├── server/          # Express + TypeScript backend API
│   ├── configs/         # Prisma, Logger, Multer, Sentry, AI config
│   ├── controllers/     # Project, User, Payment, Admin, Clerk webhook handlers
│   ├── middlewares/     # Auth, AdminAuth, RequestLogger, ErrorHandler
│   ├── routes/          # /api/project, /api/user, /api/payment, /api/admin
│   └── services/        # Gemini AI, Admin analytics, Clerk user sync
├── database/        # Standalone Prisma schema, migrations & config
│   ├── migrations/
│   ├── prisma.config.ts
│   └── schema.prisma
└── start.bat        # Windows one-click launcher (Backend + Frontend)
```

---

## Getting Started

### 1. Clone the Repository
```bash
git clone https://github.com/ruchir58/WeaveYourAD.git
cd WeaveYourAD
```

### 2. Configure Environment Variables
- **`server/.env`** (see `server/.env.example`):
  - `DATABASE_URL`
  - `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_WEBHOOK_SIGNING_SECRET`
  - `CLOUDINARY_URL`
  - `CLIENT_URL`
  - `GOOGLE_CLOUD_API_KEY`, `GOOGLE_IMAGE_MODEL`, `GOOGLE_VIDEO_MODEL`
  - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`
- **`client/.env`**:
  - `VITE_CLERK_PUBLISHABLE_KEY`
  - `VITE_BASEURL` (e.g. `http://localhost:5001`)
  - `VITE_RAZORPAY_KEY_ID`

### 3. Install Dependencies & Generate Prisma Client
```bash
# Backend
cd server
npm install
npx prisma generate --config ../database/prisma.config.ts

# Frontend
cd ../client
npm install
```

### 4. Run Locally
- **Windows (One-Click):** Double-click `start.bat`
- **Manual:**
  ```bash
  # Terminal 1 (Backend - http://localhost:5001)
  cd server
  npm start

  # Terminal 2 (Frontend - http://localhost:5173)
  cd client
  npm run dev
  ```
