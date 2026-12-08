-- Paid landing pages: the lead's property type, its campaign attribution, which landing page it came
-- from, a site-visit stage in the sales pipeline, and why a lead was lost.
--
-- Additive only: every new column is nullable, nothing existing is renamed or removed, and the main
-- enquiry form never writes these columns. The website keeps working before this is applied: a
-- landing lead that meets the missing columns is stored without them, with the property type and the
-- campaign folded into its message (src/lib/enquiry/deliver.ts), and the server log says to apply it.
--
-- NOT YET APPLIED to any database. Apply it in the Supabase SQL editor, or with `supabase db push`,
-- before the Google Ads campaign starts.
--
-- Security is unchanged: Row Level Security stays on with no public policies, so only the website's
-- server code (secret key) can insert, and the studio reads leads in the Supabase dashboard.

-- ——— New columns ———

alter table public.enquiries
  -- "Terrace or link house", "Semi-detached", "Bungalow", "Condominium or apartment", "Other"
  -- (src/config/enquiry.ts, propertyTypes).
  add column if not exists property_type text
    check (property_type is null or char_length(property_type) <= 80),

  -- First and last touch, written by the visitor's browser and checked by the server
  -- (src/lib/landing/attribution.ts, src/lib/enquiry/validate.ts parseAttribution):
  --   { "first": Touch | null, "last": Touch | null }
  --   Touch = { utm_source?, utm_medium?, utm_campaign?, utm_term?, utm_content?,
  --             gclid?, gbraid?, wbraid?, fbclid?, landing_url, referrer, at }
  -- landing_url and referrer are origin and path only; `at` is an ISO timestamp. No personal data.
  add column if not exists attribution jsonb
    check (attribution is null or (jsonb_typeof(attribution) = 'object' and pg_column_size(attribution) <= 8192)),

  -- Which paid landing page sent the lead: 'google' now ('meta' when that variant is built).
  -- Null for the main site's enquiry form.
  add column if not exists landing_variant text
    check (landing_variant is null or landing_variant ~ '^[a-z0-9_-]{1,40}$'),

  -- Set by the studio when a lead is marked lost, so campaigns can be judged on why leads fall away.
  -- The categories are the agency's lead-quality strategy (December 2026); 'other' with a note covers the rest.
  add column if not exists lost_reason text
    check (lost_reason is null or lost_reason in (
      'budget_mismatch',
      'outside_service_area',
      'scope_not_supported',
      'timeline_not_suitable',
      'unresponsive',
      'not_decision_maker',
      'chose_another_provider',
      'project_postponed',
      'other'
    ));

comment on column public.enquiries.property_type is 'Landing pages only: the property type chosen in the two-step form.';
comment on column public.enquiries.attribution is 'Landing pages only: first- and last-touch UTM parameters, click IDs (gclid, gbraid, wbraid, fbclid), landing URL, referrer and timestamps.';
comment on column public.enquiries.landing_variant is 'Which paid landing page sent the lead (google, later meta). Null for the main enquiry form.';
comment on column public.enquiries.lost_reason is 'Set by the studio with status lost: budget_mismatch, outside_service_area, scope_not_supported, timeline_not_suitable, unresponsive, not_decision_maker, chose_another_provider, project_postponed, other.';

-- ——— Pipeline: a site visit between qualified and proposal ———
-- The original status check was declared inline on the column, so Postgres named it
-- enquiries_status_check. It is replaced with the same list plus 'site_visit'.

alter table public.enquiries drop constraint if exists enquiries_status_check;
alter table public.enquiries
  add constraint enquiries_status_check
  check (status in ('new', 'contacted', 'qualified', 'site_visit', 'proposal', 'won', 'lost', 'spam'));

comment on column public.enquiries.status is 'Updated by the studio: new, contacted, qualified, site_visit, proposal, won, lost, spam.';

-- ——— Reporting ———
-- Leads by landing page, newest first (campaign reporting reads attribution from these rows).
create index if not exists enquiries_landing_variant_idx
  on public.enquiries (landing_variant, created_at desc)
  where landing_variant is not null;

-- Example: leads from Google Ads with a click ID, by campaign and budget band.
--   select attribution->'last'->>'utm_campaign' as campaign, budget, count(*)
--   from public.enquiries
--   where landing_variant = 'google' and attribution->'last' ? 'gclid'
--   group by 1, 2 order by 1, 2;
