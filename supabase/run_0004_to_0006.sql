create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  source text not null,
  name text not null,
  email text not null,
  phone text,
  company text,
  message text,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create index if not exists leads_created_at_idx on leads (created_at desc);

alter table leads enable row level security;

create table if not exists pricing_plans (
  id uuid primary key default gen_random_uuid(),
  category text not null default 'Websites',
  name text not null,
  tagline text not null default '',
  badge text,
  highlighted boolean not null default false,
  currency text not null default 'GBP',
  price numeric(10, 2),
  original_price numeric(10, 2),
  price_period text,
  price_note text,
  features text[] not null default '{}',
  cta_label text not null default 'Get started',
  cta_href text not null default '/contact-us',
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger pricing_plans_set_updated_at
  before update on pricing_plans
  for each row execute function set_updated_at();

create table if not exists pricing_comparison_rows (
  id uuid primary key default gen_random_uuid(),
  category text not null default 'Websites',
  group_name text not null,
  label text not null,
  values jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger pricing_comparison_rows_set_updated_at
  before update on pricing_comparison_rows
  for each row execute function set_updated_at();

alter table pricing_plans enable row level security;
alter table pricing_comparison_rows enable row level security;

create policy "Public can read published pricing plans"
  on pricing_plans for select
  using (published = true);

create policy "Public can read pricing comparison rows"
  on pricing_comparison_rows for select
  using (true);

do $$
declare
  starter_id uuid;
  business_id uuid;
  ecommerce_id uuid;
begin
  if exists (select 1 from pricing_plans) then
    return;
  end if;

  insert into pricing_plans (category, name, tagline, badge, highlighted, price, original_price, price_period, price_note, features, cta_label, sort_order, published)
  values ('Websites', 'Starter', 'For new businesses getting online', null, false, 499, null, 'one-off', 'Placeholder price — edit in admin',
          array['Up to 5 pages', 'Mobile-responsive design', 'Contact form', 'Basic on-page SEO', '1 month of support'],
          'Get started', 0, false)
  returning id into starter_id;

  insert into pricing_plans (category, name, tagline, badge, highlighted, price, original_price, price_period, price_note, features, cta_label, sort_order, published)
  values ('Websites', 'Business', 'For growing businesses', 'Most popular', true, 999, 1299, 'one-off', 'Placeholder price — edit in admin',
          array['Up to 15 pages', 'Custom design', 'Blog / news section', 'Advanced on-page SEO', 'Google Analytics setup', '3 months of support'],
          'Get started', 1, false)
  returning id into business_id;

  insert into pricing_plans (category, name, tagline, badge, highlighted, price, original_price, price_period, price_note, features, cta_label, sort_order, published)
  values ('Websites', 'E-commerce', 'For selling online', null, false, null, null, null, 'Tailored to your catalogue',
          array['Unlimited pages', 'Online store', 'Payment gateway integration', 'Product & order management', '6 months of support'],
          'Request a quote', 2, false)
  returning id into ecommerce_id;

  insert into pricing_comparison_rows (category, group_name, label, values, sort_order) values
    ('Websites', 'Design & build', 'Pages', jsonb_build_object(starter_id, 'Up to 5', business_id, 'Up to 15', ecommerce_id, 'Unlimited'), 0),
    ('Websites', 'Design & build', 'Mobile-responsive design', jsonb_build_object(starter_id, true, business_id, true, ecommerce_id, true), 1),
    ('Websites', 'Design & build', 'Custom design', jsonb_build_object(starter_id, false, business_id, true, ecommerce_id, true), 2),
    ('Websites', 'Design & build', 'Online store', jsonb_build_object(starter_id, false, business_id, false, ecommerce_id, true), 3),
    ('Websites', 'Marketing', 'On-page SEO', jsonb_build_object(starter_id, 'Basic', business_id, 'Advanced', ecommerce_id, 'Advanced'), 4),
    ('Websites', 'Marketing', 'Google Analytics setup', jsonb_build_object(starter_id, false, business_id, true, ecommerce_id, true), 5),
    ('Websites', 'Support', 'Post-launch support', jsonb_build_object(starter_id, '1 month', business_id, '3 months', ecommerce_id, '6 months'), 6);
end $$;

create table if not exists billing_clients (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references leads (id) on delete set null,
  name text not null,
  email text not null,
  company text,
  phone text,
  address jsonb not null default '{}'::jsonb,
  stripe_customer_id text unique,
  default_currency text not null default 'GBP',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists billing_clients_email_idx on billing_clients (lower(email));
create index if not exists billing_clients_lead_idx on billing_clients (lead_id);
create trigger billing_clients_set_updated_at before update on billing_clients
  for each row execute function set_updated_at();

create table if not exists stripe_invoices (
  id uuid primary key default gen_random_uuid(),
  stripe_invoice_id text not null unique,
  stripe_customer_id text,
  client_id uuid references billing_clients (id) on delete set null,
  number text,
  status text not null default 'draft',
  currency text not null default 'gbp',
  subtotal integer not null default 0,
  tax integer not null default 0,
  discount integer not null default 0,
  total integer not null default 0,
  amount_due integer not null default 0,
  amount_paid integer not null default 0,
  amount_remaining integer not null default 0,
  collection_method text not null default 'send_invoice',
  due_date timestamptz,
  paid_at timestamptz,
  hosted_invoice_url text,
  invoice_pdf text,
  stripe_subscription_id text,
  description text,
  created_by text,
  stripe_created_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists stripe_invoices_status_idx on stripe_invoices (status);
create index if not exists stripe_invoices_client_idx on stripe_invoices (client_id);
create index if not exists stripe_invoices_created_idx on stripe_invoices (stripe_created_at desc);
create trigger stripe_invoices_set_updated_at before update on stripe_invoices
  for each row execute function set_updated_at();

create table if not exists stripe_subscriptions (
  id uuid primary key default gen_random_uuid(),
  stripe_subscription_id text not null unique,
  stripe_customer_id text,
  client_id uuid references billing_clients (id) on delete set null,
  status text not null default 'active',
  description text,
  currency text not null default 'gbp',
  amount integer not null default 0,
  interval text not null default 'month',
  interval_count integer not null default 1,
  collection_method text not null default 'send_invoice',
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  paused boolean not null default false,
  stripe_created_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists stripe_subscriptions_status_idx on stripe_subscriptions (status);
create trigger stripe_subscriptions_set_updated_at before update on stripe_subscriptions
  for each row execute function set_updated_at();

create table if not exists stripe_payments (
  id uuid primary key default gen_random_uuid(),
  stripe_payment_id text not null unique,
  stripe_invoice_id text,
  stripe_customer_id text,
  client_id uuid references billing_clients (id) on delete set null,
  amount integer not null default 0,
  amount_refunded integer not null default 0,
  currency text not null default 'gbp',
  status text not null default 'succeeded',
  receipt_url text,
  paid_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists stripe_payments_paid_idx on stripe_payments (paid_at desc);

create table if not exists stripe_events (
  event_id text primary key,
  type text not null,
  processed_at timestamptz not null default now()
);

create table if not exists billing_catalog (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  unit_amount integer not null default 0,
  currency text not null default 'GBP',
  recurring_interval text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table billing_clients enable row level security;
alter table stripe_invoices enable row level security;
alter table stripe_subscriptions enable row level security;
alter table stripe_payments enable row level security;
alter table stripe_events enable row level security;
alter table billing_catalog enable row level security;
