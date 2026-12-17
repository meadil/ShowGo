/*
# Create events table for ShowGo

1. New Tables
- `events` — live music event listings for the ShowGo discovery homepage
  - `id` (uuid, primary key, defaults to a generated uuid)
  - `name` (text, not null) — event name
  - `description` (text, not null) — short marketing description
  - `location` (text, not null) — city, state
  - `venue` (text, not null) — venue name
  - `event_date` (text, not null) — display date, e.g. "FRI, DEC 18"
  - `event_time` (text, not null) — display time range, e.g. "10:00 PM - 04:00 AM"
  - `category` (text, not null) — genre/category used for filtering
  - `price` (text, not null) — display starting price, e.g. "$38"
  - `image_url` (text, not null) — event card image
  - `sort_order` (integer, not null, default 0) — display ordering
  - `created_at` (timestamptz, default now())

2. Security
- Enable RLS on `events`.
- This is a single-tenant, no-auth app: the listings are intentionally public read-only content.
- Grant SELECT to `anon` and `authenticated`; no write grants (read-only catalog).
- Policies: SELECT allowed for anon + authenticated (USING true, documented as intentionally public).

3. Notes
- Seeding happens in a separate migration that references rows by name, never by generated id.
*/

CREATE TABLE IF NOT EXISTS events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  location text NOT NULL,
  venue text NOT NULL,
  event_date text NOT NULL,
  event_time text NOT NULL,
  category text NOT NULL,
  price text NOT NULL,
  image_url text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE events ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON events TO anon, authenticated;

DROP POLICY IF EXISTS "Public read access to events" ON events;
CREATE POLICY "Public read access to events"
ON events FOR SELECT
TO anon, authenticated
USING (true);