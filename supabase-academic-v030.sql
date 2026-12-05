-- AcademicOS v0.3.0: extend the existing collection check, without changing RLS or grants.
-- Run once in the Supabase SQL editor before saving new profile/degree/award records.
begin;
alter table public.academic_records drop constraint if exists academic_records_collection_check;
alter table public.academic_records add constraint academic_records_collection_check check (collection in ('courses','routine','calendar','tasks','research','profile','degrees','awards'));
commit;
