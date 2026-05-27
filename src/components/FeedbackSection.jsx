import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  MSG_FEEDBACK_TITLE,
  MSG_FEEDBACK_SUB,
  MSG_LOGIN_TO_REVIEW,
  MSG_REVIEW_PUBLISHED,
  MSG_REVIEW_UPDATED,
  MSG_REVIEWS_EMPTY,
  MSG_REVIEWS_LOADING,
  MSG_REVIEW_ERROR,
  MSG_LOGIN_TO_VOTE,
  MAX_REVIEW_LENGTH,
  MSG_REVIEW_CHAR_COUNT,
  MSG_REVIEW_CHAR_LIMIT,
} from '../constants/feedback';
import {
  getReviews,
  saveReview,
  toggleReviewVote,
} from '../utils/feedbackStorage';
import ReviewCard from './ReviewCard';
import './FeedbackSection.css';

const FeedbackSection = () => {
  const { isAuthenticated, currentUser } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [formMsg, setFormMsg] = useState('');
  const [voteMsg, setVoteMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const refreshReviews = useCallback(async () => {
    setLoading(true);
    const data = await getReviews();
    setReviews(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    refreshReviews();
  }, [refreshReviews]);

  useEffect(() => {
    if (!currentUser) {
      setRating(0);
      setComment('');
      return;
    }

    const mine = reviews.find((r) => r.userId === currentUser.id);
    if (mine) {
      setRating(mine.rating);
      setComment(mine.comment || '');
    }
  }, [currentUser, reviews]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated || !currentUser || rating < 1) return;

    setIsSubmitting(true);
    const result = await saveReview({
      userId: currentUser.id,
      userName: currentUser.name,
      rating,
      comment,
    });
    setIsSubmitting(false);

    if (!result) {
      setFormMsg(MSG_REVIEW_ERROR);
      setTimeout(() => setFormMsg(''), 4000);
      return;
    }

    await refreshReviews();
    setFormMsg(
      result.updated ? MSG_REVIEW_UPDATED : MSG_REVIEW_PUBLISHED,
    );
    setTimeout(() => setFormMsg(''), 4000);
  };

  const handleVote = async (reviewId, voteType) => {
    if (!isAuthenticated || !currentUser) {
      setVoteMsg(MSG_LOGIN_TO_VOTE);
      setTimeout(() => setVoteMsg(''), 3000);
      return;
    }

    const result = await toggleReviewVote(
      reviewId,
      currentUser.id,
      voteType,
    );

    if (result.ok) {
      await refreshReviews();
      setVoteMsg('');
    } else if (result.reason === 'own_review') {
      setVoteMsg('No puedes votar tu propia reseña.');
      setTimeout(() => setVoteMsg(''), 3000);
    }
  };

  return (
    <section id="feedback" className="feedback-section">
      <div className="feedback-header">
        <h2>{MSG_FEEDBACK_TITLE}</h2>
        <p className="feedback-sub">{MSG_FEEDBACK_SUB}</p>
      </div>

      <div className="feedback-layout">
        <div className="feedback-form-panel glass">
          {isAuthenticated && currentUser ? (
            <>
              <h3>Publica tu reseña</h3>
              <p className="feedback-user-hint">
                Publicando como <strong>{currentUser.name}</strong>
              </p>
              {formMsg && (
                <p className="feedback-form-msg">{formMsg}</p>
              )}
              <form onSubmit={handleSubmit} className="feedback-form">
                <div className="stars" role="group" aria-label="Valoración">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={`star ${star <= (hover || rating) ? 'on' : ''}`}
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHover(star)}
                      onMouseLeave={() => setHover(0)}
                      aria-label={`${star} estrellas`}
                    >
                      ★
                    </button>
                  ))}
                </div>
                <div className="feedback-comment-field">
                  <label className="feedback-comment-label" htmlFor="review-comment">
                    {MSG_REVIEW_CHAR_LIMIT}
                  </label>
                  <textarea
                    id="review-comment"
                    placeholder="Cuéntanos sobre tu experiencia..."
                    value={comment}
                    onChange={(e) =>
                      setComment(
                        e.target.value.slice(0, MAX_REVIEW_LENGTH),
                      )
                    }
                    rows={3}
                    maxLength={MAX_REVIEW_LENGTH}
                    aria-describedby="review-char-count"
                  />
                  <p
                    id="review-char-count"
                    className={`review-char-count ${
                      comment.length >= MAX_REVIEW_LENGTH ? 'at-limit' : ''
                    }`}
                    aria-live="polite"
                  >
                    {MSG_REVIEW_CHAR_COUNT(
                      comment.length,
                      MAX_REVIEW_LENGTH,
                    )}
                  </p>
                </div>
                <button
                  type="submit"
                  className="btn-feedback"
                  disabled={!rating || isSubmitting}
                >
                  {isSubmitting ? 'Publicando…' : 'Publicar reseña'}
                </button>
              </form>
            </>
          ) : (
            <div className="feedback-login-prompt">
              <p>{MSG_LOGIN_TO_REVIEW}</p>
              <a href="#cuenta" className="btn-feedback-link">
                Ir a iniciar sesión
              </a>
            </div>
          )}
        </div>

        <div className="feedback-reviews-panel">
          <h3>Reseñas de la comunidad</h3>
          {voteMsg && <p className="feedback-vote-msg">{voteMsg}</p>}
          {loading ? (
            <p className="feedback-empty glass">{MSG_REVIEWS_LOADING}</p>
          ) : reviews.length === 0 ? (
            <p className="feedback-empty glass">{MSG_REVIEWS_EMPTY}</p>
          ) : (
            <ul className="reviews-list">
              {reviews.map((review) => (
                <li key={review.id}>
                  <ReviewCard
                    review={review}
                    currentUserId={currentUser?.id}
                    isAuthenticated={isAuthenticated}
                    onVote={handleVote}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
};

export default FeedbackSection;
