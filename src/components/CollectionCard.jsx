import React from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Edit3, Trash2, Globe, Lock } from './Icons';
import { formatNumber } from '../data/utils';

export default function CollectionCard({ collection, isMyCollection, onEdit, onDelete }) {
  if (!collection) return null;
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
        borderRadius: 20,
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
            borderBottom: '1px solid var(--border)'
          }}
        >
          {cover ? (
            <img
              src={cover}
              alt={collection.title}
              loading="lazy"
              style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }}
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
                borderRadius: 14,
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

          {/* Bookmark count pill */}
          <span
            style={{
              position: 'absolute',
              top: 10,
              right: 10,
              fontSize: 11,
              fontWeight: 600,
              padding: '3px 9px',
              borderRadius: 14,
              background: 'rgba(0, 0, 0, 0.65)',
              color: '#fff',
              backdropFilter: 'blur(4px)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4
            }}
          >
            <Bookmark size={11} /> {formatNumber(collection.bookmarkCount || 0)}
          </span>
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
            <span style={{ padding: '2px 8px', borderRadius: 12, background: 'var(--subtle)', border: '1px solid var(--border)', fontSize: 11, color: 'var(--ink)', fontWeight: 500, marginRight: isMyCollection ? 64 : 0 }}>
              {siteCount} {siteCount === 1 ? 'website' : 'websites'}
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
                borderRadius: '50%',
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
                borderRadius: '50%',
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
