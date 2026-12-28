-- 전래 커리어 테스트 초기 스키마 v2.1.0 (Supabase SQL Editor에서 실행)
-- 사전 설정: Authentication > Providers/Sign In 에서 Anonymous Sign-ins를 활성화하세요.
-- 닉네임은 기록 분류 값이며 인증 수단이 아닙니다. 기존 호환성을 위해 participant_code 컬럼명을 유지합니다. auth.uid()가 소유권을 확인합니다.
begin;
create table if not exists public.folk_test_results (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  participant_code text not null,
  created_at timestamptz not null default now(),
  test_version text not null check (char_length(test_version) between 1 and 30),
  personality_type text not null check (personality_type ~ '^[EI][SN][TF][JP]$'),
  answers jsonb not null check (jsonb_typeof(answers)='array' and jsonb_array_length(answers)=24),
  scores jsonb not null check (jsonb_typeof(scores)='object' and scores ?& array['EI','SN','TF','JP']),
  ties jsonb not null default '[]'::jsonb check (jsonb_typeof(ties)='array')
);
-- 새 닉네임 규칙(한글/영문/숫자/공백/-/_)을 기존 테이블에도 적용합니다.
-- v2.0에서 허용한 기존 영문 대문자 참여 코드도 유효합니다.
alter table public.folk_test_results drop constraint if exists folk_test_results_participant_code_check;
alter table public.folk_test_results drop constraint if exists folk_nickname_check;
alter table public.folk_test_results add constraint folk_nickname_check check (
  participant_code ~ '^[가-힣ㄱ-ㅎㅏ-ㅣA-Za-z0-9_ -]{2,20} on public.folk_test_results (owner_id, participant_code, created_at desc);
-- 기본 공개 역할의 테이블 권한을 제거하고 인증된 사용자만 접근하게 합니다.
alter table public.folk_test_results enable row level security;
revoke all on public.folk_test_results from anon, authenticated;
grant select, insert, update, delete on public.folk_test_results to authenticated;
-- 정책을 재실행할 수 있게 기존 동일 이름 정책만 제거합니다.
drop policy if exists folk_select_own on public.folk_test_results;
drop policy if exists folk_insert_own on public.folk_test_results;
drop policy if exists folk_update_own on public.folk_test_results;
drop policy if exists folk_delete_own on public.folk_test_results;
create policy folk_select_own on public.folk_test_results for select to authenticated using ((select auth.uid())=owner_id);
create policy folk_insert_own on public.folk_test_results for insert to authenticated with check ((select auth.uid())=owner_id);
create policy folk_update_own on public.folk_test_results for update to authenticated using ((select auth.uid())=owner_id) with check ((select auth.uid())=owner_id);
create policy folk_delete_own on public.folk_test_results for delete to authenticated using ((select auth.uid())=owner_id);
commit;
-- 운영 시 CAPTCHA/Turnstile, 익명 계정 보존·삭제 정책, 사용량 제한을 별도로 검토하세요.
-- 브라우저 데이터 삭제/다른 기기에서는 동일 닉네임만으로 익명 인증 세션을 복구할 수 없습니다.

  and participant_code ~ '[가-힣ㄱ-ㅎㅏ-ㅣA-Za-z0-9]'
  and participant_code = btrim(participant_code)
);
create index if not exists folk_owner_code_date_idx on public.folk_test_results (owner_id, participant_code, created_at desc);
-- 기본 공개 역할의 테이블 권한을 제거하고 인증된 사용자만 접근하게 합니다.
alter table public.folk_test_results enable row level security;
revoke all on public.folk_test_results from anon, authenticated;
grant select, insert, update, delete on public.folk_test_results to authenticated;
-- 정책을 재실행할 수 있게 기존 동일 이름 정책만 제거합니다.
drop policy if exists folk_select_own on public.folk_test_results;
drop policy if exists folk_insert_own on public.folk_test_results;
drop policy if exists folk_update_own on public.folk_test_results;
drop policy if exists folk_delete_own on public.folk_test_results;
create policy folk_select_own on public.folk_test_results for select to authenticated using ((select auth.uid())=owner_id);
create policy folk_insert_own on public.folk_test_results for insert to authenticated with check ((select auth.uid())=owner_id);
create policy folk_update_own on public.folk_test_results for update to authenticated using ((select auth.uid())=owner_id) with check ((select auth.uid())=owner_id);
create policy folk_delete_own on public.folk_test_results for delete to authenticated using ((select auth.uid())=owner_id);
commit;
-- 운영 시 CAPTCHA/Turnstile, 익명 계정 보존·삭제 정책, 사용량 제한을 별도로 검토하세요.
-- 브라우저 데이터 삭제/다른 기기에서는 동일 코드만으로 익명 인증 세션을 복구할 수 없습니다.
