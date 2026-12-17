/*
# Seed ShowGo events

1. Data
- Inserts 6 demo live music events into `events`, referencing rows by `name` (stable value, never a generated id) so re-runs are idempotent: a row is only inserted if no event with the same name exists.

2. Security
- No policy changes. Rows are readable through the existing public SELECT policy.
*/

INSERT INTO events (name, description, location, venue, event_date, event_time, category, price, image_url, sort_order)
SELECT
  v.name, v.description, v.location, v.venue, v.event_date, v.event_time, v.category, v.price, v.image_url, v.sort_order
FROM (VALUES
  (
    'Neon Pulse: Afterhours Warehouse',
    'An immersive audio-visual techno experience featuring spatial sound rigs and reactive laser architecture until sunrise.',
    'Brooklyn, NY',
    'The Mirage Vault',
    'FRI, DEC 18',
    '10:00 PM - 04:00 AM',
    'Electronic',
    '$38',
    'https://images.pexels.com/photos/32399568/pexels-photo-32399568.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    1
  ),
  (
    'Midnight Echoes: Indie Rooftop Live',
    'Intimate sunset-to-starlight performances from three rising dream-pop and indie-rock bands overlooking the skyline.',
    'Los Angeles, CA',
    'Skyline Deck, DTLA',
    'SAT, DEC 19',
    '07:30 PM - 11:30 PM',
    'Indie',
    '$29',
    'https://images.pexels.com/photos/9010085/pexels-photo-9010085.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    2
  ),
  (
    'Subwoofer Syndicate Tour',
    'High-energy underground hip-hop showcase bringing together lyrical heavyweights, live beatmakers, and surprise guests.',
    'Atlanta, GA',
    'Tabernacle Hall',
    'SUN, DEC 20',
    '08:00 PM - 12:00 AM',
    'Hip-Hop',
    '$45',
    'https://images.pexels.com/photos/19437718/pexels-photo-19437718.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    3
  ),
  (
    'Velvet Frequencies: Vinyl & Live DJ',
    'All-vinyl deep house, nu-disco, and futuristic funk spun back-to-back in a dimly lit audiophile lounge.',
    'Chicago, IL',
    'Smartbar Basement',
    'FRI, DEC 25',
    '09:30 PM - 02:30 AM',
    'Live DJ',
    '$24',
    'https://images.pexels.com/photos/9005458/pexels-photo-9005458.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    4
  ),
  (
    'Chromatic Rift: Alt-Rock Live',
    'Fuzz-drenched guitars, thunderous drums, and electrifying stage visuals as Chromatic Rift headlines their winter tour.',
    'Austin, TX',
    'Mohawk Outdoor',
    'SAT, DEC 26',
    '08:00 PM - 11:45 PM',
    'Rock',
    '$32',
    'https://images.pexels.com/photos/16118368/pexels-photo-16118368.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    5
  ),
  (
    'Blue Note Noir: Neo-Jazz Sessions',
    'Modern brass improvisation fused with ambient electronics inside a historic acoustic speakeasy.',
    'New Orleans, LA',
    'The Velvet Room',
    'SUN, DEC 27',
    '07:00 PM - 10:30 PM',
    'Jazz',
    '$35',
    'https://images.pexels.com/photos/9002889/pexels-photo-9002889.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    6
  )
) AS v(name, description, location, venue, event_date, event_time, category, price, image_url, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM events e WHERE e.name = v.name);