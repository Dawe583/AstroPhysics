-- AstroPhysics content schema (papers / GW / systems / learn / TESS products).
-- Source of truth stays in git (webapp/src/data/*.json + src/lib/learn/*.ts);
-- this schema is a generated projection seeded by scripts/seed_content.py.
-- Units are assumed from upstream catalog conventions (Earth/Msun/Mpc) --
-- verify against source headers before first production seed.

create domain prov_kind as text
  check (value in ('quoted', 'numeric', 'derived'));

create table public.papers (
  paper_key         text primary key,               -- coalesce(arxiv, doi, 'noarxiv:'||md5(title)), generator-derived
  arxiv             text unique,
  doi               text unique,
  title             text not null,
  authors           text[] not null,
  year              int  not null check (year between 1900 and 2100),
  primary_category  text,
  topics            text[] not null default '{}',
  annotation        text,                           -- authored CS summary (exception to prov, see comment)
  contested         boolean not null default false,
  url               text not null,
  prov              prov_kind not null default 'quoted',
  source_ref        text,
  retrieved_at      timestamptz
);
create index papers_topics_gin on public.papers using gin (topics);
create index papers_year_idx   on public.papers (year);
create index papers_cat_idx    on public.papers (primary_category);

create table public.gw_events (
  event_id  text primary key,
  event_date date not null,
  catalog   text not null,
  src_ref   text,
  class_src text,
  mass_frame text,
  ci_level  int,
  m1 double precision, m1_lo double precision, m1_hi double precision,
  m2 double precision, m2_lo double precision, m2_hi double precision,
  mc double precision, mc_lo double precision, mc_hi double precision,
  dl_mpc double precision, dl_lo double precision, dl_hi double precision,
  z double precision, snr double precision, mf_hz double precision,
  far_per_year double precision, p_astro double precision,
  note text,
  prov prov_kind not null default 'quoted', source_ref text, retrieved_at timestamptz
);
create index gw_events_date_idx    on public.gw_events (event_date desc);
create index gw_events_catalog_idx on public.gw_events (catalog);

create table public.systems (
  id text primary key,
  host text not null,
  period_d double precision, period_err_lo double precision, period_err_hi double precision,
  t0_bjd double precision, t0_err_lo double precision, t0_err_hi double precision,
  radius_re double precision, mass_me double precision,
  msini boolean not null default false,
  depth_pct double precision, duration_h double precision,
  dist_pc double precision, teff_k double precision,
  radius_status text not null check (radius_status in ('measured', 'inferred')),
  source_ref text not null,
  prov prov_kind not null default 'quoted', retrieved_at timestamptz
);
create index systems_host_idx on public.systems (host);

create table public.recent_results (
  id text primary key, title text not null,
  numbers text not null,
  uncertainty text, status_raw text not null,
  source_ref text, url text not null,
  prov prov_kind not null default 'quoted', retrieved_at timestamptz
);

create table public.glossary_terms (
  id text primary key,
  term_en text not null, term_cs text not null,
  definition_en text not null, definition_cs text not null,
  prov prov_kind not null default 'derived',
  source_ref text not null default 'webapp/src/lib/learn/glossary.ts',
  retrieved_at timestamptz
);

create table public.timeline_events (
  id text primary key, year int not null,
  decade int generated always as ((year / 10) * 10) stored,
  track text not null check (track in ('quantum', 'relativity', 'cosmology', 'astro', 'strings', 'bh', 'gw', 'warp')),
  title text not null, body text not null,
  equation text, link text,
  prov prov_kind not null default 'derived',
  source_ref text not null default 'webapp/src/lib/learn/timeline.ts',
  retrieved_at timestamptz
);
create index timeline_track_year_idx on public.timeline_events (track, year);
create index timeline_year_idx       on public.timeline_events (year);

create table public.quiz_cards (
  id text primary key,
  front text not null, back text not null, equation text,
  topic text not null,
  kind text not null check (kind in ('definition', 'formula', 'number', 'concept')),
  lang text,
  glossary_term_id text references public.glossary_terms (id),
  prov prov_kind not null default 'derived', source_ref text, retrieved_at timestamptz
);
create index quiz_cards_topic_idx on public.quiz_cards (topic, kind);

create table public.tess_products (
  mast_product text primary key,
  sha256 text not null unique,
  target text not null,
  tic text, sector int, mission text, author text,
  flux_origin text, cadence_s double precision, time_format text,
  fits_file text, fits_bytes bigint,
  header      jsonb not null default '{}',
  stats       jsonb not null,
  series_meta jsonb not null,
  points      jsonb not null check (jsonb_typeof(points) = 'array'),
  product_prov prov_kind not null default 'quoted',
  stats_prov   prov_kind not null default 'numeric',
  series_prov  prov_kind not null default 'derived',
  source_ref text, retrieved_at timestamptz,
  check ((series_meta ->> 'n_bins')::int = jsonb_array_length(points))
);
create index tess_products_target_idx on public.tess_products (target);

-- Public read via anon key; writes only via migrations / service_role.
alter table public.papers enable row level security;
alter table public.gw_events enable row level security;
alter table public.systems enable row level security;
alter table public.recent_results enable row level security;
alter table public.glossary_terms enable row level security;
alter table public.timeline_events enable row level security;
alter table public.quiz_cards enable row level security;
alter table public.tess_products enable row level security;

create policy public_read on public.papers for select to anon, authenticated using (true);
create policy public_read on public.gw_events for select to anon, authenticated using (true);
create policy public_read on public.systems for select to anon, authenticated using (true);
create policy public_read on public.recent_results for select to anon, authenticated using (true);
create policy public_read on public.glossary_terms for select to anon, authenticated using (true);
create policy public_read on public.timeline_events for select to anon, authenticated using (true);
create policy public_read on public.quiz_cards for select to anon, authenticated using (true);
create policy public_read on public.tess_products for select to anon, authenticated using (true);

grant select on public.papers to anon, authenticated;
grant select on public.gw_events to anon, authenticated;
grant select on public.systems to anon, authenticated;
grant select on public.recent_results to anon, authenticated;
grant select on public.glossary_terms to anon, authenticated;
grant select on public.timeline_events to anon, authenticated;
grant select on public.quiz_cards to anon, authenticated;
grant select on public.tess_products to anon, authenticated;
