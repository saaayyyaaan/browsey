'use client';

import React, { useState } from 'react';
import { Link } from '../compat/router';
import { StarIcon, Heart, Chat, Check, Trash2 } from './Icons';

import { getInitialAvatar } from '../data/utils';

function formatDate(dateStr) {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch (e) {
    return dateStr;
  }
}

export default function ReviewCard({
  review,
  allReviews = [],
  user,
  userVotes = new Set(),
  siteOwnerId = null,
  onVoteHelpful,
  onPostReply,
  onDeleteReview,
  onRequireVerification,
  onRequireAuth,
  showWebsite = false
}) {
  if (!review) return null;
  const rating = Number(review.rating || 0);

  const [replying, setReplying] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);

  // Find nested replies to this review
  const childReplies = allReviews.filter(r => r.parentId === review.id);
  const isVoted = userVotes.has(review.id);
  const isOwner = (siteOwnerId && String(review.userId) === String(siteOwnerId)) || review.isOwner;
  const isAuthor = user && String(user.id) === String(review.userId);
  const isOwnReview = isAuthor;
  const isMainReview = !review.parentId;

  const handleVoteClick = () => {
    if (!user) {
      if (onRequireAuth) onRequireAuth();
      return;
    }
    if (isOwnReview) return; // Prevent voting on own review
    if (onVoteHelpful) onVoteHelpful(review.id);
  };

  const handleReplyClick = () => {
    if (!user) {
      if (onRequireAuth) onRequireAuth();
      return;
    }
    if (!user.isVerified) {
      if (onRequireVerification) onRequireVerification('reply to a review');
      return;
    }
    setReplying(!replying);
  };

  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteClick = async () => {
    if (isDeleting) return;
    if (onDeleteReview) {
      setIsDeleting(true);
      try {
        await onDeleteReview(review.id, isMainReview);
      } catch (err) {
        console.error('Failed to delete review:', err);
        setIsDeleting(false);
      }
    }
  };

  const [replyError, setReplyError] = useState(false);

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) {
      setReplyError(true);
      console.warn('[Browsey Validation] Mandatory field missing in Reply form: reply comment text is required.');
      return;
    }
    setSubmittingReply(true);
    try {
      if (onPostReply) {
        await onPostReply(review.id, replyText.trim());
      }
      setReplyText('');
      setReplyError(false);
      setReplying(false);
    } finally {
      setSubmittingReply(false);
    }
  };

  return (
    <div className="review-node">
      <article className="review-card" style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: 0, padding: '16px 20px', marginBottom: 6 }}>
        <div className="review-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
          <Link to={`/profile/${review.username || ''}`} style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: 'inherit' }}>
            <img src={review.userAvatar || getInitialAvatar(review.userName || review.username || 'U')} alt="" className="review-avatar" style={{ width: 34, height: 34, borderRadius: '50%', objectFit: 'cover' }} loading="lazy" />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <strong style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink)' }}>{review.userName || 'Anonymous User'}</strong>
                {isOwner ? (
                  <span style={{ width: 18, height: 18, borderRadius: '50%', background: 'var(--subtle)', color: 'var(--ink)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border)' }} title="Verified Domain Owner">
                    <Check size={10} />
                  </span>
                ) : review.isVerified ? (
                  <span style={{ width: 18, height: 18, borderRadius: '50%', background: 'var(--subtle)', color: 'var(--ink)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border)' }} title="Verified User">
                    <Check size={10} />
                  </span>
                ) : null}
              </div>
              <span className="review-date" style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                {review.username ? `@${review.username} • ` : ''}{formatDate(review.createdAt)}
              </span>
            </div>
          </Link>
          {rating > 0 && (
            <div className="review-stars" style={{ display: 'flex', gap: 2 }}>
              {Array.from({ length: 5 }, (_, i) => (
                <StarIcon key={i} size={13} filled={i < rating} style={{ color: i < rating ? '#f59e0b' : 'var(--border)' }} />
              ))}
            </div>
          )}
        </div>

        {showWebsite && review.websiteSlug && (
          <Link to={`/website/${review.websiteSlug}`} className="review-site-link" style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink)', textDecoration: 'none', display: 'inline-block', marginBottom: 6 }}>
            {review.websiteName || review.websiteSlug}
          </Link>
        )}

        {review.title && <h4 style={{ margin: '4px 0 4px', fontSize: 13.5, fontWeight: 600, color: 'var(--ink)' }}>{review.title}</h4>}
        {review.body && <p className="review-body-text">{review.body}</p>}

        <div className="review-foot" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button
            type="button"
            className={`helpful-btn review-action-btn ${isVoted ? 'voted' : ''}`}
            onClick={handleVoteClick}
            disabled={isOwnReview}
            title={isOwnReview ? "You cannot vote on your own review" : "Mark review as helpful"}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 12px',
              fontSize: 12,
              fontWeight: 500,
              background: isVoted ? 'rgba(225, 29, 72, 0.15)' : '#141414',
              color: isVoted ? '#fb7185' : isOwnReview ? '#666666' : '#cccccc',
              border: isVoted ? '1px solid rgba(225, 29, 72, 0.4)' : '1px solid #282828',
              borderRadius: 0,
              cursor: isOwnReview ? 'not-allowed' : 'pointer',
              opacity: isOwnReview ? 0.6 : 1,
              transition: 'all 0.15s ease'
            }}
          >
            <Heart size={12} filled={isVoted} style={{ color: isVoted ? '#fb7185' : 'currentColor' }} />
            <span>Helpful ({review.helpfulCount || 0})</span>
          </button>

          <button
            type="button"
            className="reply-btn review-action-btn"
            onClick={handleReplyClick}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 12px',
              fontSize: 12,
              fontWeight: 500,
              background: '#141414',
              color: '#cccccc',
              border: '1px solid #282828',
              borderRadius: 0,
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            <Chat size={12} />
            <span>Reply</span>
          </button>

          {isAuthor && (
            <button
              type="button"
              className="delete-reply-btn review-action-btn"
              onClick={handleDeleteClick}
              disabled={isDeleting}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '5px 12px',
                fontSize: 12,
                fontWeight: 500,
                background: '#141414',
                color: isDeleting ? '#666666' : '#cccccc',
                border: '1px solid #282828',
                borderRadius: 0,
                cursor: isDeleting ? 'not-allowed' : 'pointer',
                opacity: isDeleting ? 0.7 : 1,
                transition: 'all 0.15s ease'
              }}
              title={isMainReview ? "Delete review" : "Delete reply"}
            >
              {isDeleting ? (
                <>
                  <span className="auth-spinner" style={{ width: 11, height: 11, borderWidth: 1.5 }} />
                  <span>Deleting...</span>
                </>
              ) : (
                <>
                  <Trash2 size={12} />
                  <span>Delete</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Inline Reply Form */}
        {replying && (
          <form onSubmit={handleReplySubmit} className="review-reply-form" style={{ background: '#050505', border: '1px solid #181818', borderRadius: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 600 }}>REPLY COMMENT <span style={{ color: '#ef4444' }}>*</span></span>
              {replyError && <span style={{ color: '#ef4444', fontSize: 11, fontWeight: 500 }}>Please enter a comment reply</span>}
            </div>
            <textarea
              placeholder={`Replying to @${review.username || review.userName || 'user'}...`}
              value={replyText}
              onChange={e => { setReplyText(e.target.value); setReplyError(false); }}
              className="sp-textarea review-reply-textarea"
              rows={2}
              style={{
                border: replyError ? '1.5px solid #ef4444' : '1px solid #1e1e1e',
                background: '#0c0c0c',
                color: '#ffffff',
                borderRadius: 0,
                boxShadow: replyError ? '0 0 0 3px rgba(239, 68, 68, 0.15)' : 'none',
              }}
              autoFocus
            />
            <div className="review-reply-actions">
              <button
                type="button"
                className="outline-button"
                onClick={() => setReplying(false)}
                style={{ borderRadius: 0 }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="dark-button"
                disabled={submittingReply}
                style={{ borderRadius: 0 }}
              >
                {submittingReply ? 'Posting...' : 'Post Reply'}
              </button>
            </div>
          </form>
        )}
      </article>

      {/* Threaded Nested Replies Tree */}
      {childReplies.length > 0 && (
        <div className="review-children-tree" style={{ marginLeft: 16, paddingLeft: 14, borderLeft: '1.5px solid var(--border)', marginTop: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {childReplies.map(child => (
            <ReviewCard
              key={child.id}
              review={child}
              allReviews={allReviews}
              user={user}
              userVotes={userVotes}
              siteOwnerId={siteOwnerId}
              onVoteHelpful={onVoteHelpful}
              onPostReply={onPostReply}
              onDeleteReview={onDeleteReview}
              onRequireVerification={onRequireVerification}
              onRequireAuth={onRequireAuth}
              showWebsite={showWebsite}
            />
          ))}
        </div>
      )}
    </div>
  );
}
