'use client';

import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from '../compat/router';
import WebsiteCard from '../components/WebsiteCard';

import CollectionCard from '../components/CollectionCard';
import ReviewCard from '../components/ReviewCard';
import CustomSelect from '../components/CustomSelect';
import { Bookmark, Arrow, Eye, Globe, Lock, Edit3, Trash2, X, Share, ChevronLeft, Check } from '../components/Icons';
import * as api from '../api';
import { formatNumber } from '../data/utils';
import { useStore } from '../store';
import ShareModal from '../components/ShareModal';

// Feature toggle flag — set to true to re-enable view count metrics
const SHOW_VIEW_METRICS = false;

export default function CollectionDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, notify, requireVerification } = useStore();
  const [col, setCol] = useState(null);
  const [sites, setSites] = useState([]);
  const [similarCollections, setSimilarCollections] = useState([]);
  const [loading, setLoading] = useState(true);

  // Comments State
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentBody, setCommentBody] = useState('');
  const [commentTitle, setCommentTitle] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentSortBy, setCommentSortBy] = useState('helpful'); // 'helpful' | 'newest' | 'oldest'
  const [commentUserVotes, setCommentUserVotes] = useState(new Set());

  const [isBookmarked, setIsBookmarked] = useState(false);
  const [bookmarking, setBookmarking] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function loadCollection() {
      if (!col) setLoading(true);
      setErrorMsg(null);
      try {
        const cData = await api.getCollectionById(id);
        if (!cData) {
          if (isMounted) setErrorMsg('Collection not found');
          return;
        }
        if (isMounted) {
          setCol(cData);
          document.title = `${cData.title} — Curated Collection on Browsey`;

          const schemaId = 'dynamic-collection-jsonld';
          let script = document.getElementById(schemaId);
          if (!script) {
            script = document.createElement('script');
            script.id = schemaId;
            script.type = 'application/ld+json';
            document.head.appendChild(script);
          }

          const schemaData = {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "name": cData.title,
            "description": cData.description || "Curated collection of websites on Browsey",
            "url": window.location.href,
            "mainEntity": {
              "@type": "ItemList",
              "numberOfItems": (cData.websites || []).length,
              "itemListElement": (cData.websites || []).map((s, idx) => ({
                "@type": "ListItem",
                "position": idx + 1,
                "name": s.name,
                "url": s.url
              }))
            }
          };

          script.textContent = JSON.stringify(schemaData);

          if (cData.websites && cData.websites.length > 0) {
            setSites(cData.websites);
          }
          setLoading(false);
        }

        // Background enrichment for extra cover art/media
        if (cData.websiteSlugs && cData.websiteSlugs.length > 0) {
          Promise.all(cData.websiteSlugs.map(s => api.getWebsiteBySlug(s)))
            .then(loadedSites => {
              const valid = loadedSites.filter(Boolean);
              if (isMounted && valid.length > 0) setSites(valid);
            })
            .catch(() => {});
        }

        // Non-blocking background fetch for similar collections
        api.getPublicCollections(10).then(allCols => {
          if (isMounted) setSimilarCollections((allCols || []).filter(c => String(c.id) !== String(cData.id)).slice(0, 3));
        }).catch(() => {});

        if (user) {
          api.getCollectionBookmarkStatus(cData.id).then(res => {
            if (isMounted && res) setIsBookmarked(Boolean(res.bookmarked));
          }).catch(() => {});
        }
      } catch (err) {
        console.error('Failed to load collection:', err);
        if (isMounted) setErrorMsg(err.message || 'Failed to load collection');
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadCollection();
    return () => { isMounted = false; };
  }, [id, user?.id]);

  async function handleToggleVisibility() {
    if (!col) return;
    try {
      const updated = await api.updateCollection(col.id, { isPublic: !col.isPublic });
      setCol(prev => prev ? { ...prev, isPublic: updated.isPublic } : prev);
      notify(`Collection is now ${updated.isPublic ? 'Public' : 'Private'}`);
    } catch (err) {
      notify(err.message || 'Failed to update visibility');
    }
  }

  async function handleDeleteCollection() {
    if (!col || deleting) return;
    setDeleting(true);
    try {
      await api.deleteCollection(col.id);
      notify('Collection deleted');
      navigate('/collections');
    } catch (err) {
      notify(err.message || 'Failed to delete collection');
      setDeleting(false);
    }
  }

  // Load comments for collection
  useEffect(() => {
    let isMounted = true;
    if (id) {
      setCommentsLoading(true);
      api.getCollectionComments(id).then(cList => {
        if (isMounted) {
          setComments(cList || []);
          setCommentsLoading(false);
        }
      }).catch(() => {
        if (isMounted) setCommentsLoading(false);
      });
    }
    return () => { isMounted = false; };
  }, [id]);

  async function handleCommentSubmit(e) {
    e.preventDefault();
    if (!commentBody.trim()) return;
    if (!requireVerification('post a comment', () => handleCommentSubmit(e))) return;

    setSubmittingComment(true);
    try {
      const created = await api.createCollectionComment(id, {
        body: commentBody.trim(),
        title: commentTitle.trim(),
      });
      if (created) {
        setComments(prev => [created, ...prev]);
        setCommentBody('');
        setCommentTitle('');
        if (notify) notify('Comment posted!');
      }
    } catch (err) {
      console.error('Failed to post comment:', err);
      if (notify) notify(err.message || 'Failed to post comment');
    } finally {
      setSubmittingComment(false);
    }
  }

  async function handlePostReply(parentId, replyText) {
    if (!replyText.trim()) return;
    if (!requireVerification('reply to a comment')) return;

    try {
      const created = await api.createCollectionComment(id, {
        body: replyText.trim(),
        parentId,
      });
      if (created) {
        setComments(prev => [created, ...prev]);
        if (notify) notify('Reply posted!');
      }
    } catch (err) {
      console.error('Failed to post reply:', err);
      if (notify) notify(err.message || 'Failed to post reply');
    }
  }

  async function handleVoteHelpful(commentId) {
    if (!user) return;
    const isVoted = commentUserVotes.has(commentId);
    
    setComments(list => list.map(c => {
      if (c.id === commentId) {
        return {
          ...c,
          helpfulCount: isVoted ? Math.max(0, (c.helpfulCount || 1) - 1) : (c.helpfulCount || 0) + 1,
        };
      }
      return c;
    }));

    setCommentUserVotes(prev => {
      const next = new Set(prev);
      if (isVoted) next.delete(commentId);
      else next.add(commentId);
      return next;
    });

    try {
      await api.voteCollectionCommentHelpful(commentId);
    } catch (err) {
      console.error('Failed to vote comment:', err);
    }
  }

  async function handleDeleteComment(commentId) {
    try {
      await api.deleteCollectionComment(commentId);
      setComments(list => list.filter(c => c.id !== commentId && c.parentId !== commentId));
      if (notify) notify('Comment deleted');
    } catch (err) {
      console.error('Failed to delete comment:', err);
    }
  }

  const allMainComments = comments.filter(c => !c.parentId);
  const sortedMainComments = [...allMainComments].sort((a, b) => {
    if (commentSortBy === 'helpful') return (b.helpfulCount || 0) - (a.helpfulCount || 0);
    if (commentSortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
    if (commentSortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
    return 0;
  });

  async function handleToggleBookmark() {
    if (isCreator) {
      notify('You cannot save your own collection.');
      return;
    }
    if (!requireVerification('bookmark collections', handleToggleBookmark)) return;
    if (bookmarking || !col) return;
    setBookmarking(true);
    try {
      const res = await api.toggleCollectionBookmark(col.id);
      setIsBookmarked(res.bookmarked);
      setCol(prev => prev ? { ...prev, bookmarkCount: res.count } : prev);
    } catch (err) {
      notify(err.message || 'Failed to update bookmark');
    } finally {
      setBookmarking(false);
    }
  }

  function handleShare() {
    const url = window.location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => {
        setCopied(true);
        notify('Collection link copied to clipboard!');
        setTimeout(() => setCopied(false), 2000);
      }).catch(() => {
        notify('Failed to copy link');
      });
    } else {
      notify('Link: ' + url);
    }
  }

  if (loading) return (
    <div className="page-shell collection-detail-shell">
      <div className="skeleton-collection-banner" />
      <div className="site-grid">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton-card" style={{ height: 300 }}>
            <div className="skeleton-cover" />
            <div className="skeleton-body">
              <div className="skeleton-header">
                <div className="skeleton-avatar" />
                <div className="skeleton-title" />
              </div>
              <div className="skeleton-line" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  if (errorMsg || !col) return (
    <div className="page-shell collection-detail-shell">
      <div className="empty-state" style={{ padding: '60px 20px', textAlign: 'center' }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 10px', color: 'var(--ink)' }}>
          {errorMsg && errorMsg.toLowerCase().includes('private') ? 'This Collection is Private' : 'Collection Not Found'}
        </h2>
        <p style={{ fontSize: 14, color: 'var(--muted)', margin: '0 0 24px', maxWidth: 460, marginLeft: 'auto', marginRight: 'auto', lineHeight: 1.5 }}>
          {errorMsg && errorMsg.toLowerCase().includes('private')
            ? 'The owner of this collection has set it to private. Only the creator can view it.'
            : 'The collection you are looking for does not exist or has been removed.'}
        </p>
        <Link to="/collections" className="dark-button" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 22px', fontSize: 13 }}>
          Explore Collections <Arrow size={14} />
        </Link>
      </div>
    </div>
  );

  const creatorUsername = col.creatorUsername || '';
  const creatorName = col.creatorDisplayName || col.creatorName || 'Curator';
  const creatorAvatar = col.creatorAvatarUrl || col.creatorAvatar || '';
  const isCreator = Boolean(
    user && col && (user.id === col.creatorId || user.username === col.creatorUsername)
  );

  return (
    <div className="page-shell collection-detail-shell">
      {/* Back to Collections Link Above Cover Art */}
      <div style={{ marginBottom: 18 }}>
        <Link
          to="/collections"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            fontSize: 12.5,
            fontWeight: 600,
            color: 'var(--muted)',
            textDecoration: 'none',
            transition: 'color 0.15s ease'
          }}
          className="cd-back-link"
        >
          <ChevronLeft size={16} /> Back to Collections
        </Link>
      </div>

      {/* 3:1 Widescreen Cover Banner */}
      {(col.coverImageUrl || col.coverImage) && (
        <div
          style={{
            width: '100%',
            aspectRatio: '3 / 1',
            maxHeight: 380,
            borderRadius: 0,
            overflow: 'hidden',
            border: '1px solid var(--border)',
            background: 'var(--card-bg)',
            marginBottom: 28,
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <img src={col.coverImageUrl || col.coverImage} alt={col.title} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', borderRadius: 0 }} />
        </div>
      )}

      {/* Header Info Block */}
      <div style={{ paddingBottom: 28, borderBottom: '1px solid var(--border)' }}>
        <div className="cd-header-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ flex: 1, minWidth: 260 }}>
            <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)', display: 'block', marginBottom: 4 }}>
              CURATED COLLECTION
            </span>
            <h1 className="cd-title" style={{ fontFamily: 'var(--serif)', fontSize: 38, fontWeight: 400, color: 'var(--ink)', margin: '4px 0 10px', lineHeight: 1.15 }}>
              {col.title}
            </h1>
            {col.description && (
              <p style={{ fontSize: 15, color: 'var(--muted)', lineHeight: 1.6, margin: '0 0 16px', maxWidth: 740 }}>
                {col.description}
              </p>
            )}

            {/* Tags Pills (Preserved Rounded Corners) */}
            {Array.isArray(col.tags) && col.tags.length > 0 && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 18 }}>
                {col.tags.map((tag, idx) => (
                  <Link
                    key={idx}
                    to={`/collections?tag=${encodeURIComponent(tag.replace(/^#/, ''))}`}
                    style={{
                      fontSize: 12,
                      fontWeight: 500,
                      padding: '3px 12px',
                      borderRadius: 16,
                      background: 'var(--subtle)',
                      border: '1px solid var(--border)',
                      color: 'var(--ink)',
                      textDecoration: 'none',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    #{tag.replace(/^#/, '')}
                  </Link>
                ))}
              </div>
            )}

            {/* Creator Byline & Metadata Row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', fontSize: 13, marginTop: 4 }}>
              {creatorUsername ? (
                <Link to={`/profile/${creatorUsername}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none', color: 'var(--ink)', fontWeight: 600, marginRight: 4 }}>
                  {creatorAvatar && <img src={creatorAvatar} alt="" style={{ width: 24, height: 24, borderRadius: '50%', objectFit: 'cover' }} />}
                  <span>{creatorName}</span>
                  {col.creatorVerified && <span style={{ fontSize: 11, color: '#10b981' }}>✓</span>}
                  <span style={{ fontWeight: 400, color: 'var(--muted)', fontSize: 12 }}>@{creatorUsername}</span>
                </Link>
              ) : (
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--ink)', fontWeight: 600, marginRight: 4 }}>
                  {creatorAvatar && <img src={creatorAvatar} alt="" style={{ width: 24, height: 24, borderRadius: '50%', objectFit: 'cover' }} />}
                  <span>{creatorName}</span>
                </div>
              )}

              <div className="cd-stat-pill">
                <Globe size={13} style={{ opacity: 0.75 }} />
                <span><b>{sites.length}</b> {sites.length === 1 ? 'website' : 'websites'}</span>
              </div>

              <div className="cd-stat-pill">
                <Bookmark size={13} style={{ opacity: 0.75 }} />
                <span><b>{formatNumber(col.bookmarkCount || 0)}</b> saves</span>
              </div>

              {SHOW_VIEW_METRICS && (
                <div className="cd-stat-pill">
                  <Eye size={13} style={{ opacity: 0.75 }} />
                  <span><b>{formatNumber(col.viewCount || 0)}</b> views</span>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons Row (Sharp Edges) */}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginTop: 4 }}>
            {!isCreator && (
              <button
                type="button"
                onClick={handleToggleBookmark}
                disabled={bookmarking}
                style={{
                  height: 36,
                  padding: '0 18px',
                  borderRadius: 0,
                  fontSize: 12.5,
                  fontWeight: 500,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  background: isBookmarked ? 'var(--ink)' : 'var(--card-bg)',
                  color: isBookmarked ? 'var(--paper)' : 'var(--ink)',
                  border: isBookmarked ? '1px solid var(--ink)' : '1px solid var(--border)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <Bookmark size={13} filled={isBookmarked} />
                {isBookmarked ? 'Saved' : 'Save'} ({formatNumber(col.bookmarkCount || 0)})
              </button>
            )}

            <button
              type="button"
              onClick={() => setShareModalOpen(true)}
              style={{
                height: 36,
                padding: '0 16px',
                borderRadius: 0,
                fontSize: 12.5,
                fontWeight: 500,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: 'var(--card-bg)',
                color: 'var(--ink)',
                border: '1px solid var(--border)',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              title="Share collection link"
            >
              <Share size={13} />
              <span>Share</span>
            </button>

            {isCreator && (
              <>
                <button
                  type="button"
                  onClick={handleToggleVisibility}
                  style={{
                    height: 36,
                    padding: '0 16px',
                    borderRadius: 0,
                    fontSize: 12.5,
                    fontWeight: 500,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    background: 'var(--card-bg)',
                    color: 'var(--ink)',
                    border: '1px solid var(--border)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                  title={col.isPublic ? 'Collection is public. Click to make private.' : 'Collection is private. Click to make public.'}
                >
                  {col.isPublic ? <Globe size={13} /> : <Lock size={13} />}
                  <span>{col.isPublic ? 'Public' : 'Private'}</span>
                </button>

                <Link
                  to={`/collections/${col.id}/edit`}
                  className="dark-button"
                  style={{
                    height: 36,
                    padding: '0 18px',
                    borderRadius: 0,
                    fontSize: 12.5,
                    fontWeight: 600,
                    textDecoration: 'none'
                  }}
                >
                  <Edit3 size={13} /> Edit
                </Link>

                <button
                  type="button"
                  onClick={() => setDeleteModalOpen(true)}
                  style={{
                    height: 36,
                    padding: '0 16px',
                    borderRadius: 0,
                    fontSize: 12.5,
                    fontWeight: 500,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    background: 'rgba(225, 29, 72, 0.06)',
                    color: '#e11d48',
                    border: '1px solid rgba(225, 29, 72, 0.2)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                  title="Delete this collection"
                >
                  <Trash2 size={13} /> Delete
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Sites Section */}
      <div style={{ marginTop: 36 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)' }}>
            CURATED WEBSITES ({sites.length})
          </span>
        </div>

        {sites.length > 0 ? (
          <div className="cd-websites-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 22 }}>
            {sites.map(s => <WebsiteCard key={s.slug || s.id} site={s} />)}
          </div>
        ) : col?.websiteSlugs?.length > 0 ? (
          <div className="cd-websites-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 22 }}>
            {Array.from({ length: col.websiteSlugs.length || 3 }).map((_, i) => (
              <div key={i} className="skeleton-card" style={{ height: 280 }}>
                <div className="skeleton-cover" style={{ height: 150 }} />
                <div className="skeleton-body">
                  <div className="skeleton-header">
                    <div className="skeleton-avatar" />
                    <div className="skeleton-title" />
                  </div>
                  <div className="skeleton-line" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state" style={{ padding: '48px 20px', textAlign: 'center', background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: 20 }}>
            <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>No websites listed in this collection yet.</p>
          </div>
        )}
      </div>

      {/* Comments Section */}
      <div className="content-section" style={{ marginTop: 56, paddingTop: 40, borderTop: '1px solid var(--border)' }}>
        <div className="cd-comments-header">
          <div>
            <span className="section-kicker" style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)', display: 'block', marginBottom: 4 }}>
              DISCUSSION ({comments.length})
            </span>
            <h2 style={{ fontFamily: 'var(--serif)', fontWeight: 400, margin: 0, color: 'var(--ink)', lineHeight: 1.15 }}>
              <em>Comments.</em>
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>Sort by:</span>
            <div style={{ width: 150 }}>
              <CustomSelect
                value={commentSortBy}
                onChange={setCommentSortBy}
                options={[
                  { value: 'helpful', label: 'Most Helpful' },
                  { value: 'newest', label: 'Newest' },
                  { value: 'oldest', label: 'Oldest' },
                ]}
                height="34px"
                fontSize="12px"
              />
            </div>
          </div>
        </div>

        {/* Comment Submission Form */}
        {!user ? (
          <div className="comment-form-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <span style={{ fontSize: 13, color: 'var(--ink)', fontWeight: 500 }}>Sign in to join the discussion on this collection.</span>
            <button type="button" onClick={() => navigate('/login')} className="dark-button" style={{ padding: '6px 16px', fontSize: 12, borderRadius: 18 }}>
              Sign In
            </button>
          </div>
        ) : !user.isVerified ? (
          <div className="comment-form-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <span style={{ fontSize: 13, color: 'var(--ink)', fontWeight: 500 }}>Email verification is required to post comments.</span>
            <button type="button" onClick={() => requireVerification('post a comment')} className="dark-button" style={{ padding: '6px 16px', fontSize: 12, borderRadius: 18 }}>
              Verify Email
            </button>
          </div>
        ) : (
          <form onSubmit={handleCommentSubmit} className="comment-form-card">
            <h3>Leave a comment</h3>
            <textarea
              placeholder="What do you think of this collection? Share your thoughts..."
              value={commentBody}
              onChange={e => setCommentBody(e.target.value)}
              className="sp-textarea"
              rows={3}
              style={{ marginBottom: 12, width: '100%', borderRadius: 10, background: 'var(--card-bg)', border: '1px solid var(--border)', color: 'var(--ink)', padding: '10px 12px', fontSize: 13 }}
              required
            />
            <button type="submit" className="dark-button comment-submit-btn" disabled={submittingComment}>
              {submittingComment ? 'Posting...' : 'Post Comment'}
            </button>
          </form>
        )}

        {/* Comments List & Tree */}
        <div className="comments-list" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {commentsLoading ? (
            Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="skeleton-card" style={{ padding: '20px', borderRadius: 14, minHeight: 110, background: 'var(--card-bg)', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
                  <div className="skeleton-avatar" style={{ width: 34, height: 34, borderRadius: '50%' }} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div className="skeleton-title" style={{ width: 120, height: 14 }} />
                    <div className="skeleton-line" style={{ width: 80, height: 10 }} />
                  </div>
                </div>
                <div className="skeleton-line" style={{ width: '90%', height: 12, marginBottom: 6 }} />
                <div className="skeleton-line" style={{ width: '60%', height: 12 }} />
              </div>
            ))
          ) : sortedMainComments.length > 0 ? (
            sortedMainComments.map(cItem => (
              <ReviewCard
                key={cItem.id}
                review={cItem}
                allReviews={comments}
                user={user}
                userVotes={commentUserVotes}
                siteOwnerId={col?.creatorId}
                onVoteHelpful={handleVoteHelpful}
                onPostReply={handlePostReply}
                onDeleteReview={handleDeleteComment}
                onRequireVerification={(intent) => requireVerification(intent)}
                onRequireAuth={() => navigate('/login')}
              />
            ))
          ) : (
            <div className="empty-state" style={{ padding: 32, textAlign: 'center', background: 'var(--card-bg)', borderRadius: 16, border: '1px solid var(--border)' }}>
              <p style={{ margin: 0, color: 'var(--muted)', fontSize: 13 }}>
                No comments yet. Be the first to comment on this collection!
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Similar Collections Section */}
      {similarCollections.length > 0 && (
        <div className="content-section" style={{ marginTop: 56, paddingTop: 40, borderTop: '1px solid var(--border)' }}>
          <div className="section-heading" style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <span className="section-kicker" style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)', display: 'block', marginBottom: 4 }}>
                06 / MORE TRAILS TO FOLLOW
              </span>
              <h2 style={{ fontFamily: 'var(--serif)', fontSize: 32, fontWeight: 400, margin: 0, color: 'var(--ink)', lineHeight: 1.15 }}>
                Similar <em>collections.</em>
              </h2>
            </div>
            <Link to="/collections" className="text-link" style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span>All collections</span> <Arrow size={12} />
            </Link>
          </div>
          <div className="cd-similar-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 22 }}>
            {similarCollections.map(sim => (
              <CollectionCard key={sim.id} collection={sim} />
            ))}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div className="modal-backdrop" onClick={() => setDeleteModalOpen(false)}>
          <div
            className="modal-content claim-modal"
            onClick={e => e.stopPropagation()}
            style={{ maxWidth: 400, borderRadius: 20, padding: 24 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>Delete Collection</h3>
              <button type="button" onClick={() => setDeleteModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer' }}>
                <X size={16} />
              </button>
            </div>
            <p style={{ fontSize: 13.5, color: 'var(--muted)', margin: '0 0 20px', lineHeight: 1.5 }}>
              Are you sure you want to delete <b>"{col?.title}"</b>? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="outline-button"
                onClick={() => setDeleteModalOpen(false)}
                style={{ height: 34, padding: '0 16px', borderRadius: 18, fontSize: 12.5 }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteCollection}
                disabled={deleting}
                style={{
                  height: 34,
                  padding: '0 18px',
                  borderRadius: 18,
                  fontSize: 12.5,
                  fontWeight: 600,
                  background: '#e11d48',
                  color: '#ffffff',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                {deleting ? 'Deleting...' : 'Delete Collection'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Share Collection Modal */}
      {col && (
        <ShareModal
          isOpen={shareModalOpen}
          onClose={() => setShareModalOpen(false)}
          title={`Share ${col.title}`}
          subtitle="Spread the word about this curated collection on Browsey."
          text={`Check out "${col.title}" on Browsey — ${col.description || 'A curated website collection.'}`}
        />
      )}
    </div>
  );
}
