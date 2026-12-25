begin;
create schema aidat_private;
revoke all on schema aidat_private from public,anon,authenticated;
create table aidat_private.uyeler (kisi text primary key, ozet bytea unique not null);
create table aidat_private.defter (id int primary key check(id=1), rev integer not null, veri jsonb);
create table aidat_private.gecmis (rev integer primary key, zaman timestamptz default now(), kisi text, veri jsonb);
alter table aidat_private.uyeler enable row level security;
alter table aidat_private.defter enable row level security;
alter table aidat_private.gecmis enable row level security;
revoke all on all tables in schema aidat_private from public,anon,authenticated;
insert into aidat_private.defter values(1,0,null);
create function aidat_private.islem(kod text, surum integer, kayit jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare kim text; v integer; b jsonb;
begin
 select kisi into kim from aidat_private.uyeler where ozet=sha256(convert_to(kod,'UTF8'));
 if kim is null then return jsonb_build_object('status',403); end if;
 if kayit is not null then
  if jsonb_typeof(kayit->'months') is distinct from 'object' or jsonb_typeof(kayit->'names') is distinct from 'array' or jsonb_array_length(kayit->'names')<>7 or length(kayit::text)>800000 then return jsonb_build_object('status',400); end if;
  update aidat_private.defter set rev=rev+1,veri=kayit where id=1 and rev=surum returning rev into v;
  if not found then return jsonb_build_object('status',409); end if;
  insert into aidat_private.gecmis(rev,kisi,veri) values(v,kim,kayit);
  delete from aidat_private.gecmis where rev<=v-100;
  return jsonb_build_object('status',200,'rev',v);
 end if;
 select rev,veri into v,b from aidat_private.defter where id=1;
 return jsonb_build_object('status',200,'rev',v,'data',case when surum=v then null else b end);
end $$;
revoke all on function aidat_private.islem(text,integer,jsonb) from public,anon,authenticated;
grant usage on schema aidat_private to anon;
grant execute on function aidat_private.islem(text,integer,jsonb) to anon;
create function public.apartman_defteri(kod text,surum integer,kayit jsonb)
returns jsonb language sql security invoker set search_path='' as $$
select aidat_private.islem(kod,surum,kayit)
$$;
revoke all on function public.apartman_defteri(text,integer,jsonb) from public,authenticated;
grant execute on function public.apartman_defteri(text,integer,jsonb) to anon;
create temporary table ilk_kodlar on commit drop as select kisi,replace(gen_random_uuid()::text,'-','') as kod from (values ('Yonetici 1'),('Yonetici 2')) as a(kisi);
insert into aidat_private.uyeler select kisi,sha256(convert_to(kod,'UTF8')) from ilk_kodlar;
select * from ilk_kodlar;
commit;
