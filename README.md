# Masar – Creative Talent & Opportunities Platform

**Masar** (مسار, "path") is a full-stack web platform that connects creative talents (illustrators, designers, photographers, writers, performers…) with organizations offering jobs, internships, freelance work and open calls.

**Live demo: <https://masar-eight-alpha.vercel.app>** (log in with one of the [demo accounts](#demo-accounts)).

It has three role-based experiences:

- **Visitors** browse and search talents and opportunities.
- **Talents** build a profile and portfolio, apply to opportunities and follow each application's status.
- **Organizations** publish opportunities, review applicants, and shortlist, accept or decline them.

![Home page](docs/screenshots/home.png)

| Opportunities search | Talent profile |
| --- | --- |
| ![Opportunities](docs/screenshots/opportunities.png) | ![Talent profile](docs/screenshots/talent-profile.png) |

## Features

- **Onboarding by role:** sign up as a talent or an organization, then complete a guided profile step.
- **Profile management:** editable talent profiles (discipline, skills, availability, remote preference) and organization pages.
- **Content publishing:** talents publish portfolio works; organizations publish opportunities with requirements, compensation and deadlines.
- **Advanced search and filtering:** keyword search plus filters for discipline, type, city, availability and remote work, with sorting and pagination. Filters live in the URL, so every search can be shared and works without JavaScript.
- **Application workflow:** apply with a message, withdraw while pending; organizations filter applicants by status and move them through *Pending → Shortlisted → Accepted / Declined*.
- **Dashboards:** stats, recent activity and recommendations based on the talent's discipline.
- **Public REST API:** read-only JSON endpoints for opportunities and talents.
- **Accessibility:** semantic landmarks, skip link, labelled form fields with `aria-describedby` errors, visible focus styles, `aria-current` navigation, and keyboard-friendly controls.
- **Responsive design:** mobile-first layouts from 375 px up.

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) (App Router, Server Components, Server Actions, Route Handlers) |
| UI | React 19, TypeScript, Tailwind CSS 4 |
| Backend | Node.js runtime: Server Actions for mutations, Route Handlers for the REST API |
| Database | PostgreSQL (Neon) with Prisma ORM 7 (driver adapter `@prisma/adapter-pg`) |
| Hosting | Vercel; migrations run on every deploy (`vercel-build`) |
| Auth | Email and password with bcrypt hashing; stateless sessions in signed, HTTP-only JWT cookies (`jose`) |
| Validation | Zod schemas shared by every form and action |

## Architecture

```
Browser ──► proxy.ts (optimistic cookie check for /dashboard, /onboarding)
        ──► Server Components ──► lib/queries.ts ──► Prisma ──► PostgreSQL
        ──► Server Actions (actions/*) ──► lib/dal.ts (auth + role checks) ──► Prisma
        ──► Route Handlers (app/api/*) ──► lib/queries.ts
```

Security decisions:

- **Authorization happens next to the data.** `src/lib/dal.ts` (data access layer) verifies the session and role. Every server action calls it again, so the proxy is never the only line of defense.
- **Ownership checks in queries.** Updates and deletes filter by the owner (`deleteMany({ where: { id, talentId } })`), so users can never change other users' data, even with a forged ID.
- **No account enumeration.** Login returns the same message for an unknown email and a wrong password.
- **Safe redirects.** The `next` parameter after login only accepts relative paths.
- **DTO-style selects.** Queries select only the fields a page needs; password hashes and emails never reach public pages or the API.

## Getting started

Requirements: **Node.js 20+** and a PostgreSQL database. For local development, `npx prisma dev` starts one for you.

```bash
git clone https://github.com/ibarahma44-lgtm/masar-fullstack-platform.git
cd masar-fullstack-platform
npm install
npx prisma dev --name masar --detach   # local PostgreSQL; prints its DATABASE_URL
cp .env.example .env                  # set DATABASE_URL and a long random SESSION_SECRET
npm run setup                         # apply migrations, generate the client, load demo data
npm run dev
```

Open <http://localhost:3000>.

### Demo accounts

Every seeded account uses the password **`masar-demo-2026`**:

| Role | Email |
| --- | --- |
| Talent | `sara-bianchi@demo.masar.app` |
| Talent | `layla-haddad@demo.masar.app` |
| Organization | `pixel-forge@demo.masar.app` |
| Organization | `fondazione-luce@demo.masar.app` |

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generate route types and run the TypeScript compiler |
| `npm run db:migrate` | Create and apply a migration after editing `prisma/schema.prisma` |
| `npm run db:seed` | Reset and reload the demo data |
| `npm run db:reset` | Drop the database, re-apply migrations and seed |

## REST API

Both endpoints are public, read-only and paginated (9 items per page).

```
GET /api/opportunities?q=&type=JOB|INTERNSHIP|FREELANCE|OPEN_CALL&discipline=&city=&remote=1&sort=deadline&page=1
GET /api/talents?q=&discipline=&city=&availability=OPEN|LIMITED&remote=1&page=1
```

Example response:

```json
{
  "total": 1,
  "page": 1,
  "pages": 1,
  "data": [
    {
      "name": "Sara Bianchi",
      "slug": "sara-bianchi",
      "discipline": "UI/UX Design",
      "skills": ["Figma", "User research", "Design systems"],
      "availability": "OPEN",
      "url": "http://localhost:3000/talents/sara-bianchi"
    }
  ]
}
```

## Project structure

```
prisma/
  schema.prisma        Data model: User, TalentProfile, OrganizationProfile, Work, Opportunity, Application
  seed.ts              Demo data
src/
  actions/             Server Actions: auth, profile, works, opportunities, applications
  app/                 Routes (App Router)
    api/               REST endpoints
    dashboard/         Role-based dashboards
    opportunities/  talents/  organizations/  login/  signup/  onboarding/
  components/          UI components and client forms
  lib/
    dal.ts             Data access layer: session and role checks
    session.ts         JWT cookie sessions
    queries.ts         Search and filter queries shared by pages and API
    validation.ts      Zod schemas
  proxy.ts             Optimistic route protection
```

## Data model

```
User 1─1 TalentProfile 1─* Work
  │            └──────────1─* Application *─1 Opportunity
  └─1─1 OrganizationProfile ─────────────────1─* Opportunity
```

## Roadmap

- Image uploads for avatars and portfolio works (S3-compatible storage)
- Email notifications when an application status changes
- Saved searches and bookmarks
- Arabic and Italian interface (i18n with RTL support)
- Automated tests (Vitest and Playwright)

## Author

**Ibrahim Barahma** · Frontend / Full-Stack Developer · [GitHub](https://github.com/ibarahma44-lgtm) · [LinkedIn](https://linkedin.com/in/ibrahim-barahma-2b284b342)
