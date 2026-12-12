# DeskFlow: IT help desk ticket system

A full-stack service desk app for logging, routing and resolving IT issues, with SLA tracking and a live dashboard. Built with **Next.js 16, React 19, Node.js API routes, MongoDB (Mongoose) and Tailwind CSS 4**.

I built it from my day-to-day work in IT support, where I use ServiceNow and Jira. It follows the same flow a real service desk uses: a user logs an incident, an agent picks it up, and the SLA clock decides what gets worked first.

![SLA dashboard](docs/dashboard.png)

## Features

- **Role-based access.** Three roles: *requesters* log and follow their own tickets, *agents* work the whole queue, *admins* also manage users and roles. Checked on every API route, not only in the UI.
- **Ticket lifecycle.** New → In Progress → On Hold → Resolved → Closed. Requesters confirm a fix to close a ticket or reopen it. Assigning a new ticket moves it to In Progress.
- **SLA engine.** Each priority has a first-response and a resolution target (Critical 1h / 4h, High 4h / 24h, Medium 8h / 3 days, Low 24h / 5 days). Tickets show *On track*, *At risk* (75% of time used), *Breached* or *Met*, with time left.
- **SLA dashboard.** Open and unassigned counts, breaches, resolution and first-response compliance, average resolve time, created vs resolved trend, open work by priority and SLA state, agent workload and top categories. Built with MongoDB aggregation pipelines and Recharts.
- **Conversation and audit trail.** Public replies, **internal notes** that requesters never see, and a history of every change (who changed what, from and to).
- **Queue tools.** Search by number, title or description; filter by status, priority, category and assignee; sort by SLA due date.
- **ServiceNow-style numbers** (INC0001001) from an atomic MongoDB counter.
- **Secure sessions.** Passwords hashed with bcrypt; sessions are signed JWTs (jose) in an httpOnly, SameSite cookie.
- **Seed script** with 10 users and 84 realistic tickets (VPN drops, MFA, Intune compliance, ERP outages, phishing reports and more).
- Responsive layout, keyboard focus states, and the same black-and-white look as my portfolio.

| Ticket queue | Ticket detail |
| --- | --- |
| ![Queue](docs/queue.png) | ![Ticket](docs/ticket.png) |
| **Sign in** | **Admin: users and roles** |
| ![Login](docs/login.png) | ![Users](docs/users.png) |

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | Next.js 16 App Router, React 19 (server and client components), Tailwind CSS 4, Recharts |
| Backend | Next.js route handlers on Node.js, REST JSON API |
| Database | MongoDB with Mongoose (schemas, indexes, aggregation, populate) |
| Auth | bcryptjs, JWT (jose), httpOnly cookies, role checks per route |
| Hosting | Vercel + MongoDB Atlas |

## Run it locally

You need Node.js 20+ and a MongoDB database (local, Docker, or a free Atlas cluster).

```bash
npm install
cp .env.example .env.local      # then set MONGODB_URI and AUTH_SECRET
npm run seed                    # loads demo users and tickets (wipes users and tickets first)
npm run dev                     # http://localhost:3000
```

No MongoDB installed? Start one with Docker: `docker run -d -p 27017:27017 mongo:7`.

Make a secret with `openssl rand -base64 32`.

### Demo accounts

All use the password `demo1234`.

| Role | Email |
| --- | --- |
| Admin | admin@deskflow.dev |
| Agent | alex@deskflow.dev (also priya@, daniel@) |
| Requester | jordan@deskflow.dev (also taylor@, emily@, chris@, aisha@, ryan@) |

## Deploy (Vercel + MongoDB Atlas)

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas), add a database user, and allow access from anywhere (`0.0.0.0/0`) so Vercel can connect. Copy the connection string.
2. Push this folder to a GitHub repository.
3. In [Vercel](https://vercel.com/new), import the repository. Add the environment variables `MONGODB_URI` and `AUTH_SECRET`, then deploy.
4. Seed the hosted database once from your computer: put the Atlas `MONGODB_URI` in `.env.local` and run `npm run seed`.

## API

All routes return JSON and need a signed-in session cookie, except login and register.

| Method | Route | Who | What |
| --- | --- | --- | --- |
| POST | `/api/auth/login` | anyone | Sign in, sets the session cookie |
| POST | `/api/auth/register` | anyone | Create a requester account |
| POST | `/api/auth/logout` | signed in | Clear the session |
| GET | `/api/auth/me` | signed in | Current user |
| GET | `/api/tickets?status=open&priority=High&assignee=me&q=vpn&sort=due` | signed in | List tickets (requesters only see their own) |
| POST | `/api/tickets` | signed in | Create a ticket |
| GET | `/api/tickets/:id` | owner or staff | Ticket with comments and history |
| PATCH | `/api/tickets/:id` | staff; owner for close/reopen | Change status, priority, assignee, category |
| POST | `/api/tickets/:id/comments` | owner or staff | Add a reply or internal note |
| GET | `/api/stats` | staff | Dashboard numbers |
| GET | `/api/users?role=agent` | staff | Agents for assignment (admins get all users without `role`) |
| PATCH | `/api/users/:id` | admin | Change a user's role |

## Project structure

```
app/
  (app)/            signed-in pages: dashboard, tickets, tickets/[id], tickets/new, users
  api/              REST route handlers
  login/            sign in and sign up
components/         UI: tables, filters, ticket actions, charts, badges
lib/
  models.js         Mongoose schemas: User, Ticket (embedded comments and history), Counter
  tickets.js        ticket queries and business rules (permissions, lifecycle, SLA re-basing)
  stats.js          dashboard aggregation pipelines
  sla.js            SLA targets, due dates, on-track / at-risk / breached
  auth.js           JWT sessions and role checks
scripts/seed.mjs    demo data
```

## What I'd add next

- Email notifications when a ticket is assigned, replied to, or about to breach
- File attachments (screenshots) stored in S3 or Vercel Blob
- Business-hours SLA clocks that pause while a ticket is On Hold
- Knowledge base articles linked from resolved tickets
- Automated tests (Vitest for business rules, Playwright for flows)

---

Built by [Mayur Patel](https://github.com/Mayurrr1512), Software Development graduate, Bow Valley College.
