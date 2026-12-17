# Project memory

## Product intent & audience

- **ShowGo** — live music event discovery web app (homepage first).
- Target audience: live music enthusiasts, primarily Gen Z and Millennials.
- Events sourced from Supabase (`events` table, six seed records, read-only via RLS) so listings can be updated without code changes.
- Ticketing is explicitly out of scope: all ticketing UI removed (price badges, ticket CTAs, ticketing stats/footer links).

## Brand personality & voice

- Futuristic, clean, energetic, techy, minimalistic — not cookie-cutter.
- Voice should inspire browsing/scrolling through event listings.

## Visual design & UX direction

- Dark mode with neon purple accents; glassmorphic surfaces, ambient glows, subtle grid backdrop.
- Inspirations: Superlist, Raycast, Spline (engaging animations, dark aesthetic).
- Top navigation (simplified per user): floating bar with glowing ShowGo logo left; only "Discover" link (scrolls to event listings) plus Sign In and Get App buttons on the right. Venues, Artists, Genres links and the search bar (incl. Cmd+K shortcut, desktop and mobile) were removed at user request.
- Search modal removed entirely since nothing triggers it anymore; category filter pills above the event list remain the discovery mechanism.
- Hero: "Discover Music Events" heading, "Join the movement" CTA, canvas-drawn animating sound waves in neon purple, stats bar (now has an open slot after ticketing stat removal).
- Event cards: horizontal layout with **image on the left**; show Event Name, Description, Location, Venue, Date, Time, Category. Scroll-reveal animation; hover lift with neon glow.
- Card CTA is **"View Details"** (replaces "Get Tickets"); clicking it opens an event details modal showing image, name, description, category, venue, location, date, time. Modal closes via X, backdrop click, or Escape.
- Footer with platform/support links and social icons (ticketing-related link removed).
- Fully responsive, phone to desktop; accessibility-friendly interactive states assumed.

## Decisions, constraints & rationale

- Vite + React (JSX, Tailwind, hooks, lucide-react icons; `@/` path alias — see `.bolt/prompt`).
- Events data lives in Supabase, not hardcoded; RLS locks the table to read-only.
- Canvas used for hero sound-wave animation (custom, no extra animation packages).
- Navigation intentionally minimal (logo + Discover + auth/CTA buttons); filter pills replace global search for finding events.
- No ticketing features by user decision; event interaction is view-only via details modal.

## Open questions & assumptions

- Seed events are placeholder data; real event sourcing/ingestion is undefined.
- "Sign In" button exists but auth is not yet implemented; Supabase uses anonymous read-only access — if auth or secure storage is added later, keep credentials in secure storage and never in code.
- Toast notification no longer triggered by anything; may be removed or repurposed.
- Hero stats row has an open slot after the ticketing stat was removed; replacement content undecided.
- Search modal was removed; user may want search re-introduced elsewhere later (e.g. dedicated page) — currently filter pills are the only discovery affordance.
- Details modal could grow actions (share, reminders); event detail pages and user accounts likely future scope.
- Exact brand palette/tokens beyond "neon purple on dark" not yet formalized.