create table public.orders (
  id text primary key,
  code text not null check (code ~ '^[0-9]{4}$'),
  created_at timestamptz not null default now(),
  pickup text not null,
  status text not null default 'Received' check (status in ('Received','Preparing','Ready','Picked up')),
  lines jsonb not null check (jsonb_typeof(lines) = 'array'),
  total integer not null check (total >= 0),
  student text not null check (char_length(student) between 1 and 80)
);
create index orders_created_at_idx on public.orders (created_at desc);

alter table public.orders enable row level security;

-- Demo app with no sign-in: anyone with the publishable key can read, place orders, and change status.
create policy "orders are readable" on public.orders for select to anon, authenticated using (true);
create policy "anyone can place an order" on public.orders for insert to anon, authenticated with check (status = 'Received');
create policy "anyone can update status" on public.orders for update to anon, authenticated using (true) with check (true);

-- Only the status column may be changed after an order is placed.
revoke update on public.orders from anon, authenticated;
grant update (status) on public.orders to anon, authenticated;
revoke delete, truncate on public.orders from anon, authenticated;

alter publication supabase_realtime add table public.orders;
