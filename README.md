# HireBoard

HireBoard is a full-stack job application tracker built with Next.js App Router, Tailwind CSS, NextAuth.js, Prisma, and Supabase PostgreSQL.

## Features

- Google login with NextAuth.js
- Protected dashboard
- Kanban board for Applied, Interview, Offer, and Rejected applications
- Add, move, and delete job applications
- User-specific application data

## Local Setup

Create `.env.local` from `.env.example`, then run:

```powershell
npm.cmd install
npm.cmd run prisma:generate
npm.cmd run dev
```

The app runs at `http://localhost:3000`.
vercel: https://hireboard-orpin.vercel.app/dashboard
