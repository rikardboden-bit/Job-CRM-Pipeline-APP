# Kindred — Personal Relationship CRM: Design Document

Product design produced from a requirements interview on 2026-07-11. The paste-ready build prompt lives in [LOVABLE_PROMPT.md](./LOVABLE_PROMPT.md).

## 1. Product definition

Kindred is a private, single-user web app (installable PWA) that helps its owner maintain warm, regular contact with friends and family. Its heart is a blazingly fast weekly tracker — every contact is a row/card with four one-tap interaction buttons (Message, Phone call, Short meeting, Long meeting), replacing a Monday.com board. Around that core: contact profiles with manual 1–5 star ratings plus a computed health score, flexible multi-group organisation, lightweight internal scheduling, a manual weekly reset that archives (never deletes) history, and an actionable dashboard. Tone: warm, calm, motivating — never corporate, never shaming.

## 2. Confirmed requirements (from interview)

| Decision | Choice |
|---|---|
| Logging model | Counters — every tap = a timestamped interaction event; badge shows per-type count for the week; toast undo + optional note |
| Weekly reset | Manual only (Monday.com rhythm preserved); confirmation dialog; periods can be any length; nothing deleted |
| Rating model | Hybrid — stars 100% manual, blended with a cadence-adherence score into a "health" indicator (Thriving / Steady / Needs attention) |
| Groups | One flexible group system: user-created, coloured, many-to-many, multi-filterable |
| Cadence | Presets per contact: Weekly / Every 2 weeks / Monthly / Quarterly / No target |
| Priority | 3 levels: High / Normal / Low |
| Motivation | Weekly goal ring + gentle nudges + week-over-week deltas. **No streaks** (rejected as stress-prone) |
| Plan completion | Ask each time: "Log this as an interaction?" |
| Visual mood | Soft & friendly — light surfaces, pastel accents (sage, peach, sky, lavender, butter), rounded, premium |
| Home screen | This Week (the tracker), with compact stats strip |
| Auth | Supabase email + password, private per-user data via RLS |
| Analytics scope (v1) | Full action dashboard + basic trends (weekly interactions, interaction mix, unique contacts); deep insights deferred |

Stated assumptions (accepted): single user, English UI, no external integrations in v1, automatic timestamps, undo everywhere, speed wins all trade-offs, no shaming language.

Name: **Kindred** (working name; alternatives considered: Närhet, Hearth, Orbit, Keep, Tether, Warmly).

## 3. MVP scope

**MVP (v1):** contact management (CRUD + archive), flexible groups with colours, weekly counter-based interaction tracking, one-tap logging with undo, manual weekly reset with confirmation, manual stars + computed health, cadence presets, priority levels, internal scheduling with agenda + month view, actionable dashboard with 3 trend charts, full history preservation, demo data seeding, light/dark mode, responsive PWA.

**Phase 2:** deeper Insights page (rating history trends, planned-vs-completed, group analytics over time, average time since last contact), rating-change history, birthday reminders surfaced as nudges, bulk actions, contact import (CSV/vCard), configurable interaction weights, per-group goals.

**Future ideas:** Google/Apple Calendar sync, push notifications/reminders, shared accounts (partner mode), AI-suggested check-ins and message drafts, native mobile wrapper, journaling on interactions, gift/conversation idea tracking.

## 4. Data model

All tables: `id` uuid PK, `user_id` → auth.users, `created_at`, owner-only RLS.

- `contacts` — name, avatar_url, relationship_type, rating (1–5), priority, cadence, preferred_channel, notes, archived
- `groups` — name, color · `contact_groups` — join table (many-to-many)
- `weekly_periods` — started_at, ended_at (null = active; exactly one active)
- `interactions` — contact_id, weekly_period_id, type, occurred_at, note
- `scheduled_activities` — contact_id, title, type, date, time?, status (scheduled/completed/cancelled), note
- `important_dates` — contact_id, label, date, recurring
- `user_settings` — weekly_goal (default 10), theme

**History preservation:** "Start new week" only stamps `ended_at` on the active period and opens a new one. Interactions keep their timestamp + period link forever; the tracker merely scopes its counts to the active period.

**Health formula:** if cadence = none → `health = stars/5×100`. Else `ratio = daysSinceLast / cadenceDays` (7/14/30/90); `cadenceScore = 100` at ratio ≤ 1, linear to 0 at ratio ≥ 2.5; `health = 0.6·starsScore + 0.4·cadenceScore`. Bands: ≥75 Thriving (sage), 45–74 Steady (peach), <45 Needs attention (coral). Stars are never auto-modified; tooltip states frequency alone never defines a relationship.

## 5. Pages & navigation

Five sections (desktop sidebar / mobile bottom tabs): **This Week** (home) · **Dashboard** · **Contacts** (incl. profiles + group management) · **Agenda** (list + month view) · **Settings**. The originally suggested 7-view structure was simplified: Groups folded into Contacts, Insights folded into Dashboard for v1.

## 6. Key user flows

1. **Daily log (10-second visit):** open app → This Week → tap interaction button on a contact → optimistic count pop + undo toast. No dialogs on the tap path, ever.
2. **Weekly reset:** This Week → "Start new week" → confirmation summarising the closing week → archive + fresh period.
3. **Acting on a nudge:** "Suggested today" card ("It's been 3 weeks since you and Johan talked") → quick-log inline, or "Plan" → quick-add sheet.
4. **Plan lifecycle:** "+ Plan" on row/profile/agenda → date quick-picks → appears as chip in row, in agenda, on dashboard → complete → "Log as interaction?" dialog → optionally logs into active week.
5. **Dashboard drill-down:** every stat card navigates to the matching filtered list (e.g. "5 relationships need attention" → Contacts filtered by health band).
6. **Rating update:** tap stars inline anywhere → popover → saved instantly.

## 7. Dashboard metric definitions

- **People reached** — distinct contacts with ≥1 interaction in the active period (vs weekly goal, shown as a calm ring)
- **Interactions by type** — counts of each of the 4 types in the active period, each with ▲/▼ delta vs previous period
- **High-priority coverage** — % of High-priority contacts reached this period
- **Needs attention** — contacts with health < 45
- **Overdue plans** — scheduled activities past their date, still status = scheduled
- **Unplanned priorities** — High-priority contacts with no upcoming plan
- **Trends (last 12 periods)** — total interactions (bar), interaction mix (stacked bar), unique contacts reached (line)
- **Group activity** — per group: members, % reached this period

Excluded by design: streaks, leaderboard-style scores, anything red/alarming.

## 8. Design system direction

Soft & friendly, premium, modern. Light: warm off-white `#FAF9F7` bg, white cards, ink `#2A2A33`; pastels sage/peach/sky/lavender/butter; warm coral-peach primary. Dark: warm `#1C1B22` with softened pastels. Rounded-2xl cards, subtle shadows, generous spacing, Inter-class typography, 150–250 ms micro-interactions (press scale, count pop), coloured initials avatars, low-opacity group chips, warm empty states. Mobile: cards over tables, large tap targets, sticky "+ Log" FAB, bottom nav, installable PWA.

## 9. Demo data spec

18 Swedish-named contacts across 10 overlapping coloured groups (Family, Close friends, Childhood friends, University, Work friends, Couples, Stockholm, Gothenburg, Padel, Travel friends), varied ratings/cadences/priorities, 8 closed weekly periods + active one with realistic interaction spread, 2–3 deliberately neglected contacts (Johan, Oskar, Linnea), upcoming + overdue + completed + cancelled plans, birthdays and notes — so every page, filter, chart, and state is testable immediately. Seeded automatically on first login; clearable in Settings.
