-- Monstera Monitor — two databases (schemas) in ONE Supabase project.
-- `dev`  = local development + tests.   `prod` = the deployed app.
-- Run this whole file once in the project's SQL Editor (or via apply_migration).

-- Creates the readings table + policies inside the given schema.
create or replace function _setup_monstera_schema(schema_name text)
returns void language plpgsql as $$
begin
  execute format('create schema if not exists %I', schema_name);

  execute format($f$
    create table if not exists %I.readings (
      id              bigint generated always as identity primary key,
      created_at      timestamptz not null default now(),
      sensor_1_pct    int,
      sensor_2_pct    int,
      sensor_3_pct    int,
      sensor_1_active boolean not null default false,
      sensor_2_active boolean not null default false,
      sensor_3_active boolean not null default false
    )$f$, schema_name);

  execute format(
    'create index if not exists readings_created_at_idx on %I.readings (created_at desc)',
    schema_name);

  execute format('alter table %I.readings enable row level security', schema_name);

  -- API role grants. service_role (used by the ingest route) bypasses RLS;
  -- anon gets read so the dashboard can show data.
  execute format('grant usage on schema %I to anon, authenticated, service_role', schema_name);
  execute format('grant select on %I.readings to anon, authenticated', schema_name);
  execute format('grant all on %I.readings to service_role', schema_name);

  execute format('drop policy if exists "public read" on %I.readings', schema_name);
  execute format(
    'create policy "public read" on %I.readings for select to anon using (true)',
    schema_name);
end;
$$;

select _setup_monstera_schema('dev');
select _setup_monstera_schema('prod');

drop function _setup_monstera_schema(text);

-- Expose dev + prod to the API (PostgREST only serves listed schemas).
-- ponytail: defaults assume a stock Supabase project; if you've customized
-- exposed schemas, merge instead of overwrite.
alter role authenticator set pgrst.db_schemas = 'public, graphql_public, dev, prod';
notify pgrst, 'reload schema';
