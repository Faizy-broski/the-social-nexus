-- Admin billing: Stripe is the source of truth, these tables are a read cache
-- kept in sync by /api/stripe/webhook so the dashboard never calls Stripe on
-- page load. Run after 0005_pricing.sql.
-- Money columns are integers in the currency's minor unit (pence, cents).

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
  status text not null default 'draft', -- draft | open | paid | void | uncollectible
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
  stripe_payment_id text not null unique, -- payment_intent or charge id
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

-- Webhook idempotency: an event id is processed once.
create table if not exists stripe_events (
  event_id text primary key,
  type text not null,
  processed_at timestamptz not null default now()
);

-- Saved line items so agents pick a service instead of typing prices.
create table if not exists billing_catalog (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  unit_amount integer not null default 0,
  currency text not null default 'GBP',
  recurring_interval text, -- null = one-off, else week | month | year
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- Admin-only: service-role key bypasses RLS, no public policies are defined.
alter table billing_clients enable row level security;
alter table stripe_invoices enable row level security;
alter table stripe_subscriptions enable row level security;
alter table stripe_payments enable row level security;
alter table stripe_events enable row level security;
alter table billing_catalog enable row level security;
