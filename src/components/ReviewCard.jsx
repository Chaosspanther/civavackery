import React from 'react';
import {
  MSG_LIKE,
  MSG_DISLIKE,
  MSG_OWN_REVIEW_VOTE,
} from '../constants/feedback';
import { getUserVoteOnReview } from '../utils/feedbackStorage';

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('es-CL', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

const ReviewCard = ({
  review,
  currentUserId,
  isAuthenticated,
  onVote,
}) => {
  const userVote = getUserVoteOnReview(review, currentUserId);
  const isOwn = review.userId === currentUserId;
  const likeCount = review.likes?.length ?? 0;
  const dislikeCount = review.dislikes?.length ?? 0;

  const handleVote = (type) => {
    if (!isAuthenticated) return;
    if (isOwn) return;
    onVote(review.id, type);
  };

  return (
    <article className="review-card glass">
      <header className="review-header">
        <div className="review-author">
          <strong>{review.userName}</strong>
          <span className="review-stars" aria-label={`${review.rating} estrellas`}>
            {'★'.repeat(review.rating)}
            {'☆'.repeat(5 - review.rating)}
          </span>
        </div>
        <time className="review-date" dateTime={review.createdAt}>
          {formatDate(review.updatedAt || review.createdAt)}
        </time>
      </header>
      {review.comment && (
        <p className="review-comment">{review.comment}</p>
      )}
      <footer className="review-votes">
        <button
          type="button"
          className={`vote-btn like ${userVote === 'like' ? 'active' : ''}`}
          onClick={() => handleVote('like')}
          disabled={!isAuthenticated || isOwn}
          title={isOwn ? MSG_OWN_REVIEW_VOTE : MSG_LIKE}
          aria-pressed={userVote === 'like'}
        >
          <span aria-hidden="true">👍</span> {MSG_LIKE} ({likeCount})
        </button>
        <button
          type="button"
          className={`vote-btn dislike ${userVote === 'dislike' ? 'active' : ''}`}
          onClick={() => handleVote('dislike')}
          disabled={!isAuthenticated || isOwn}
          title={isOwn ? MSG_OWN_REVIEW_VOTE : MSG_DISLIKE}
          aria-pressed={userVote === 'dislike'}
        >
          <span aria-hidden="true">👎</span> {MSG_DISLIKE} ({dislikeCount})
        </button>
      </footer>
    </article>
  );
};

export default ReviewCard;
