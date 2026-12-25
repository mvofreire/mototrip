-- 031: Events (rallies, touring events, competitions…)
--
-- events        = one row per event edition, shown at /[locale]/events/[slug]
-- event_routes  = MotoTrip routes suggested for the ride there or around
--
-- status:      draft | published | archived (only published is public)
-- date_status: tba       = event known, no day yet (starts_on is null)
--              announced = date published by a third party, not checked with
--                          the organizer
--              confirmed = checked with the organizer (set verified_at too)
--
-- title/description are in Portuguese; other languages go in translations
-- ({"en": {"title": …, "description": …}}), as in routes.
-- country/region hold the same values as routes.country/routes.region.
-- image_url is only for posters the organizer allowed us to use.
--
-- Access: anyone reads published events; staff (is_staff()) manage them.

CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE
    CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(slug) <= 100),
  title TEXT NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 160),
  description TEXT,
  translations JSONB NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(translations) = 'object'),
  type TEXT NOT NULL
    CHECK (type IN ('rally', 'touring', 'offroad', 'competition', 'show', 'anniversary', 'meetup')),
  starts_on DATE,
  ends_on DATE,
  date_status TEXT NOT NULL DEFAULT 'announced'
    CHECK (date_status IN ('tba', 'announced', 'confirmed')),
  location TEXT NOT NULL,
  province TEXT,
  country CHAR(2) NOT NULL REFERENCES public.countries(code) ON UPDATE CASCADE,
  region TEXT,
  latitude NUMERIC CHECK (latitude BETWEEN -90 AND 90),
  longitude NUMERIC CHECK (longitude BETWEEN -180 AND 180),
  organizer TEXT,
  official_url TEXT CHECK (official_url ~ '^https?://'),
  source_name TEXT,
  source_url TEXT CHECK (source_url ~ '^https?://'),
  image_url TEXT CHECK (image_url ~ '^https://'),
  image_credit TEXT CHECK (length(image_credit) <= 200),
  verified_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- A day is missing exactly when the date is still to be announced
  CHECK ((date_status = 'tba') = (starts_on IS NULL)),
  CHECK ((starts_on IS NULL) = (ends_on IS NULL)),
  CHECK (ends_on >= starts_on)
);
CREATE INDEX IF NOT EXISTS idx_events_status_dates ON public.events (status, starts_on);

CREATE TABLE IF NOT EXISTS public.event_routes (
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  route_id UUID NOT NULL REFERENCES public.routes(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (event_id, route_id)
);
CREATE INDEX IF NOT EXISTS idx_event_routes_route ON public.event_routes (route_id);

-- ------------------------------------------------------------- triggers
-- Functions from migrations 025 (set_created_by) and earlier (updated_at)
DROP TRIGGER IF EXISTS trigger_events_created_by ON public.events;
CREATE TRIGGER trigger_events_created_by
  BEFORE INSERT ON public.events FOR EACH ROW EXECUTE FUNCTION public.set_created_by();
DROP TRIGGER IF EXISTS trigger_events_updated_at ON public.events;
CREATE TRIGGER trigger_events_updated_at
  BEFORE UPDATE ON public.events FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ------------------------------------------------------------------ RLS
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_routes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Published events are public, staff see all" ON public.events;
CREATE POLICY "Published events are public, staff see all"
  ON public.events FOR SELECT
  USING (status = 'published' OR public.is_staff());
DROP POLICY IF EXISTS "Staff manage events" ON public.events;
CREATE POLICY "Staff manage events"
  ON public.events FOR ALL TO authenticated
  USING (public.is_staff()) WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "Routes of visible events are readable" ON public.event_routes;
CREATE POLICY "Routes of visible events are readable"
  ON public.event_routes FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.events e
    WHERE e.id = event_id AND (e.status = 'published' OR public.is_staff())
  ));
DROP POLICY IF EXISTS "Staff manage event routes" ON public.event_routes;
CREATE POLICY "Staff manage event routes"
  ON public.event_routes FOR ALL TO authenticated
  USING (public.is_staff()) WITH CHECK (public.is_staff());

GRANT SELECT ON public.events, public.event_routes TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.events, public.event_routes TO authenticated;
