-- EcoReporte Cuenca · Semana 10 · Tabla en la nube (Supabase)
-- Pégalo en Supabase -> SQL Editor -> New query -> Run.

-- 1. La tabla: solo los datos que se publican (sin nombre, correo ni foto)
create table if not exists public.reportes_publicos (
  id          bigint generated always as identity primary key,
  titulo      text not null check (char_length(titulo) between 5 and 80),
  categoria   text not null check (categoria in ('basura', 'areas_verdes', 'agua', 'otro')),
  barrio      text not null check (char_length(barrio) between 1 and 60),
  latitud     double precision not null check (latitud between -90 and 90),
  longitud    double precision not null check (longitud between -180 and 180),
  resuelto    boolean not null default false,
  creado_en   timestamptz not null default now()
);

-- 2. Exponer la tabla a la app (desde 2026 Supabase ya no lo hace solo)
--    Solo leer e insertar: nada de update ni delete.
grant select, insert on public.reportes_publicos to anon;
grant usage, select on sequence public.reportes_publicos_id_seq to anon;

-- 3. Seguridad por fila (RLS): políticas de lectura y publicación
alter table public.reportes_publicos enable row level security;

create policy "Ver reportes de la comunidad"
  on public.reportes_publicos
  for select
  to anon
  using (true);

create policy "Publicar reporte comunitario"
  on public.reportes_publicos
  for insert
  to anon
  with check (
    char_length(titulo) between 5 and 80
    and categoria in ('basura', 'areas_verdes', 'agua', 'otro')
    and char_length(barrio) between 1 and 60
    and latitud between -90 and 90
    and longitud between -180 and 180
    and resuelto = false
  );