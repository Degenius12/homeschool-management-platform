# HANDOFF: HomeschoolHub UI Redesign + Kid View

Repo: https://github.com/Degenius12/homeschool-management-platform
Live: https://homeschool-management-platform.vercel.app
Owner: Tony (GitHub Degenius12). Written 2026-12-10.

Put this file in the repo root as `HANDOFF.md` and tell Claude Code: "Read HANDOFF.md and build Phase 1."

## Goal
The app works but feels flat. Make it inviting for parents (calm, clear, trustworthy on Tennessee compliance) and fun for kids (playful, rewarding). Do it with one design system and two themes: a parent theme and a kid theme. Do not rewrite the app.

## Current stack (verified from the repo)
- Next.js 14 **Pages Router** (`pages/`), TypeScript, Tailwind (shadcn-style CSS variables in `tailwind.config.js`), Radix UI, lucide-react, @dnd-kit, date-fns, react-hot-toast
- NextAuth + Prisma. Models: User, Account, Session, Student, Lesson, Attendance, Progress, Portfolio, Schedule, AICache, AIUsage, AIConfiguration, CurriculumResource
- Pages: dashboard, students (index, [id]), planner, curriculum, reports, attendance, progress, settings, auth/login, auth/register
- UI parts already in `components/ui` (card, button, badge, progress, tabs, dialog, avatar, empty-state, skeleton…), plus `components/layout` (sidebar, header), `components/dashboard`, `components/planner`
- Scripts: `dev`, `build`, `db:push`, `db:seed`, `test` (jest), `test:e2e` (playwright)

## What's wrong now (seen while logged in, 2026-12-10)
- A new account shows empty states everywhere: "0 students enrolled", an empty planner, "No students yet"
- There's no kid-facing view at all
- The planner has 4 large stat cards showing 0s and opens in Month view
- Reports shows 1 working card (Compliance) and 5 "Coming Soon" cards (Progress, Transcript, Portfolio, Analytics, Custom), which makes the app look unfinished
- The 3 icon buttons in the top bar have no labels
- The visual style is generic blue

## Design direction
- References: Khan Academy Kids (kid and parent split), Duolingo (streaks, XP, confetti), ClassDojo/Prodigy (avatars, parent-awarded points), shadcn dashboard + Tremor (parent dashboard)
- Fonts: Nunito (headings and kid view), Inter (parent body text)
- Corners: rounded-2xl cards. Kid buttons have a chunky look: a solid bottom shadow, e.g. `shadow-[0_6px_0_#cbd5e1]`
- Subject colors, kept consistent everywhere: Math `#3b82f6`, Reading `#ec4899`, Science `#22c55e`, Art `#f59e0b`, History `#8b5cf6`, Other `#64748b`. Put them in one `lib/subjects.ts` map.
- Kid background: a soft gradient from sky-100 to yellow-100
- **Visual reference for the kid view:** `kid-view-mockup.html`, which comes with this handoff. Copy it into `docs/` and match it.

## Phase 1: Parent side (highest impact first)
1. **First-run wizard** (`pages/onboarding.tsx`). Redirect there when the user has 0 students. Steps:
   1. Add a child (name, grade, avatar emoji)
   2. Pick subjects
   3. Set school year start/end and the TN 180-day target
   4. Create the first lesson
   Use a progress stepper and let the user skip any step.
2. **Dashboard becomes "Today."**
   - One card per child, listing today's lessons with checkboxes. Checking one marks the Lesson complete and logs Attendance for the day.
   - A TN compliance meter: days logged / 180, with an on-track or behind indicator based on the school-year dates
   - A small "This week" strip
   - Replaces the current "0 students enrolled" block
3. **Reports cleanup.**
   - Compliance becomes the main card, with a large CTA.
   - Merge Progress and Analytics into a single "Progress" card. Only build it if the data is there; otherwise hide it.
   - Hide Transcript, Portfolio and Custom, or collapse them into one small "More reports coming" line.
   - Rule: never show more "Coming Soon" cards than working ones.
4. **Visual refresh.**
   - Update the CSS variables and Tailwind theme (fonts, radius, palette)
   - Subject colors on lessons, everywhere
   - Friendly, illustrated empty states via `components/ui/empty-state.tsx` (emoji or unDraw images are fine)
   - Add labels/tooltips to the 3 header icon buttons
5. **Planner.**
   - Open in Week view by default
   - Color lessons by subject
   - Drag-and-drop to reschedule (@dnd-kit is already installed)
   - A "Copy last week" button
   - Collapse the 4 stat cards into one summary line
6. **Students.** Use cards showing avatar, grade, this week's progress % and streak.

## Phase 2: Kid view
- **Route:** `pages/kid/[studentId].tsx`. Get there with a profile switcher in the header ("Switch to Emma"). Return to the parent view with an optional 4-digit parent PIN, stored hashed with bcryptjs (already a dependency).
- **"My Day" screen.** Follow the mockup:
  - Avatar, greeting, 🔥 streak and ⭐ points chips
  - Level bar ("Level 4 · Curious Explorer")
  - Big subject-colored task cards with a "Done!" button. Done gives +10 points, confetti (use `canvas-confetti`) and a greyed-out "Great job! 🎉" state.
  - A badges row showing earned and locked badges
  - A rewards shelf with parent-set rewards that the kid can request
- Kids must not be able to edit lessons or see reports.
- **New Prisma models (proposed, adjust as needed):**
  - `StudentReward { id, studentId, points Int, streak Int, lastActiveDate DateTime?, level Int, avatar String? }`
  - `RewardItem { id, userId, title, cost Int, emoji }`
  - `RewardRequest { id, studentId, rewardItemId, status (pending/approved/denied), createdAt }`
  - `Badge { id, studentId, key, earnedAt }`
  - Points rules: +10 per completed lesson. The streak goes up on days with at least 1 completed lesson. Level = floor(points / 100) + 1.
- **Parent side:** a Settings → Rewards tab to create rewards and approve or deny requests.

## Constraints
- Keep the Pages Router. Don't migrate to the App Router.
- Don't break existing API routes or the compliance report.
- Use `prisma db push`-compatible schema changes and update `scripts/seed.ts` with a demo family (2 kids, 1 week of lessons) so the screens can be reviewed.
- Make it mobile-friendly. The kid view should work well on a tablet.
- Run `npm run build` and the existing tests before each commit.

## Delivery
- Work on branch `ui-redesign`, with one commit per numbered item.
- Open a PR to main. In the PR description, include screenshots of Today, Onboarding, Planner, Reports and the Kid view.
- Before starting Phase 2, stop and let Tony review the Phase 1 preview deploy (Vercel builds a preview for each branch).
