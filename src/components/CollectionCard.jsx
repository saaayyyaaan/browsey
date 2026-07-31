'use client';

import React, { useState, useEffect } from 'react';
import { Link } from '../compat/router';
import { Bookmark, Edit3, Trash2, Globe, Lock } from './Icons';
import { formatNumber } from '../data/utils';
import { useStore } from '../store';
import * as api from '../api';

export default function CollectionCard({ collection, isMyCollection, onEdit, onDelete }) {
  if (!collection) return null;

  const { user, requireVerification } = useStore();
  const [saved, setSaved] = useState(Boolean(collection.isBookmarked || collection.bookmarked));
  const [bookmarkCount, setBookmarkCount] = useState(collection.bookmarkCount || 0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSaved(Boolean(collection.isBookmarked || collection.bookmarked));
    setBookmarkCount(collection.bookmarkCount || 0);
  }, [collection.isBookmarked, collection.bookmarked, collection.bookmarkCount]);

  async function handleSaveClick(e) {
    e.preventDefault();
    e.stopPropagation();
    if (saving) return;

    const canProceed = requireVerification('save collection', async () => {
      await performSave();
    });
    if (canProceed) {
      await performSave();
    }
  }

  async function performSave() {
    setSaving(true);
    const nextState = !saved;
    setSaved(nextState);
    setBookmarkCount(prev => nextState ? prev + 1 : Math.max(0, prev - 1));

    try {
      const res = await api.toggleCollectionBookmark(collection.id);
      if (res) {
        // Server returns { bookmarked, count } — reconcile with server truth
        const count = typeof res.count === 'number' ? res.count : res.bookmarkCount;
        const isSaved = typeof res.bookmarked === 'boolean' ? res.bookmarked : res.isBookmarked;
        if (typeof count === 'number') setBookmarkCount(count);
        if (typeof isSaved === 'boolean') setSaved(isSaved);
      }
    } catch (err) {
      console.error('Failed to toggle collection bookmark:', err);
      // Revert on error
      setSaved(!nextState);
      setBookmarkCount(prev => !nextState ? prev + 1 : Math.max(0, prev - 1));
    } finally {
      setSaving(false);
    }
  }

  const siteCount = Array.isArray(collection.websiteSlugs)
    ? collection.websiteSlugs.length
    : (collection.itemCount || collection.websiteCount || 0);
  const cover = collection.coverImageUrl || collection.coverImage || '';
  const creatorName = collection.creatorDisplayName || collection.creatorName || collection.creator?.displayName || 'Curator';
  const isPublic = collection.isPublic !== false;

  return (
    <div
      style={{
        background: 'var(--card-bg)',
        border: '1px solid var(--border)',
        borderRadius: 0,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        transition: 'all 0.2s ease',
        boxShadow: 'var(--shadow-sm)',
        position: 'relative'
      }}
      className="collection-card-wrapper"
    >
      <Link
        to={`/collections/${collection.id}`}
        style={{ textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', height: '100%' }}
      >
        {/* Cover visual banner (145px height with subtle border) */}
        <div
          className="cc-cover-banner"
          style={{
            height: 145,
            width: '100%',
            position: 'relative',
            overflow: 'hidden',
            background: cover ? 'none' : 'var(--subtle)',
            borderBottom: '1px solid var(--border)',
            borderRadius: 0
          }}
        >
          {cover ? (
            <img
              src={cover}
              alt={collection.title}
              loading="lazy"
              style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease', borderRadius: 0 }}
              className="collection-cover-img"
            />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)', fontFamily: 'var(--serif)', fontSize: 36, opacity: 0.4 }}>
              {collection.title?.charAt(0) || '★'}
            </div>
          )}

          {/* Privacy badge if user's collection */}
          {isMyCollection && (
            <span
              style={{
                position: 'absolute',
                top: 10,
                left: 10,
                fontSize: 10.5,
                fontWeight: 600,
                padding: '3px 9px',
                borderRadius: 0,
                background: isPublic ? 'rgba(16, 185, 129, 0.9)' : 'rgba(0, 0, 0, 0.75)',
                color: '#fff',
                backdropFilter: 'blur(4px)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4
              }}
            >
              {isPublic ? <Globe size={10} /> : <Lock size={10} />}
              {isPublic ? 'Public' : 'Private'}
            </span>
          )}

          {/* Top Right Save Collection Option Button & Count */}
          <div className="card-top-actions" style={{ position: 'absolute', top: 10, right: 10, zIndex: 5 }} onClick={e => e.stopPropagation()}>
            <button
              type="button"
              className={`card-action-btn ${saved ? 'active-save' : ''}`}
              onClick={handleSaveClick}
              title={saved ? 'Unsave collection' : 'Save collection'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '0 10px',
                width: 'auto',
                height: 30,
                borderRadius: 0,
                fontSize: 11.5,
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              <Bookmark size={12} filled={saved} style={{ color: 'var(--ink)' }} />
              <span>{formatNumber(bookmarkCount)}</span>
            </button>
          </div>
        </div>

        {/* Card Body */}
        <div className="cc-card-body" style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', flex: 1 }}>
          <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)', display: 'block', marginBottom: 4 }}>
            CURATED COLLECTION
          </span>
          <h3 style={{ fontFamily: 'var(--serif)', fontSize: 21, fontWeight: 400, color: 'var(--ink)', margin: '0 0 6px', lineHeight: 1.25 }}>
            {collection.title}
          </h3>
          {collection.description && (
            <p style={{ fontSize: 12.5, color: 'var(--muted)', margin: '0 0 12px', lineHeight: 1.45, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', flex: 1 }}>
              {collection.description}
            </p>
          )}

          {/* Footer Metadata Row */}
          <div className="cc-card-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, marginTop: 'auto', borderTop: '1px solid var(--border)', fontSize: 12, color: 'var(--muted)' }}>
            <span style={{ fontWeight: 600, color: 'var(--ink)' }}>{creatorName}</span>
            <span className="cc-website-count-tag" style={{ marginRight: isMyCollection ? 64 : 0 }}>
              <Globe size={11} style={{ opacity: 0.85, flexShrink: 0 }} />
              <span>{siteCount} {siteCount === 1 ? 'website' : 'websites'}</span>
            </span>
          </div>
        </div>
      </Link>

      {/* Action buttons overlay for My Collections */}
      {isMyCollection && (onEdit || onDelete) && (
        <div
          style={{
            position: 'absolute',
            bottom: 10,
            right: 12,
            display: 'flex',
            gap: 6,
            zIndex: 3
          }}
        >
          {onEdit && (
            <button
              type="button"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); onEdit(collection.id); }}
              style={{
                width: 28,
                height: 28,
                borderRadius: 0,
                background: 'var(--card-bg)',
                color: 'var(--ink)',
                border: '1px solid var(--border)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: 'var(--shadow-sm)'
              }}
              title="Edit collection"
            >
              <Edit3 size={13} />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDelete(e, collection); }}
              style={{
                width: 28,
                height: 28,
                borderRadius: 0,
                background: 'var(--card-bg)',
                color: '#ef4444',
                border: '1px solid var(--border)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: 'var(--shadow-sm)'
              }}
              title="Delete collection"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
