import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Heart, StarIcon, ArrowUp, CategoryIcon, Tag } from './Icons';
import { useStore } from '../store';
import { formatNumber, pricingLabels } from '../data/utils';

export default function WebsiteCard({ site }) {
  const { toggleBookmark, isBookmarked, toggleWebsiteLike, isLiked } = useStore();
  const [imgError, setImgError] = useState(false);

  if (!site) return null;

  const siteKey = site.id || site.slug;
  const saved = isBookmarked(site.slug) || isBookmarked(site.id);
  const userLiked = isLiked(site.id) || isLiked(site.slug);
  
  const [likeCount, setLikeCount] = useState(site.likeCount || 0);
  const [isLiking, setIsLiking] = useState(false);

  // Keep the like count in sync when fresh site data arrives from the server
  React.useEffect(() => {
    setLikeCount(site.likeCount || 0);
  }, [site.likeCount]);

  const [coverError, setCoverError] = useState(false);

  // Reset cover error when image or URL prop changes
  React.useEffect(() => {
    setCoverError(false);
  }, [site.coverImage, site.imageUrl, site.url, site.slug]);

  const categoriesList = Array.isArray(site.categories) ? site.categories : [];
  const ratingValue = Number(site.ratingAvg ?? site.rating ?? 0);
  const markText = site.mark || site.name?.charAt(0) || '★';

  // Helper to generate a live website screenshot preview fallback URL
  const getAutoScreenshot = (urlStr) => {
    if (!urlStr) return '';
    try {
      let raw = String(urlStr).trim().toLowerCase();
      if (!/^https?:\/\//i.test(raw)) raw = 'https://' + raw;
      const host = new URL(raw).hostname.replace(/^www\./, '');
      if (host && host.includes('.')) {
        return `https://s0.wp.com/mshots/v1/${encodeURIComponent('https://' + host)}?w=800&h=500`;
      }
    } catch (e) {}
    return '';
  };

  const explicitImage = site.coverImage || site.imageUrl || site.screenshotUrl || (Array.isArray(site.screenshots) && site.screenshots[0]) || '';
  const autoScreenshot = getAutoScreenshot(site.url || site.slug);
  const previewImage = (!coverError && explicitImage) ? explicitImage : autoScreenshot;

  // Extract website favicon / logo URL with domain fallback
  const getLogo = () => {
    if (site.favicon && site.favicon !== 'null') return site.favicon;
    if (site.logoUrl && site.logoUrl !== 'null') return site.logoUrl;
    if (site.logo && site.logo !== 'null') return site.logo;

    if (site.url) {
      try {
        let raw = String(site.url).trim().toLowerCase();
        if (!/^https?:\/\//i.test(raw)) raw = 'https://' + raw;
        const host = new URL(raw).hostname.replace(/^www\./, '');
        if (host) return `https://www.google.com/s2/favicons?domain=${host}&sz=128`;
      } catch (e) {}
    }
    if (site.slug) {
      const cleanSlug = String(site.slug).replace(/-[0-9]+$/, '');
      return `https://www.google.com/s2/favicons?domain=${cleanSlug}.com&sz=128`;
    }
    return '';
  };

  const [logoUrlSrc, setLogoUrlSrc] = useState(getLogo());

  React.useEffect(() => {
    setLogoUrlSrc(getLogo());
  }, [site.favicon, site.logoUrl, site.logo, site.url, site.slug]);

  function handleLogoError() {
    let domain = '';
    if (site.url) {
      try {
        let raw = String(site.url).trim().toLowerCase();
        if (!/^https?:\/\//i.test(raw)) raw = 'https://' + raw;
        domain = new URL(raw).hostname.replace(/^www\./, '');
      } catch (e) {}
    } else if (site.slug) {
      domain = String(site.slug).replace(/-[0-9]+$/, '') + '.com';
    }
    const fallback = domain ? `https://www.google.com/s2/favicons?domain=${domain}&sz=128` : '';
    if (fallback && logoUrlSrc !== fallback) {
      setLogoUrlSrc(fallback);
    } else {
      setImgError(true);
    }
  }

  async function handleLikeClick(e) {
    e.preventDefault();
    e.stopPropagation();
    if (isLiking) return;
    setIsLiking(true);

    const prevLiked = userLiked;
    const prevCount = likeCount;
    
    // Optimistic UI update
    setLikeCount(prevLiked ? Math.max(0, prevCount - 1) : prevCount + 1);

    const res = await toggleWebsiteLike(siteKey, site.slug || null);
    if (res && typeof res.likeCount === 'number') {
      setLikeCount(res.likeCount);
    } else if (!res) {
      // Revert if cancelled/failed
      setLikeCount(prevCount);
    }
    setIsLiking(false);
  }

  function handleSaveClick(e) {
    e.preventDefault();
    e.stopPropagation();
    toggleBookmark(site.slug || site.id, site.id || null);
  }

  return (
    <article className="site-card-editorial">
      <Link to={`/website/${site.slug}`} className="site-visual-link" style={{ textDecoration: 'none', color: 'inherit' }}>
        {/* Cover Preview Image Container */}
        <div className="site-visual-wrap">
          {previewImage ? (
            <img
              src={previewImage}
              alt={site.name}
              loading="lazy"
              className="site-cover-img"
              onError={() => {
                if (!coverError && explicitImage) {
                  setCoverError(true);
                }
              }}
            />
          ) : (
            <div className="site-cover-fallback">
              <div className="fallback-mark">{markText}</div>
              <div className="fallback-name">{site.name}</div>
            </div>
          )}

          {site.isSponsored && (
            <div className="sponsored-editorial-badge">
              sponsored
            </div>
          )}

          {/* Hover Overlay */}
          <div className="site-visual-overlay">
            <span className="visit-pill">
              View Profile <ArrowUp size={11} />
            </span>
          </div>

          {/* Top Quick Actions (Save & Like overlay) */}
          <div className="card-top-actions" onClick={e => e.stopPropagation()}>
            <button
              type="button"
              className={`card-action-btn ${saved ? 'active-save' : ''}`}
              onClick={handleSaveClick}
              title={saved ? 'Remove bookmark' : 'Save website'}
            >
              <Bookmark size={13} filled={saved} />
            </button>
            <button
              type="button"
              className={`card-action-btn ${userLiked ? 'active-heart' : ''}`}
              onClick={handleLikeClick}
              title={userLiked ? 'Unlike' : 'Like website'}
            >
              <Heart size={13} filled={userLiked} style={{ color: '#ef4444' }} />
            </button>
          </div>
        </div>

        {/* Card Content Info */}
        <div className="site-info-editorial">
          <div className="site-title-header">
            <div className="site-mark-wrap">
              {logoUrlSrc && !imgError ? (
                <img
                  src={logoUrlSrc}
                  alt={site.name}
                  className="site-mark-img"
                  onError={handleLogoError}
                />
              ) : (
                <span className="site-mark-badge">{markText}</span>
              )}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h3 className="site-title-serif">{site.name}</h3>
              <p className="site-tagline-text">{site.tagline || 'A remarkable web experience.'}</p>
            </div>
          </div>

          {/* Tags & Pricing */}
          <div className="site-tags-row">
            {categoriesList.slice(0, 2).map((c, idx) => {
              const rawStr = typeof c === 'string' ? c : (c?.name || c?.slug || 'tools');
              const catLabel = String(rawStr).replace(/-/g, ' ');
              const catKey = typeof c === 'string' ? c : (c?.slug || c?.id || idx);
              return (
                <span key={catKey} className="site-tag-chip">
                  <CategoryIcon category={c} size={12} style={{ opacity: 0.85, flexShrink: 0 }} />
                  <span>{catLabel}</span>
                </span>
              );
            })}
            <span className="site-tag-chip pricing">
              <Tag size={11} style={{ opacity: 0.85, flexShrink: 0 }} />
              <span>{typeof site.pricing === 'string' ? (pricingLabels[site.pricing] || site.pricing) : 'Free'}</span>
            </span>
          </div>

          {/* Meta Bar (Ratings, Likes, Bookmarks) */}
          <div className="site-meta-row">
            <span className="meta-item rating">
              <StarIcon size={12} filled style={{ color: 'var(--ink)' }} />
              <b>{ratingValue.toFixed(1)}</b>
              <small>({site.reviewCount || 0})</small>
            </span>

            <div className="meta-right-stats">
              <span className={`meta-stat-pill ${userLiked ? 'liked' : ''}`} onClick={handleLikeClick} title="Total Likes">
                <Heart size={11} filled={userLiked} style={{ color: '#ef4444' }} /> {formatNumber(likeCount)}
              </span>
              <span className={`meta-stat-pill ${saved ? 'saved' : ''}`} onClick={handleSaveClick} title="Total Saves">
                <Bookmark size={11} filled={saved} style={{ color: 'var(--ink)' }} /> {formatNumber(site.bookmarkCount || 0)}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}
