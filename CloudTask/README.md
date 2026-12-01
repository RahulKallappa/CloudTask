# CloudTask — Cloud-Based Student Task Management System

CloudTask is a beginner-friendly Cloud Computing Mini Project built with **React + Vite**, **Tailwind CSS**, **Supabase (PostgreSQL + Authentication)**, **GitHub Actions (CI)**, and **Vercel (Cloud Hosting / CD)**.

---

## Features

- **Student Authentication**: Register and sign in securely with email and password via Supabase Auth.
- **Dashboard Overview**: Real-time task statistics (Total, Pending, Completed, Overdue), completion progress bar, and upcoming deadlines.
- **Full Task CRUD**: Create, edit, delete, and toggle tasks between Pending and Completed.
- **Deadlines & Priorities**: Set task due dates, course tags (e.g., `CS402`), and Low / Medium / High priorities.
- **Search, Filter & Sort**: Filter by status or priority, search across title/course/notes, and sort by deadline or priority.
- **Responsive UI**: Clean navy, white, and teal dashboard with a persistent desktop sidebar, mobile drawer navigation, and adaptive table/card views.
- **Row-Level Security (RLS)**: PostgreSQL policies ensure each student can only access their own tasks.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite, React Router |
| Styling | Tailwind CSS, Lucide Icons |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth |
| CI Pipeline | GitHub Actions (`npm ci`, lint, test, build) |
| Cloud Hosting & CD | Vercel (automatic GitHub deployments) |

---

## Project Structure

```text
CloudTask/
├── .github/
│   └── workflows/
│       └── ci.yml              # GitHub Actions CI pipeline
├── public/
│   └── favicon.svg
├── src/
│   ├── __tests__/              # Vitest + React Testing Library specs
│   ├── components/
│   │   ├── Dashboard.jsx       # KPI stat cards, progress, upcoming deadlines
│   │   ├── Navbar.jsx          # Responsive sidebar & mobile navigation
│   │   ├── TaskCard.jsx        # Mobile & grid task card
│   │   ├── TaskModal.jsx       # Create / Edit task modal
│   │   └── TaskTable.jsx       # Desktop task table
│   ├── context/
│   │   └── AuthContext.jsx     # Supabase Auth session provider
│   ├── lib/
│   │   ├── supabase.js         # Supabase client initialization
│   │   ├── taskService.js      # PostgreSQL CRUD operations
│   │   └── taskUtils.js        # Stats, filtering, sorting, formatting helpers
│   ├── pages/
│   │   ├── Login.jsx           # Student login page
│   │   ├── Register.jsx        # Student registration page
│   │   └── Tasks.jsx           # Task management board
│   ├── test/
│   │   └── setup.js
│   ├── App.jsx                 # Routing and protected layout
│   ├── index.css               # Tailwind CSS entry
│   └── main.jsx                # React root render
├── supabase/
│   ├── schema.sql              # Tables, triggers, indexes, and RLS policies
│   └── seed.sql                # Optional sample task rows
├── .env.example                # Environment variable template
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vercel.json                 # SPA rewrite rules for Vercel
└── vite.config.js
```

---

## 1. Local Setup Instructions

### Prerequisites
- Node.js 20+ and npm
- A free [Supabase](https://supabase.com/) account
- A [GitHub](https://github.com/) account and [Vercel](https://vercel.com/) account

### Step 1: Install Dependencies
```bash
cd CloudTask
npm install
```

### Step 2: Set Up Supabase Project & Database
1. Go to [Supabase Dashboard](https://supabase.com/dashboard) and click **New Project**.
2. Open **SQL Editor** -> **New Query**.
3. Copy and paste the contents of `supabase/schema.sql` and click **Run**.
   - This creates the `profiles` and `tasks` tables, `updated_at` triggers, new-user profile trigger, and **Row-Level Security (RLS)** policies.
4. *(Optional)* In **Authentication -> Providers -> Email**, you can disable **Confirm email** during local development if you want instant login right after registration.

### Step 3: Configure Environment Variables
1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   *(On Windows PowerShell: `Copy-Item .env.example .env`)*
2. In your Supabase Dashboard, go to **Project Settings -> API** and copy:
   - **Project URL** -> `VITE_SUPABASE_URL`
   - **anon public** key -> `VITE_SUPABASE_ANON_KEY`
3. Paste them into `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-anon-key-here
   ```

> **Security Note:** Never put your Supabase `service_role` key in frontend code, `.env` with a `VITE_` prefix, or commit `.env` to GitHub. The `anon` key is safe for browser use because PostgreSQL Row-Level Security (`auth.uid() = user_id`) enforces access control at the database layer.

### Step 4: Start the Development Server
```bash
npm run dev
```
Open the local URL printed by Vite (typically `http://localhost:5173`).

---

## 2. Testing & Quality Checks

CloudTask uses **Vitest**, **React Testing Library**, and **ESLint**.

| Command | Purpose |
| --- | --- |
| `npm test` | Run all unit and integration tests once |
| `npm run test:watch` | Run tests in watch mode during development |
| `npm run lint` | Run ESLint across all `.js` and `.jsx` files |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

---

## 3. GitHub Actions CI/CD Configuration

The CI pipeline is defined in `.github/workflows/ci.yml` and runs automatically on every **push** and **pull request** to the `main` branch.

Pipeline steps:
1. Checks out the repository (`actions/checkout@v4`).
2. Sets up Node.js 20 with npm dependency caching (`actions/setup-node@v4`).
3. Installs exact dependencies (`npm ci`).
4. Runs ESLint (`npm run lint`).
5. Runs the Vitest test suite (`npm test`).
6. Builds the Vite production bundle (`npm run build`).

### Adding Secrets to GitHub Actions (Optional for Build Env)
If you want CI builds to embed your Supabase environment values:
1. Open your GitHub repository -> **Settings -> Secrets and variables -> Actions**.
2. Add **New repository secret** for:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

---

## 4. Step-by-Step Vercel Deployment Guide

1. **Push your code to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial CloudTask project"
   git branch -M main
   git remote add origin https://github.com/<your-username>/CloudTask.git
   git push -u origin main
   ```
2. **Import into Vercel**:
   - Log in to [Vercel](https://vercel.com/) with your GitHub account.
   - Click **Add New... -> Project** and select your `CloudTask` repository.
3. **Configure Build Settings**:
   - **Framework Preset**: `Vite`
   - **Root Directory**: Leave as `./` if `CloudTask` is the repository root (or set to `CloudTask` if you pushed the parent folder).
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. **Add Environment Variables in Vercel**:
   - Under **Environment Variables**, add:
     - `VITE_SUPABASE_URL` = your Supabase Project URL
     - `VITE_SUPABASE_ANON_KEY` = your Supabase public `anon` key
5. **Deploy**:
   - Click **Deploy**. Vercel builds the app and provides a live `https://*.vercel.app` URL.
6. **Configure Supabase Redirect URLs**:
   - In Supabase Dashboard -> **Authentication -> URL Configuration**, add your Vercel production URL (e.g., `https://cloudtask.vercel.app`) to **Site URL** and **Redirect URLs**.
7. **Automatic Continuous Deployment**:
   - Every push to `main` automatically triggers both the **GitHub Actions CI check** and a **Vercel production deployment**.
   - Every pull request opens an isolated **Vercel Preview Deployment**.
