/** Reseñas y votos de la comunidad (Supabase). */

export const MAX_REVIEW_LENGTH = 500;

export const MSG_REVIEW_CHAR_COUNT = (current, max) =>
  `${current} / ${max} caracteres`;

export const MSG_REVIEW_CHAR_LIMIT =
  `Máximo ${MAX_REVIEW_LENGTH} caracteres por reseña.`;

export const MSG_REVIEWS_LOADING = 'Cargando reseñas…';

export const MSG_REVIEW_ERROR =
  'No se pudo guardar la reseña. Intenta de nuevo.';

export const MSG_FEEDBACK_TITLE = 'Tu opinión nos importa';

export const MSG_FEEDBACK_SUB =
  'Reseñas de clientes registrados. Vota si te fue útil.';

export const MSG_LOGIN_TO_REVIEW =
  'Inicia sesión o regístrate para publicar tu reseña.';

export const MSG_REVIEW_PUBLISHED =
  '¡Gracias! Tu reseña ya está visible para todos.';

export const MSG_REVIEW_UPDATED =
  'Tu reseña fue actualizada correctamente.';

export const MSG_REVIEWS_EMPTY =
  'Aún no hay reseñas. Sé el primero en compartir tu experiencia.';

export const MSG_LOGIN_TO_VOTE =
  'Inicia sesión para votar reseñas.';

export const MSG_OWN_REVIEW_VOTE =
  'No puedes votar tu propia reseña.';

export const MSG_LIKE = 'Me gusta';

export const MSG_DISLIKE = 'No me gusta';
