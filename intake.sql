-- Run once in a dedicated Supabase project.
begin;
create schema if not exists sk_private;
revoke all on schema sk_private from public, anon, authenticated;
create table sk_private.inbox (
  ticket uuid primary key,
  kind text not null check (kind in ('complaint','correction')),
  road text not null check (road ~ '^osm_way_[0-9]{1,20}$'),
  topic text not null,
  heading text not null check (length(trim(heading)) between 1 and 200),
  details text not null check (length(trim(details)) between 1 and 4000),
  received_at timestamptz not null default now(),
  check ((kind='complaint' and topic in ('asfalt_cukur','aydinlatma','kaldirim_yaya','altyapi_kazi','tabela_sinyalizasyon','diger'))
    or (kind='correction' and topic in ('ILCE','BUYUKSEHIR','KGM','IL_OZEL')))
);
alter table sk_private.inbox enable row level security;
revoke all on sk_private.inbox from public, anon, authenticated;
create function public.sk_submit(p_ticket uuid,p_kind text,p_road text,p_topic text,p_heading text,p_details text)
returns uuid language plpgsql security definer set search_path = '' as $$
begin
  insert into sk_private.inbox(ticket,kind,road,topic,heading,details)
  values(p_ticket,p_kind,p_road,p_topic,p_heading,p_details)
  on conflict(ticket) do nothing;
  if not found and not exists (
    select 1 from sk_private.inbox where ticket=p_ticket and kind=p_kind and road=p_road
    and topic=p_topic and heading=p_heading and details=p_details
  ) then raise exception 'ticket conflict'; end if;
  return p_ticket;
end;
$$;
revoke all on function public.sk_submit(uuid,text,text,text,text,text) from public;
grant execute on function public.sk_submit(uuid,text,text,text,text,text) to anon, authenticated;
commit;
