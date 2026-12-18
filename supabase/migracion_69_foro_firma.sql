-- Migración 69: en Reporte de bugs, el Administrador Web puede responder como Comandancia 21st, como Administrador Web o como sí mismo.
alter table foro_comentarios add column if not exists firma text
  check (firma in ('comandancia', 'admin'));
comment on column foro_comentarios.firma is 'null = firma propia; comandancia = Comandancia 21st; admin = Administrador Web';
