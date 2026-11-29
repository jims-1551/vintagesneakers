create table if not exists public.products (
  id text primary key,
  name text not null,
  category text not null,
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  image_url text,
  sizes jsonb not null default '[]'::jsonb,
  colors jsonb not null default '[]'::jsonb,
  details jsonb not null default '[]'::jsonb,
  is_active boolean not null default true
);

create table if not exists public.orders (
  order_number text primary key,
  created_at timestamptz not null default now(),
  payment_method text not null,
  total numeric(10, 2) not null check (total >= 0),
  items jsonb not null check (jsonb_typeof(items) = 'array')
);

alter table public.products enable row level security;
alter table public.orders enable row level security;

grant select on public.products to anon, authenticated;
grant insert on public.orders to anon, authenticated;

drop policy if exists "public_read_active_products" on public.products;
create policy "public_read_active_products"
  on public.products
  for select
  to anon, authenticated
  using (is_active);

drop policy if exists "public_submit_demo_orders" on public.orders;
create policy "public_submit_demo_orders"
  on public.orders
  for insert
  to anon, authenticated
  with check (payment_method = 'Cash on Delivery (COD)');

insert into public.products
  (id, name, category, unit_price, sizes, colors, details)
values
  ('red-nike-flyknit', 'Red Nike Flyknit', 'Sneakers', 999,
   '[8,9,10,11]'::jsonb,
   '[{"name":"Red","value":"#2C221E"},{"name":"White","value":"#F7F3EE"},{"name":"Black","value":"#ff4a02"}]'::jsonb,
   '[{"label":"Style","value":"Running"},{"label":"Material","value":"Flyknit mesh"},{"label":"Condition","value":"Very good"}]'::jsonb),
  ('nike-air-max', 'Nike Air Max', 'Sneakers', 1200,
   '[8,9,10,11]'::jsonb,
   '[{"name":"Blue","value":"#2C221E"},{"name":"Cream","value":"#EADCC6"},{"name":"Gray","value":"#817e7b"}]'::jsonb,
   '[{"label":"Style","value":"Lifestyle"},{"label":"Material","value":"Leather + air sole"},{"label":"Condition","value":"Excellent"}]'::jsonb),
  ('air-jordan-1', 'Air Jordan 1', 'Sneakers', 1200,
   '[8,9,10,11]'::jsonb,
   '[{"name":"White","value":"#2C221E"},{"name":"Black","value":"#F7F3EE"},{"name":"Brown","value":"#8D5E3C"}]'::jsonb,
   '[{"label":"Style","value":"High-top"},{"label":"Material","value":"Leather upper"},{"label":"Condition","value":"Collector grade"}]'::jsonb),
  ('puma-smash-v2-perforated', 'Puma Smash V2, Perforated', 'Sneakers', 999,
   '[8,9,10,11]'::jsonb,
   '[{"name":"Orange","value":"#2C221E"},{"name":"Green","value":"#F7F3EE"},{"name":"Beige","value":"#D4B894"}]'::jsonb,
   '[{"label":"Style","value":"Skate"},{"label":"Material","value":"Perforated leather"},{"label":"Condition","value":"Good"}]'::jsonb),
  ('carhartt-double-knee-work-pant', 'Carhartt double knee work pant', 'Clothing', 1200,
   '[8,9,10,11]'::jsonb,
   '[{"name":"Gold","value":"#2C221E"},{"name":"Navy","value":"#F7F3EE"},{"name":"Pink","value":"#D89CB0"}]'::jsonb,
   '[{"label":"Style","value":"Streetwear"},{"label":"Material","value":"maong"},{"label":"Condition","value":"Lightly worn"}]'::jsonb),
  ('jnco', 'Jnco', 'Clothing', 1200,
   '["m","l","xl"]'::jsonb,
   '[{"name":"White","value":"#F7F3EE"},{"name":"Black","value":"#551e08"},{"name":"Blue","value":"#050a0f"}]'::jsonb,
   '[{"label":"Style","value":"Classic"},{"label":"Material","value":"suede"},{"label":"Condition","value":"Excellent"}]'::jsonb),
  ('dbtk', 'Dbtk', 'Clothing', 1200,
   '["s","m","l","xl"]'::jsonb,
   '[{"name":"Cream","value":"#F5E8D1"},{"name":"Black","value":"#2C221E"},{"name":"Navy","value":"#243C5E"}]'::jsonb,
   '[{"label":"Style","value":"gengs"},{"label":"Material","value":"cotton"},{"label":"Condition","value":"Good"}]'::jsonb),
  ('los-grasyas', 'los grasyas', 'Clothing', 699,
   '["s","m","l","xl"]'::jsonb,
   '[{"name":"White","value":"#075275"},{"name":"Black","value":"#0c0502"},{"name":"Grey","value":"#d4cab5"}]'::jsonb,
   '[{"label":"Style","value":"gengs"},{"label":"Material","value":"Leather"},{"label":"Condition","value":"Very good"}]'::jsonb),
  ('crave', 'crave', 'Clothing', 799,
   '["s","m","l","xl"]'::jsonb,
   '[{"name":"Black","value":"#2C221E"},{"name":"Cream","value":"#F7F3EE"},{"name":"Brown","value":"#8A6644"}]'::jsonb,
   '[{"label":"Style","value":"Skate"},{"label":"Material","value":"cotton"},{"label":"Condition","value":"Lightly worn"}]'::jsonb),
  ('productive', 'Productive', 'Clothing', 1500,
   '["s","m","l","xl"]'::jsonb,
   '[{"name":"White","value":"#F7F3EE"},{"name":"Black","value":"#2C221E"},{"name":"Red","value":"#B24E44"}]'::jsonb,
   '[{"label":"Style","value":"gengs"},{"label":"Material","value":"cotton"},{"label":"Condition","value":"Clean used"}]'::jsonb),
  ('pretiest', 'Pretiest', 'Clothing', 1500,
   '["s","m","l","xl"]'::jsonb,
   '[{"name":"Gray","value":"#9DA3A6"},{"name":"White","value":"#F7F3EE"},{"name":"Blue","value":"#596D7E"}]'::jsonb,
   '[{"label":"Style","value":"casual"},{"label":"Material","value":"Mesh"},{"label":"Condition","value":"Excellent"}]'::jsonb),
  ('malaag', 'Malaag', 'Clothing', 600,
   '["s","m","l","xl"]'::jsonb,
   '[{"name":"Silver","value":"#C4C7CB"},{"name":"Black","value":"#2C221E"},{"name":"Blue","value":"#3D5D86"}]'::jsonb,
   '[{"label":"Style","value":"gengs"},{"label":"Material","value":"cotton"},{"label":"Condition","value":"Premium"}]'::jsonb),
  ('hassuru', 'Hassuru', 'Clothing', 499,
   '["s","m","l","xl"]'::jsonb,
   '[{"name":"White","value":"#F7F3EE"},{"name":"Black","value":"#2C221E"},{"name":"Gray","value":"#8C8B8A"}]'::jsonb,
   '[{"label":"Style","value":"jorts"},{"label":"Material","value":"maong"},{"label":"Condition","value":"New"}]'::jsonb),
  ('tambay-v22', 'Tambay v22', 'Accessories', 1299,
   '[8,9,10,11]'::jsonb,
   '[{"name":"White","value":"#F7F3EE"},{"name":"Black","value":"#2C221E"},{"name":"Tan","value":"#C7A77B"}]'::jsonb,
   '[{"label":"Style","value":"Minimal"},{"label":"Material","value":"Canvas upper"},{"label":"Condition","value":"Very good"}]'::jsonb),
  ('rolex-gold-two-tone', 'Rolex Gold(two tone)', 'Accessories', 1599,
   '["39mm","49mm"]'::jsonb,
   '[{"name":"Beige","value":"#D8C8AE"},{"name":"Black","value":"#2C221E"},{"name":"Olive","value":"#69765B"}]'::jsonb,
   '[{"label":"Style","value":"Casual"},{"label":"Material","value":"metal"},{"label":"Condition","value":"Brand new"}]'::jsonb)
on conflict (id) do nothing;
