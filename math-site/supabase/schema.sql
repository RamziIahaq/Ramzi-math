-- =====================================================================
-- schema.sql — جداول قاعدة البيانات (Supabase)
-- الطريقة: Supabase → SQL Editor → New query → الصق هذا الملف كاملًا → Run
-- =====================================================================

-- 1) جدول الطلاب (الاسم يُنسخ تلقائيًا عند إنشاء الحساب)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  school text,      -- الحديبية | سعود الفيصل | عثمان بن عفان | أخرى
  grade text,       -- أولى ثانوي | ثاني ثانوي | ثالث ثانوي
  contact text,     -- رقم الجوال (966...) أو البريد الذي سجّل به
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, school, contact, grade)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)), new.raw_user_meta_data->>'school', new.raw_user_meta_data->>'contact', new.raw_user_meta_data->>'grade')
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ترقية قاعدة قديمة: يضيف عمودي المدرسة والتواصل إذا لم يكونا موجودين (آمن لو أعدت التشغيل)
alter table public.profiles add column if not exists school text, add column if not exists contact text, add column if not exists grade text;

-- 2) جدول المحاولات: كل اختبار ينهيه الطالب يُحفظ هنا
--    kind: lesson (درس) | chapter (اختبار فصل) | final (نهائي) | fix (اختبار إتقان من «معالجة الأخطاء»)
--    ref : رقم الدرس مثل 1-3 أو رقم الفصل أو final
--    items: تفاصيل كل سؤال (الدرس، القالب، البصمة، صح/خطأ) — تُستعمل لمنع التكرار
create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null check (kind in ('lesson','chapter','final','fix')),
  ref text not null,
  score int not null,
  total int not null,
  duration_sec int,
  items jsonb not null default '[]',
  created_at timestamptz not null default now()
);
create index if not exists attempts_user_idx on public.attempts (user_id, created_at);

-- 3) الأمان: كل طالب يرى ويضيف نتائجه فقط
alter table public.profiles enable row level security;
alter table public.attempts enable row level security;

drop policy if exists "profile_select_own" on public.profiles;
create policy "profile_select_own" on public.profiles for select using (auth.uid() = id);

drop policy if exists "attempts_select_own" on public.attempts;
create policy "attempts_select_own" on public.attempts for select using (auth.uid() = user_id);
drop policy if exists "attempts_insert_own" on public.attempts;
create policy "attempts_insert_own" on public.attempts for insert with check (auth.uid() = user_id);

-- صلاحيات الجدول مطلوبة بالإضافة إلى RLS؛ كل مستخدم مسجل يرى ويضيف محاولاته فقط.
grant select on public.profiles to authenticated;
grant select, insert on public.attempts to authenticated;

-- 4) عرض للمشرف (تراه أنت من Table Editor ولا يراه الطلاب):
create or replace view public.supervisor_summary as
  select p.display_name, a.kind, a.ref, a.score, a.total, a.duration_sec, a.created_at, p.school
  from public.attempts a join public.profiles p on p.id = a.user_id
  order by a.created_at desc;
revoke all on public.supervisor_summary from anon, authenticated;


-- =====================================================================
-- ترقية قاعدة موجودة مسبقًا (شغّل هذا الجزء فقط إذا أنشأت الجدول قبل إضافة «معالجة الأخطاء»):
--   alter table public.attempts drop constraint if exists attempts_kind_check;
--   alter table public.attempts add constraint attempts_kind_check
--     check (kind in ('lesson','chapter','final','fix'));
-- =====================================================================
