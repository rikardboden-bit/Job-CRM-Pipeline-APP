# Lovable Build Prompt — Kindred

> Paste everything below this line directly into Lovable as the initial project prompt.

---

Build a fully functional web application (not a static mock-up) called **Kindred** — a warm, personal relationship CRM for one person to maintain regular contact with friends and family. It must feel like a beautifully designed personal companion, never like a corporate sales CRM, a spreadsheet, or a gamified toy. The app celebrates connection and gently suggests — it never shames.

## Tech stack

- React + TypeScript + Tailwind CSS + shadcn/ui
- Supabase for authentication (email + password) and Postgres database with Row Level Security
- Recharts for dashboard visualisations
- Responsive PWA: include a web app manifest, theme-color, and icons so the app is installable on a phone home screen
- Light mode and dark mode with a system-default option

## Authentication and privacy

- Supabase email + password sign-up and sign-in. This is a private single-user app: every table carries `user_id` and RLS policies so users can only read/write their own rows.
- After a user's very first login, if they have zero contacts, automatically seed the full demo dataset (defined at the end of this prompt) tied to their `user_id`, and show a dismissible banner: "You're viewing sample data — clear it anytime in Settings."

## Navigation

Five sections. Desktop: a slim left sidebar. Mobile: a bottom tab bar. Order: **This Week** (default route after login), **Dashboard**, **Contacts**, **Agenda**, **Settings**.

## Core domain rules

### Weekly tracking periods — manual reset only

- Table `weekly_periods` with `started_at` and `ended_at` (null = the active period). Exactly one active period exists at any time; create the first one automatically.
- The week does NOT roll over automatically. A prominent **"Start new week"** button sits in the This Week header.
- Pressing it opens a confirmation dialog summarising the closing week: "Archive this week? You reached 12 people with 23 interactions. All history is kept forever." Confirming sets `ended_at = now()` on the active period and inserts a fresh active period.
- Nothing is ever deleted by a reset. The tracker simply shows interaction counts scoped to the active period; all past interactions keep their timestamps and period link for dashboards and trends.
- Show the current week as a date range with day count, e.g. "Week of 6–12 Jul · day 4".

### Interactions — one-tap counters

Four interaction types, each with a distinct icon and pastel accent colour:
1. **Message** (chat-bubble icon)
2. **Phone call** (phone icon)
3. **Short meeting** (coffee-cup icon)
4. **Long meeting** (calendar/people icon)

- On the This Week view, every contact shows the four buttons. Each button displays a small count badge when its count in the active period is greater than zero (e.g. "Message ×2").
- Tapping a button inserts one row into `interactions` (`contact_id`, `type`, `occurred_at = now()`, `weekly_period_id` = active period). Use optimistic UI so the tap feels instant, with a satisfying micro-animation (brief button pulse + count pop). The tap path must NEVER open a dialog — speed is the top product priority.
- After each tap show a toast: "Logged call with Amanda" with **Undo** and **Add note** actions. Undo deletes that interaction row; Add note opens a small inline field that saves onto the interaction.
- Removing without the toast: long-press on mobile (or a small "−" shown on hover on desktop) removes the most recent interaction of that type for that contact this week. Individual history entries can also be deleted from the contact profile.

### Contacts

Fields: `name` (required), `avatar_url` (optional — otherwise show a coloured-initials avatar, colour derived deterministically from the name using the pastel palette), `relationship_type` (Family / Friend / Partner / Colleague / Other), `rating` (1–5 stars, manual), `priority` (High / Normal / Low), `cadence` (weekly / biweekly / monthly / quarterly / none), `preferred_channel` (message / call / meet, optional), `notes` (free text), `archived` (boolean).

- Stars are edited inline with one tap from the contact list, the This Week row, and the profile (a small star popover).
- Groups: a single flexible system. Table `groups` (name, colour from a pastel palette picker); `contact_groups` join table; a contact can belong to many groups.
- `important_dates` table per contact: label, date, recurring boolean (e.g. birthdays).

Derived values per contact (computed client-side or via views): last interaction timestamp, days since last interaction, next upcoming scheduled activity, health score.

### Health score — hybrid, with an important nuance

The 1–5 star rating is entirely manual and is never changed by the app. Separately, compute a blended **health score**:

- If `cadence = none`: `health = stars / 5 × 100` (contacts with no target are never penalised for silence).
- Otherwise `cadenceDays` = 7 / 14 / 30 / 90. `ratio = daysSinceLastInteraction / cadenceDays`. `cadenceScore = 100` when ratio ≤ 1, decreasing linearly to 0 at ratio ≥ 2.5. A contact with no interactions ever has `cadenceScore = 0`.
- `health = 0.6 × (stars / 5 × 100) + 0.4 × cadenceScore`.

Display bands: **≥ 75 "Thriving"** (sage green dot), **45–74 "Steady"** (warm peach dot), **< 45 "Needs attention"** (soft coral dot — warm, never alarm-red). Show as a small dot + label. Its tooltip must say: "Based on your own rating and how recently you've been in touch. Frequency alone never defines a relationship."

### Scheduling

Table `scheduled_activities`: `contact_id`, `title`, `type` (message / call / short_meeting / long_meeting / other), `date`, optional `time`, `status` (scheduled / completed / cancelled), `note`.

- Quick-add from: a contact's row ("+ Plan" chip), the contact profile, the Agenda page, and nudge cards. The form: contact (preselected when contextual), type, date with quick picks (Today / Tomorrow / This weekend / Next week), optional time and title.
- Completing a plan: tapping its check opens a small dialog — "Log this as an interaction with Erik?" with the matching interaction type preselected. **Yes** inserts an interaction into the active week and marks the plan completed; **No** just marks it completed. Plans can also be rescheduled (change date) or cancelled.
- Plans stay internal to the app — no Google/Apple Calendar integration in this version.

## Pages

### 1. This Week (home)

- Header: week date-range label, "Start new week" button, and a compact stats strip: a calm **goal ring** ("8 of 10 people this week" — goal comes from Settings), total interactions, "4 still to reach".
- **"Suggested today"**: up to 3 gentle nudge cards for the contacts most overdue versus their cadence, with warm copy ("It's been 3 weeks since you and Johan talked — you usually catch up every 2 weeks") plus inline quick-log buttons and a "Plan" button. Never styled as errors or warnings.
- Contact list: on desktop, compact rows; on mobile, cards. Each shows: avatar, name, group chips (small, coloured), tappable stars, health dot, the four interaction buttons with count badges, a next-plan chip ("Lunch · Sat" — tap to open it; if none, a subtle "+ Plan"), and muted "last contact 12 days ago" text.
- Default sort: needs-attention first (health ascending, High priority breaking ties), with A–Z and recently-contacted sort options.
- Filters: search box, multi-select group chips, priority filter, a "Not contacted this week" toggle, and a "No group" filter.
- Contacts already reached this week get a subtle done treatment (soft sage tint + small check) while remaining fully tappable.
- Mobile: sticky floating "+ Log" button opens a bottom sheet — search a contact, tap a type, done.

### 2. Dashboard

Every stat is clickable and navigates to the relevant filtered list — the dashboard drives action, not just display.

- **This week row**: people reached (with goal ring), four mini-stats for messages / calls / short meetings / long meetings, and "% of High-priority contacts reached". Each stat shows a subtle ▲/▼ delta versus the previous period. No streak counters anywhere.
- **Needs a little love row**: count of "Needs attention" contacts (→ filtered Contacts list), overdue plans (→ Agenda "Still open" section), High-priority contacts with no upcoming plan (→ filtered Contacts list).
- **Trends row** (Recharts, last 12 periods): weekly interactions (rounded bar chart), interaction mix over time (stacked bars by type), unique contacts reached per week (line). Pastel colours, minimal gridlines, friendly tooltips.
- **Groups row**: for each group — member count, % reached this week, and a small progress bar; clicking filters Contacts by that group.
- Handle low-history states warmly ("Trends will appear as your weeks build up").

### 3. Contacts

- Card grid (mobile: single column) with avatar, name, group chips, stars, health dot, last contact, next plan. Search, group filter, sort, and a "+ New contact" button.
- Group management (create, rename, recolour, delete with a reassignment warning) lives in a "Manage groups" dialog on this page.
- **Contact profile** (`/contacts/:id`): header with avatar, name, editable group chips, editable stars, health dot with its explanatory tooltip, priority, cadence selector, preferred channel; a quick-log button row; upcoming plans list; an "About" section (notes, important dates); an interaction history timeline grouped by week where entries can get notes or be deleted; and a small sparkline of interactions per week over the last 12 weeks. Keep essentials at the top; cadence/priority/dates sit in a calm secondary section. Contacts can be edited and archived.

### 4. Agenda

- Upcoming plans grouped by day (Today, Tomorrow, This week, Later) with a "Still open" section pinned on top for past-dated plans that were never completed or cancelled.
- A toggle to a simple month calendar view with dots on days that have plans; tapping a day lists its plans.
- Each plan row: contact avatar + name, type icon, title, time, and complete / reschedule / cancel actions (complete triggers the "Log as interaction?" dialog).

### 5. Settings

Weekly goal (number of contacts to reach per week, default 10), theme (light / dark / system), manage groups, export all data as a JSON download, "Clear sample data", sign out.

## Design system — soft & friendly, premium, modern

- Light mode: warm off-white app background (around `#FAF9F7`), white cards, soft ink text (around `#2A2A33`). Pastel accent palette: sage green, peach, sky blue, lavender, butter yellow. Primary action colour: a warm coral-peach. Dark mode: warm near-black (around `#1C1B22`) with the same pastels softened.
- Rounded-2xl cards, subtle layered shadows, generous whitespace, strong friendly typography (Inter or similar; large warm headings).
- Group chips: small rounded pills with the group colour at low opacity as background and a stronger tone for text.
- Tasteful micro-interactions only: button press scale, count-badge pop, 150–250 ms transitions. No confetti, no badges, no streaks.
- Thoughtful empty states everywhere: a warm emoji or simple illustration, one encouraging line, and a clear call to action.
- Fully responsive. Mobile gets the bottom tab bar, card layouts instead of wide tables, large tap targets, and one-hand-reachable primary actions.

## Data model (Supabase — every table has `id` uuid PK, `user_id` referencing auth.users, `created_at`; RLS restricts all operations to the owner's rows)

- `contacts` (name, avatar_url, relationship_type, rating int default 3, priority text default 'normal', cadence text default 'none', preferred_channel, notes, archived bool default false)
- `groups` (name, color)
- `contact_groups` (contact_id, group_id)
- `weekly_periods` (started_at, ended_at nullable)
- `interactions` (contact_id, weekly_period_id, type, occurred_at, note)
- `scheduled_activities` (contact_id, title, type, date, time nullable, status text default 'scheduled', note)
- `important_dates` (contact_id, label, date, recurring bool)
- `user_settings` (weekly_goal int default 10, theme text default 'system')

Historical data is preserved because "Start new week" only closes the active period — every interaction keeps its timestamp and period link forever, which powers all trends.

## Demo data (seed automatically on first login, owned by the new user)

Create 18 fictional contacts with Swedish names and varied, realistic settings, for example: Ingrid (Mamma — Family, weekly cadence, High priority, 5 stars), Lars (Pappa — Family, weekly, High, 5), Emma (sister — Family + Stockholm, weekly, High, 4), Amanda (Close friends + Stockholm + Padel, biweekly, High, 4), Erik (Close friends + University, biweekly, High, 5), Johan (Childhood friends + Gothenburg, monthly, Normal, 3 — clearly overdue), Sofia & Marcus (Couples + Stockholm, monthly, Normal, 4), Nils (University + Travel friends, quarterly, Low, 3), Karin (Work friends, monthly, Normal, 3), Oskar (Childhood friends + Gothenburg, monthly, Normal, 2 — neglected), Elin (Close friends + Padel, biweekly, High, 4), Gustav (Work friends, none, Low, 3), Maja (University + Stockholm, monthly, Normal, 3), Fredrik (Travel friends, quarterly, Low, 4), Hanna & Viktor (Couples + Gothenburg, quarterly, Normal, 3), Astrid (farmor — Family, biweekly, High, 5), Tobias (Padel + Work friends, biweekly, Normal, 3), Linnea (Close friends + Stockholm, weekly, High, 2 — needs attention).

- Groups with colours: Family, Close friends, Childhood friends, University, Work friends, Couples, Stockholm, Gothenburg, Padel, Travel friends. Leave one or two contacts in no group.
- Create 8 closed weekly periods plus the current active one. Spread realistic interactions across them: weekly-cadence contacts appear most weeks, quarterly ones rarely, and 2–3 contacts (Johan, Oskar, Linnea) have long gaps so "Needs attention", nudges, and gap metrics all show real data. Include a few interactions in the active week already.
- Scheduled activities: several upcoming (one today, one this weekend, a couple next week — e.g. "Lunch with Erik", "Call Amanda", "Dinner with Sofia & Marcus"), 1–2 overdue past-dated plans still open, plus some completed and one cancelled in past weeks.
- A few important dates (birthdays) and short personal notes on several contacts.
- The result must make every page, filter, chart, nudge, and empty/edge state testable immediately.

## Everything below must actually work end-to-end (no static mock-ups)

- Sign up, sign in, sign out; demo data seeds on first login
- Add, edit, archive contacts; upload or skip photos (initials fallback)
- Create groups, assign multiple groups per contact, filter by one or more groups, "No group" filter
- Search contacts everywhere lists appear
- One-tap interaction logging with counters, undo, optional notes, long-press/hover removal
- Inline 1–5 star editing from list rows and profile
- Health score computed live per the formula above
- Create, reschedule, cancel, and complete scheduled activities, with the "Log as interaction?" dialog on completion
- "Start new week" with confirmation, archiving the period and starting a fresh one, with all history preserved
- Dashboard metrics computed from real data, with every card clicking through to the matching filtered view
- Weekly goal editable in Settings and reflected in the goal ring
- Light/dark mode toggle; JSON export; clear sample data
- Installable PWA behaviour and a polished mobile experience with bottom navigation

Build the This Week page to the highest polish first — it is the daily-use heart of the product — then Dashboard, Contacts, Agenda, and Settings.
