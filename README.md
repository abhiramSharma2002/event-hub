# EventHub: Event Management & Registration Platform

A full-stack MERN application where organizations sign up, create events, build a public landing page for each event without code, design a custom registration form, set ticket categories with capacity limits, publish a shareable link, collect free registrations and manage participants from a dashboard.

Built as the take-home assignment for Addon Shareware Private Limited.


---

## Table of contents

1. [Tech stack and reasons](#tech-stack-and-reasons)
2. [Features](#features)
3. [Setup](#setup)
4. [Test credentials](#test-credentials)
5. [Project structure](#project-structure)
6. [Database schema](#database-schema)
7. [API overview](#api-overview)
8. [Key design decisions](#key-design-decisions)
9. [Security](#security)
10. [Features completed, skipped, known issues](#features-completed-skipped-and-known-issues)
11. [Assumptions](#assumptions)
12. [Debugging and logs](#debugging-and-logs)

---

## Tech stack and reasons

| Layer | Choice | Why |
|---|---|---|
| Database | **MongoDB** (Mongoose) | Landing page sections and form fields are nested, flexible JSON (each section type has a different shape, each event has different form fields). A document model stores these naturally, with no join tables or migrations when a new field type is added. |
| Backend | **Node.js + Express** | Small, readable, and easy to structure in layers. |
| Frontend | **React (Vite) + React Router** | Fast dev server, component reuse for the builder and the public page. |
| Styling | **Tailwind CSS** | Quick, consistent, fully responsive UI. |
| Auth | **JWT in an httpOnly cookie** + bcrypt | The token cannot be read by JavaScript, so it is safer against XSS. Passwords are hashed. |
| Validation | **Zod** (server) + matching client checks | Validation on both sides, as required. The server is the source of truth. |
| Email | **Nodemailer** (any SMTP, Mailtrap sandbox recommended) | Provider independent. |
| Uploads | **Multer** (local `server/uploads`) | No external account needed for a reviewer to run it. |
| CSV | **csv-stringify** | Participant export. |
| Hardening | helmet, express-rate-limit, morgan | Security headers, brute-force protection, request logs. |

---

## Features

### Organization (Module 1, 2)
- Sign up with organization name, email, phone, password, description and logo.
- Login and logout.
- Dashboard with total events, active events, total registrations, upcoming events, past events, recent registrations and a quick "Create event" action.
- Each organization can only see and manage its own events and registrations. This is enforced on the server.

### Events (Module 3)
- Three-step creation wizard: basics, media, organizer details.
- Name, description, category, date, start and end time, offline or online, venue or meeting link, organizer name, contact email and phone, banner and logo upload.
- Edit event details at any time.

### Landing page builder (Module 4)
- Editable main heading and sub-heading.
- Banner and logo images.
- Seven section types: About the Event (text and highlights), Event Schedule, Speakers / Guests (with photos), Sponsors (logo and link), Venue Details (with map link), FAQs, Contact Information.
- Add, remove, show or hide, and reorder sections (up and down buttons).
- Customize primary color, background color and font.
- Live Preview tab before publishing.

### Dynamic registration form builder (Module 5)
- Quick-add presets: phone, college or university, course or branch, year of study, company, designation, age, gender, address.
- Add custom fields and remove fields.
- Mark each field required or optional.
- Field types: short text, long text, email, phone, number, dropdown, radio, checkbox, date.
- Custom options for dropdown, radio and checkbox.
- Validation: required, email format, phone format, plus custom rules (min and max length for text, min and max value for numbers).
- Full Name and Email are locked (always present and required).
- The form appears automatically on the public event page.

### Ticket categories and capacity (Module 6)
- Multiple ticket categories per event (for example General, Student Pass, VIP), each with its own quantity.
- Maximum registrations for the whole event.
- Registration start and end dates.
- Remaining seats shown on the public page.
- Registration stops automatically when a category or the event is full, or when the date window closes.

### Publishing and public link (Module 7)
- Unique readable URL per event, for example `/event/techfest-2027`.
- Publish, unpublish, close or reopen registrations, cancel event, delete event.
- The public page needs no login.

### Participant registration (Module 8)
- Every submitted field is stored.
- Unique registration ID (format `EVT-XXXXXXXX`).
- Chosen ticket category is stored.
- Confirmation page after registration.
- Confirmation email (when SMTP is configured).

### Event management dashboard (Module 9)
- Per-event stats: total registrations, registrations per ticket category with progress bars, seats remaining.
- Participant list with pagination, full detail view, search by name, email or phone, filter by ticket category and registration date range.
- Export participants to CSV (respects the active filters).
- Event actions: edit details, edit landing page, edit tickets, close registrations, publish or unpublish, cancel, delete.

### UI/UX (Module 11)
- Responsive layout (mobile, tablet, desktop).
- Loading states, empty states, error states with retry.
- Client and server validation with clear field-level errors.
- Toast notifications.
- Global error boundary so a render crash shows a message instead of a blank page.

---

## Setup

### Prerequisites
- Node.js 18 or newer
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string
- npm

### 1. Clone

```bash
git clone https://github.com/<abhiramSharma2002>/event-platform.git
cd event-platform
```

### 2. Backend

```bash
cd server
npm install
cp .env.example .env     # Windows: copy .env.example .env
```

Edit `server/.env` (see the table below), then:

```bash
npm run seed             # creates a demo organization and a published demo event
npm run dev              # starts API on http://localhost:5000
```

### 3. Frontend (new terminal)

```bash
cd client
npm install
npm run dev              # starts app on http://localhost:5173
```

Open http://localhost:5173. Vite proxies `/api` and `/uploads` to the backend, so no extra CORS or cookie configuration is needed in development.

### Environment variables (`server/.env.example`)

| Variable | Purpose | Example |
|---|---|---|
| `PORT` | API port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/event-platform` |
| `JWT_SECRET` | Secret used to sign login tokens. Use a long random string. | `change_me_to_long_random_string` |
| `CLIENT_URL` | Frontend origin (CORS and email links) | `http://localhost:5173` |
| `SMTP_HOST` | SMTP server | `sandbox.smtp.mailtrap.io` |
| `SMTP_PORT` | SMTP port | `2525` |
| `SMTP_USER` | SMTP username | |
| `SMTP_PASS` | SMTP password | |
| `EMAIL_FROM` | Sender address | `events@example.com` |

**Email is optional.** If `SMTP_HOST` or `SMTP_USER` is empty, registrations still work and the server logs `Skipped (SMTP not configured)`. For a free sandbox, create a Mailtrap inbox and paste its SMTP credentials.

### Scripts

| Where | Command | What it does |
|---|---|---|
| server | `npm run dev` | API with auto-restart (nodemon) |
| server | `npm start` | API without auto-restart |
| server | `npm run seed` | Resets and recreates the demo organization and event |
| client | `npm run dev` | Vite dev server |
| client | `npm run build` | Production build |

---

## Test credentials

After running `npm run seed`:

| Role | Email | Password |
|---|---|---|
| Organization | `demo@example.com` | `Demo@123` |

The seed also creates a published event. Its public URL is printed in the terminal, for example `http://localhost:5173/event/techfest-2027`.

An admin account is not provided because the admin panel (bonus) was not built.

---

## Project structure

```
event-platform/
├── README.md
├── server/
│   ├── .env.example
│   ├── uploads/                  uploaded images (git-ignored)
│   └── src/
│       ├── config/               db connection
│       ├── models/               Organization, Event, TicketCategory, Registration
│       ├── routes/               URL to controller mapping only
│       ├── controllers/          read request, call service, send response
│       ├── services/             business logic (auth, events, tickets, registration, participants, email, dashboard)
│       ├── middleware/           auth, ownEvent, validate, upload, errorHandler
│       ├── validators/           Zod schemas
│       ├── utils/                slug, registration id, dynamic answer validation, logger, defaults
│       ├── seed.js               demo data
│       ├── app.js                express configuration
│       └── server.js             startup
└── client/
    └── src/
        ├── api/                  axios instance (with logging) and API functions
        ├── context/              AuthContext
        ├── hooks/                useAsync, useDebounce
        ├── routes/               ProtectedRoute, GuestRoute
        ├── utils/                validators, formatters, section definitions, logger
        ├── components/
        │   ├── ui/               Button, Input, Modal, Loader, EmptyState, ImageUpload ...
        │   ├── layout/           AuthLayout, DashboardLayout, EventLayout
        │   ├── events/           EventForm, TicketForm, CapacityForm, StatCard, EventRow
        │   ├── builder/          SectionEditor, ItemListEditor, StringListEditor
        │   └── public/           EventPage, SectionRenderer, RegistrationForm, DynamicField
        └── pages/                Login, Signup, Dashboard, CreateEvent, EventOverview, EditEvent,
                                  LandingBuilder, FormBuilder, Tickets, Participants, Preview,
                                  PublicEvent, Confirmation, NotFound
```

**Layering rule on the backend:** a request flows `route -> middleware (auth, ownership, validation) -> controller -> service -> model`. Routes only map URLs, controllers only handle request and response, services hold the logic. No file mixes these responsibilities.

---

## Database schema

```mermaid
erDiagram
    ORGANIZATION ||--o{ EVENT : owns
    EVENT ||--o{ TICKET_CATEGORY : has
    EVENT ||--o{ REGISTRATION : receives
    TICKET_CATEGORY ||--o{ REGISTRATION : chosen_in

    ORGANIZATION {
        ObjectId _id
        string name
        string email UK
        string phone
        string passwordHash
        string logo
        string description
        boolean isActive
    }
    EVENT {
        ObjectId _id
        ObjectId orgId FK
        string slug UK
        string status
        string name
        string description
        string category
        date date
        string startTime
        string endTime
        string mode
        string venue
        string banner
        string logo
        boolean registrationOpen
        date regStart
        date regEnd
        number maxRegistrations
        number registrationCount
        object theme
        array sections
        array formFields
    }
    TICKET_CATEGORY {
        ObjectId _id
        ObjectId eventId FK
        string name
        string description
        number quantity
        number sold
    }
    REGISTRATION {
        ObjectId _id
        string registrationId UK
        ObjectId eventId FK
        ObjectId ticketCategoryId FK
        string name
        string email
        string phone
        object answers
    }
```

Notes:
- `Event.sections[]` holds `{ type, title, enabled, content }`. The array order is the display order. `content` shape depends on the type (about, schedule, speakers, sponsors, venue, faqs, contact).
- `Event.formFields[]` holds `{ key, label, type, required, options, minLength, maxLength, min, max }`.
- `Event.status` is one of `draft`, `published`, `unpublished`, `cancelled`.
- `Registration.answers` stores every submitted field keyed by the form field `key`. `name`, `email` and `phone` are also stored as top-level fields so they can be indexed, searched and shown in lists.
- Indexes: unique `Event.slug`, unique `Registration.registrationId`, unique `(eventId, email)` on registrations, `(eventId, createdAt)` for listing.

---

## API overview

All routes are under `/api`. "Auth" means the login cookie is required. Every `/events/:eventId/...` route also verifies that the event belongs to the logged-in organization.

### Auth
| Method | Route | Description |
|---|---|---|
| POST | `/auth/signup` | Create organization (multipart form with optional logo) |
| POST | `/auth/login` | Login, sets cookie (rate limited) |
| POST | `/auth/logout` | Clears cookie |
| GET | `/auth/me` | Current organization |

### Dashboard and uploads (Auth)
| Method | Route | Description |
|---|---|---|
| GET | `/dashboard` | Totals, upcoming, past, recent registrations |
| POST | `/uploads` | Upload one image (max 2 MB), returns its URL |

### Events (Auth + ownership)
| Method | Route | Description |
|---|---|---|
| GET | `/events` | List own events |
| POST | `/events` | Create event (also creates a default General ticket and default sections and form) |
| GET | `/events/:eventId` | Event with ticket categories |
| PUT | `/events/:eventId` | Update event details |
| DELETE | `/events/:eventId` | Delete event with its tickets and registrations |
| PUT | `/events/:eventId/landing` | Update heading, theme and sections |
| PUT | `/events/:eventId/form` | Update registration form fields |
| PATCH | `/events/:eventId/status` | publish, unpublish or cancel |
| PATCH | `/events/:eventId/registration-settings` | open or close, event limit, registration window |
| GET | `/events/:eventId/stats` | Per-category and total counts, seats remaining |
| POST, PUT, DELETE | `/events/:eventId/tickets[/:ticketId]` | Manage ticket categories |
| GET | `/events/:eventId/registrations` | Participants (search, ticket, from, to, page, limit) |
| GET | `/events/:eventId/registrations/export` | CSV download (same filters) |
| GET | `/events/:eventId/registrations/:participantId` | One participant in full |

### Public (no login)
| Method | Route | Description |
|---|---|---|
| GET | `/public/events/:slug` | Published event, enabled sections, seats and registration state |
| POST | `/public/events/:slug/register` | Register (rate limited) |
| GET | `/public/registrations/:registrationId` | Confirmation details |

---

## Key design decisions

**1. Ticket categories are a separate collection.** Booking a seat must be atomic. With a separate collection, one query can say "increase `sold` only if `sold < quantity`". Doing that inside an embedded array is awkward and race-prone.

**2. Seat booking is atomic (no overselling).** Registration does not "read, check, then save". It runs `findOneAndUpdate` with `$expr: { $lt: ["$sold", "$quantity"] }` and `$inc`, once for the ticket category and once for the event limit. If a later step fails, the earlier increments are rolled back. Two people clicking the last seat at the same time cannot both succeed.

**3. Dynamic form validation happens on the server.** On submit, the server validates the answers against the event's own `formFields` (required, type, email and phone format, number range, text length, allowed options). Unknown keys are dropped, so only configured fields can be stored. The client runs the same rules for instant feedback, but the server never trusts it.

**4. Sections, form fields and theme are embedded in the Event document.** They are always read and written together with the event, and the array order is the display order, which makes reordering trivial.

**5. Registrations are their own collection.** They grow without bound and need search, filters, pagination and CSV export.

**6. Readable unique slugs.** Slug is generated from the event name. On a collision a short random suffix is added.

**7. Public page reuses the same component as Preview.** The builder preview and the live page both render `EventPage`, so what the organizer previews is what visitors see.

---

## Security

- Passwords hashed with bcrypt. The hash is never selected by default and never returned in API responses.
- JWT stored in an httpOnly, sameSite cookie (secure in production).
- **Server-side multi-tenant access control.** Every event route passes through an `ownEvent` middleware that loads the event with `{ _id, orgId: loggedInOrg }`. A request for someone else's event returns 404, so it does not even reveal that the event exists.
- Input validated with Zod on every write endpoint. Search input is regex-escaped. Invalid ObjectIds return 404 instead of crashing.
- Public links in sponsor and map fields are only rendered if they are `http` or `https`.
- Uploads: images only, 2 MB limit, random file names.
- Rate limiting on login and on public registration.
- helmet security headers.
- CSV export prefixes cells that start with `=`, `+`, `-` or `@` to prevent spreadsheet formula injection.
- Secrets live in `.env` (git-ignored). Only `.env.example` is committed.
- The email sender HTML-escapes all user-provided values.

---

## Features completed, skipped and known issues

### Completed (core, modules 1 to 9)
All sub-features listed in [Features](#features), plus module 11 (UI/UX) across all screens. Also done from the bonus list: custom validation rules (min and max length, number range), and a seed script for quick review.

### Skipped (bonus or optional)
- Admin panel (module 10)
- Downloadable ticket with QR code
- Drag-and-drop section reordering (up and down buttons are used)
- Additional landing page templates (one layout with customizable colors and fonts)
- Multiple event images and promotional video link
- Registrations-over-time chart
- File upload field type in the form builder
- Automated tests
- Live deployment

### Known issues and limitations
<!-- Update this list after final testing -->
- Uploaded images are stored on local disk. On hosts with ephemeral disks (many free tiers) they would be lost, and a cloud store such as Cloudinary or S3 would be needed.
- Confirmation emails are only sent when SMTP credentials are configured.
- The confirmation page is reachable by anyone who knows the registration ID. IDs are random and non-sequential, but there is no further protection.
- No password reset or email verification flow.
- Dates are stored as calendar dates (no per-event time zone).

---

## Assumptions

- "Active events" on the dashboard means events that are **published and not yet past**.
- One registration per email address per event (duplicates are rejected).
- Every event is created with default sections, a default form (Full Name, Email, Phone) and a default "General" ticket of 100 seats, so a new event is immediately usable. All of it is editable.
- Full Name and Email cannot be removed from the form, because search, participant lists and the confirmation email depend on them.
- A ticket category cannot be deleted once it has registrations, and its quantity cannot be reduced below the number already registered.
- The event-wide maximum and the per-category quantity both apply. The effective remaining seats for a category are the smaller of the two.
- A cancelled or unpublished event is hidden from the public. Deleting an event also deletes its registrations.
- Registration is free, so no payment flow exists.
- If SMTP is not configured, registration still succeeds and the email step is skipped.
- Image uploads are limited to 2 MB.

---

## Debugging and logs

To make problems easy to trace:

- **Browser console:** colored, scoped logs. `[API]` shows every request, response, status and timing. `[AUTH]` shows login state. `[FORM]` shows client validation failures. `[UI]` shows builder actions and render crashes.
- **Server terminal:** `[INFO]` for normal events (login, registration, email sent), `[WARN]` for expected failures (validation, access denied, sold out), `[ERROR]` with stack trace for unexpected 500s. The server also checks required environment variables at startup and prints exactly which one is missing.

Client logs are shown only in development mode.