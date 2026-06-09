
-- Roles
create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;

alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.user_roles where user_id = _user_id and role = _role
  )
$$;

create policy "Users can read own roles" on public.user_roles
  for select to authenticated using (user_id = auth.uid());
create policy "Admins manage roles" on public.user_roles
  for all to authenticated using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- Updated_at trigger
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

-- Doctors
create table public.doctors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  field text not null,
  icon_key text not null default 'Stethoscope',
  bio text,
  photo_url text,
  display_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger doctors_updated before update on public.doctors
  for each row execute function public.set_updated_at();

grant select on public.doctors to anon, authenticated;
grant all on public.doctors to service_role;
grant insert, update, delete on public.doctors to authenticated;

alter table public.doctors enable row level security;
create policy "Public can view active doctors" on public.doctors
  for select to anon, authenticated using (active = true or public.has_role(auth.uid(), 'admin'));
create policy "Admins manage doctors" on public.doctors
  for all to authenticated using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- Appointments
create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default ('AC-' || upper(substr(md5(random()::text), 1, 6))),
  patient_name text not null,
  phone text,
  email text,
  department text not null,
  appointment_date date not null,
  status text not null default 'pending',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger appointments_updated before update on public.appointments
  for each row execute function public.set_updated_at();

grant insert on public.appointments to anon, authenticated;
grant select, update, delete on public.appointments to authenticated;
grant all on public.appointments to service_role;

alter table public.appointments enable row level security;
create policy "Anyone can request appointment" on public.appointments
  for insert to anon, authenticated with check (true);
create policy "Admins view appointments" on public.appointments
  for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins manage appointments" on public.appointments
  for all to authenticated using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- Doctor questions
create table public.doctor_questions (
  id uuid primary key default gen_random_uuid(),
  patient_name text not null,
  email text not null,
  phone text,
  message text not null,
  status text not null default 'new',
  response text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger doctor_questions_updated before update on public.doctor_questions
  for each row execute function public.set_updated_at();

grant insert on public.doctor_questions to anon, authenticated;
grant select, update, delete on public.doctor_questions to authenticated;
grant all on public.doctor_questions to service_role;

alter table public.doctor_questions enable row level security;
create policy "Anyone can ask a doctor" on public.doctor_questions
  for insert to anon, authenticated with check (true);
create policy "Admins manage questions" on public.doctor_questions
  for all to authenticated using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- Contact requests
create table public.contact_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  phone text,
  subject text,
  message text not null,
  status text not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger contact_requests_updated before update on public.contact_requests
  for each row execute function public.set_updated_at();

grant insert on public.contact_requests to anon, authenticated;
grant select, update, delete on public.contact_requests to authenticated;
grant all on public.contact_requests to service_role;

alter table public.contact_requests enable row level security;
create policy "Anyone can contact" on public.contact_requests
  for insert to anon, authenticated with check (true);
create policy "Admins manage contact" on public.contact_requests
  for all to authenticated using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- Clinic settings (key-value)
create table public.clinic_settings (
  key text primary key,
  value text,
  updated_at timestamptz not null default now()
);
create trigger clinic_settings_updated before update on public.clinic_settings
  for each row execute function public.set_updated_at();

grant select on public.clinic_settings to anon, authenticated;
grant all on public.clinic_settings to authenticated;
grant all on public.clinic_settings to service_role;

alter table public.clinic_settings enable row level security;
create policy "Public can read settings" on public.clinic_settings
  for select to anon, authenticated using (true);
create policy "Admins manage settings" on public.clinic_settings
  for all to authenticated using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- Seed doctors and settings
insert into public.doctors (name, field, icon_key, bio, display_order) values
  ('Dr. Amara Okafor', 'Cardiology', 'HeartPulse', 'Board-certified cardiologist with over a decade of clinical experience.', 1),
  ('Dr. Liam Chen', 'Pediatrics', 'Baby', 'Compassionate pediatrician dedicated to family-centered care.', 2),
  ('Dr. Sofia Reyes', 'Neurology', 'Brain', 'Neurologist specializing in headache and movement disorders.', 3),
  ('Dr. Noah Whitaker', 'Internal Medicine', 'Stethoscope', 'Internist focused on preventive care and chronic disease management.', 4);

insert into public.clinic_settings (key, value) values
  ('clinic_name', 'Cerevon'),
  ('phone', '+1 (555) 123-4567'),
  ('whatsapp', '+1 (555) 987-6543'),
  ('address', ''),
  ('email', 'hello@cerevon.example');

-- Auto-promote first signup to admin
create or replace function public.handle_first_admin()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  end if;
  return new;
end; $$;

create trigger on_auth_user_created_first_admin
  after insert on auth.users
  for each row execute function public.handle_first_admin();
