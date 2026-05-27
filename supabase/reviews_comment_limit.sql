-- Límite de 500 caracteres en reseñas (ejecutar si ya tienes la tabla reviews)

alter table public.reviews
  drop constraint if exists reviews_comment_length;

alter table public.reviews
  add constraint reviews_comment_length
  check (char_length(comment) <= 500);
