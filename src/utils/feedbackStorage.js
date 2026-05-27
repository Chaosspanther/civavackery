/**
 * Reseñas y votos en Supabase.
 * @module utils/feedbackStorage
 */

import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { MAX_REVIEW_LENGTH } from '../constants/feedback';

/**
 * @param {object} row
 * @param {Map<string, { likes: string[], dislikes: string[] }>} voteMap
 * @returns {object}
 */
const mapReviewRow = (row, voteMap) => {
  const votes = voteMap.get(row.id) || { likes: [], dislikes: [] };
  return {
    id: row.id,
    userId: row.user_id,
    userName: row.user_name,
    rating: row.rating,
    comment: row.comment,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    likes: votes.likes,
    dislikes: votes.dislikes,
  };
};

/**
 * @param {object[]} voteRows
 * @returns {Map<string, { likes: string[], dislikes: string[] }>}
 */
const buildVoteMap = (voteRows) => {
  const map = new Map();
  voteRows.forEach((v) => {
    if (!map.has(v.review_id)) {
      map.set(v.review_id, { likes: [], dislikes: [] });
    }
    const entry = map.get(v.review_id);
    if (v.vote_type === 'like') {
      entry.likes.push(v.user_id);
    } else {
      entry.dislikes.push(v.user_id);
    }
  });
  return map;
};

/**
 * @returns {Promise<object[]>}
 */
export const getReviews = async () => {
  if (!isSupabaseConfigured) {
    return [];
  }

  const { data: reviewRows, error: reviewsError } = await supabase
    .from('reviews')
    .select('*')
    .order('created_at', { ascending: false });

  if (reviewsError) {
    console.error('[reviews] getReviews', reviewsError.message);
    return [];
  }

  if (!reviewRows?.length) {
    return [];
  }

  const reviewIds = reviewRows.map((r) => r.id);
  const { data: voteRows, error: votesError } = await supabase
    .from('review_votes')
    .select('review_id, user_id, vote_type')
    .in('review_id', reviewIds);

  if (votesError) {
    console.error('[reviews] getVotes', votesError.message);
  }

  const voteMap = buildVoteMap(voteRows || []);
  return reviewRows.map((row) => mapReviewRow(row, voteMap));
};

/**
 * @param {object} data
 * @returns {Promise<{ review: object, updated: boolean }|null>}
 */
export const saveReview = async ({ userId, userName, rating, comment }) => {
  if (!isSupabaseConfigured || !userId) {
    return null;
  }

  const trimmed = String(comment ?? '').trim().slice(0, MAX_REVIEW_LENGTH);
  const now = new Date().toISOString();

  const { data: existing } = await supabase
    .from('reviews')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle();

  const payload = {
    user_id: userId,
    user_name: userName,
    rating,
    comment: trimmed,
    updated_at: now,
  };

  let row;
  let updated = false;

  if (existing?.id) {
    const { data, error } = await supabase
      .from('reviews')
      .update(payload)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      console.error('[reviews] saveReview update', error.message);
      return null;
    }
    row = data;
    updated = true;
  } else {
    const { data, error } = await supabase
      .from('reviews')
      .insert(payload)
      .select()
      .single();

    if (error) {
      console.error('[reviews] saveReview insert', error.message);
      return null;
    }
    row = data;
  }

  const review = mapReviewRow(row, new Map());
  return { review, updated };
};

/**
 * @param {string} reviewId
 * @param {string} userId
 * @param {'like'|'dislike'} voteType
 * @returns {Promise<{ ok: boolean, reason?: string, review?: object }>}
 */
export const toggleReviewVote = async (reviewId, userId, voteType) => {
  if (!isSupabaseConfigured) {
    return { ok: false, reason: 'not_configured' };
  }

  const { data: reviewRow, error: reviewError } = await supabase
    .from('reviews')
    .select('id, user_id')
    .eq('id', reviewId)
    .maybeSingle();

  if (reviewError || !reviewRow) {
    return { ok: false, reason: 'not_found' };
  }

  if (reviewRow.user_id === userId) {
    return { ok: false, reason: 'own_review' };
  }

  const { data: existing } = await supabase
    .from('review_votes')
    .select('id, vote_type')
    .eq('review_id', reviewId)
    .eq('user_id', userId)
    .maybeSingle();

  if (existing?.vote_type === voteType) {
    const { error } = await supabase
      .from('review_votes')
      .delete()
      .eq('id', existing.id);

    if (error) {
      console.error('[reviews] toggleVote delete', error.message);
      return { ok: false, reason: 'error' };
    }
  } else if (existing) {
    const { error } = await supabase
      .from('review_votes')
      .update({ vote_type: voteType })
      .eq('id', existing.id);

    if (error) {
      console.error('[reviews] toggleVote update', error.message);
      return { ok: false, reason: 'error' };
    }
  } else {
    const { error } = await supabase.from('review_votes').insert({
      review_id: reviewId,
      user_id: userId,
      vote_type: voteType,
    });

    if (error) {
      console.error('[reviews] toggleVote insert', error.message);
      return { ok: false, reason: 'error' };
    }
  }

  const reviews = await getReviews();
  const review = reviews.find((r) => r.id === reviewId);
  return { ok: true, review };
};

/**
 * @param {object} review
 * @param {string|null} userId
 * @returns {'like'|'dislike'|null}
 */
export const getUserVoteOnReview = (review, userId) => {
  if (!userId || !review) return null;
  if (review.likes?.includes(userId)) return 'like';
  if (review.dislikes?.includes(userId)) return 'dislike';
  return null;
};
