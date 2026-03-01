# VICC — VersaTech Innovation Control Center

> Internal innovation tracker for VersaTech Global Solutions

A production-ready internal web application built with Next.js 14, TypeScript, Tailwind CSS, Supabase, and Recharts.

---

## 🗂 Folder Structure

```
vicc/
├── src/
│   ├── app/
│   │   ├── auth/login/page.tsx          # Login page
│   │   ├── dashboard/
│   │   │   ├── layout.tsx               # Dashboard layout (sidebar + topnav)
│   │   │   └── page.tsx                 # Dashboard with charts & stats
│   │   ├── innovations/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx                 # Innovations list (grid + list view)
│   │   │   └── [id]/
│   │   │       ├── layout.tsx
│   │   │       └── page.tsx             # Detail page with 4 tabs
│   │   ├── grants/
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx                 # Grants & Competitions tracker
│   │   ├── globals.css
│   │   ├── layout.tsx                   # Root layout (fonts)
│   │   └── page.tsx                     # Redirect → /dashboard
│   ├── components/
│   │   ├── innovations/
│   │   │   └── InnovationModal.tsx      # Create/Edit modal form
│   │   └── layout/
│   │       ├── Sidebar.tsx              # Navigation sidebar
│   │       └── TopNav.tsx               # Top navigation bar
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts                # Browser Supabase client
│   │   │   ├── server.ts                # Server Supabase client
│   │   │   └── middleware.ts            # Session management
│   │   └── utils.ts                     # Helper functions
│   └── types/
│       └── index.ts                     # TypeScript interfaces
├── middleware.ts                         # Next.js middleware (auth guard)
├── schema.sql                            # Supabase database schema
├── .env.example
├── next.config.mjs
├── tailwind.config.ts
└── tsconfig.json
```

---

## ⚡ Quick Start

### 1. Clone & Install

```bash
git clone <your-repo>
cd vicc
npm install
```

### 2. Set Up Supabase

1. Go to [supabase.com](https://supabase.com) → Create new project
2. Navigate to **SQL Editor**
3. Copy and run the contents of `schema.sql`
4. Go to **Settings → API** → Copy your Project URL and anon key

### 3. Configure Environment

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Create Your First User

In Supabase Dashboard → **Authentication → Users** → **Invite user** (or use the email sign-up).

To make a user an admin, run in SQL Editor:
```sql
UPDATE public.profiles SET role = 'admin' WHERE email = 'you@example.com';
```

### 5. Run the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to login.

---

## 🏗 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| Charts | Recharts |
| Icons | Lucide React |
| Fonts | Outfit + JetBrains Mono |

---

## 🔐 Authentication & Roles

| Role | Permissions |
|------|------------|
| `admin` | Full CRUD on all resources |
| `editor` | Create, read, update |
| `viewer` | Read-only access |

Roles are enforced via Supabase Row Level Security (RLS) policies.

---

## 📊 Features

### Dashboard
- Total innovations count
- Innovations by stage breakdown
- Total grants applied, won, and win rate
- Total funding secured
- Pie chart: stage distribution
- Bar chart: funding per innovation
- Recent activity feed

### Innovations Module
- Card view & list view toggle
- Create/Edit/Delete with modal form
- Fields: name, category, layer, stage, completion %, problem, vision, revenue model, priority score

### Innovation Detail (4 Tabs)
1. **Overview** — problem, vision, revenue model, quick stats
2. **Progress Log** — timeline of updates with status changes
3. **Grants & Competitions** — linked applications with funding stats
4. **Metrics** — charts for grant breakdown, monthly activity, health scores

### Grants & Competitions
- Filter by status (Applied/Shortlisted/Won/Rejected)
- Summary stats: total applied, won, win rate, funding secured
- Full table view linked to innovations

---

## 🚀 Deployment

```bash
npm run build
npm start
```

Or deploy to **Vercel** (recommended):
1. Push to GitHub
2. Import in Vercel
3. Add environment variables
4. Deploy

---

## 🔧 Development Notes

- **Dark mode**: Enabled by default via `dark` class on `<html>`; toggle button in TopNav
- **Auth guard**: `middleware.ts` protects all routes except `/auth/*`
- **RLS**: All tables have Row Level Security enabled
- **Session**: Managed via `@supabase/ssr` cookies

---

## 📝 Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=     # Required: Your Supabase project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY= # Required: Your Supabase anon/public key
```
