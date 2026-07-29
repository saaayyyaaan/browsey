import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import WebsiteCard from '../components/WebsiteCard';
import ReviewCard from '../components/ReviewCard';
import CollectionCard from '../components/CollectionCard';
import RatingStars from '../components/RatingStars';
import { Bookmark, Heart, Arrow, ArrowUp, StarIcon, Share, Eye, Calendar, Building, User, Tag, Globe, Spark, Check, X, Edit3, Upload, Image as ImageIcon, Copy, Plus, ChevronLeft, ChevronRight, Trash2, CategoryIcon } from '../components/Icons';
import { useStore } from '../store';
import * as api from '../api';
import { formatNumber, pricingLabels, getInitialAvatar } from '../data/utils';
import ImageCropModal from '../components/ImageCropModal';
import CustomSelect from '../components/CustomSelect';
import UnsavedChangesModal from '../components/UnsavedChangesModal';
import { useUnsavedChanges } from '../hooks/useUnsavedChanges';
import ShareModal from '../components/ShareModal';

// Helper for rendering social platform icons
function SocialIcon({ platform, size = 15 }) {
  const p = (platform || '').toLowerCase();
  if (p === 'github') {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>;
  }
  if (p === 'instagram') {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#E4405F" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>;
  }
  if (p === 'x' || p === 'twitter') {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="#000000" style={{ color: 'var(--ink)' }}><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>;
  }
  if (p === 'linkedin') {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#0A66C2" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>;
  }
  if (p === 'youtube') {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#FF0000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/></svg>;
  }
  if (p === 'discord') {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="#5865F2"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>;
  }
  if (p === 'whatsapp') {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="#25D366"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.99c-.002 5.45-4.437 9.884-9.885 9.884"/></svg>;
  }
  if (p === 'reddit') {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="#FF4500"><path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.562-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.688-.562-1.249-1.25-1.249zm-4.566 3.61a.34.34 0 0 0-.047.48.34.34 0 0 0 .48.047c.787-.624 1.838-.624 2.625 0a.34.34 0 0 0 .48-.047.34.34 0 0 0-.047-.48c-1.077-.852-2.414-.852-3.491 0z"/></svg>;
  }
  if (p === 'facebook') {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="#1877F2"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>;
  }
  if (p === 'email') {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#EA4335" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>;
  }
  return <Globe size={size} />;
}

// Convert video URL (YouTube, Vimeo, Loom, Direct Video) to embed URL
function getEmbedVideoUrl(url) {
  if (!url) return null;
  const trimmed = url.trim();
  let match = trimmed.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
  if (match) return `https://www.youtube.com/embed/${match[1]}?rel=0&playsinline=1&enablejsapi=1`;
  match = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (match) return `https://player.vimeo.com/video/${match[1]}?playsinline=1`;
  match = trimmed.match(/loom\.com\/(?:share|embed)\/([\w-]+)/);
  if (match) return `https://www.loom.com/embed/${match[1]}`;
  if (/\.(mp4|webm|ogv|mov)(\?.*)?$/i.test(trimmed) || trimmed.startsWith('data:video/')) {
    return trimmed;
  }
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return null;
}

function isDirectVideoFile(url) {
  if (!url) return false;
  const trimmed = url.trim();
  return /\.(mp4|webm|ogv|mov)(\?.*)?$/i.test(trimmed) || trimmed.startsWith('data:video/');
}

// Extract video thumbnail image URL (YouTube, Vimeo, Loom)
function getVideoThumbnailUrl(url) {
  if (!url) return null;
  const trimmed = url.trim();

  // YouTube
  let match = trimmed.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
  if (match) return `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`;

  // Vimeo
  match = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (match) return `https://vumbnail.com/${match[1]}.jpg`;

  // Loom
  match = trimmed.match(/loom\.com\/(?:share|embed)\/([\w-]+)/);
  if (match) return `https://cdn.loom.com/sessions/thumbnails/${match[1]}-00001.jpg`;

  return null;
}

// Feature toggle flag — set to true to re-enable view count metrics
const SHOW_VIEW_METRICS = false;

function getWebsiteLogo(site) {
  if (!site) return '';
  if (site.favicon && site.favicon !== 'null' && site.favicon !== 'undefined') return site.favicon;
  if (site.logoUrl && site.logoUrl !== 'null' && site.logoUrl !== 'undefined') return site.logoUrl;
  if (site.logo && site.logo !== 'null' && site.logo !== 'undefined') return site.logo;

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
}

export default function WebsiteProfilePage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { toggleBookmark, bookmarks, notify, user, requireVerification, openAuthModal, toggleWebsiteLike, isLiked } = useStore();
  const [site, setSite] = useState(null);
  const [editSlug, setEditSlug] = useState('');
  const [slugChecking, setSlugChecking] = useState(false);
  const [slugStatus, setSlugStatus] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [similarWebsites, setSimilarWebsites] = useState([]);
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [zoomImage, setZoomImage] = useState(null);

  const [logoSrcUrl, setLogoSrcUrl] = useState('');
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    if (site) {
      setLogoSrcUrl(getWebsiteLogo(site));
      setLogoFailed(false);
    }
  }, [site?.favicon, site?.logoUrl, site?.logo, site?.url, site?.slug]);

  // Claim & Verification modal state
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [claimData, setClaimData] = useState(null);
  const [claimMethod, setClaimMethod] = useState('dns_txt');
  const [claiming, setClaiming] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [claimStatusMsg, setClaimStatusMsg] = useState('');
  const [copiedField, setCopiedField] = useState(null);

  // Owner Edit Modal State
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editTagline, setEditTagline] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPricing, setEditPricing] = useState('free');
  const [editFavicon, setEditFavicon] = useState('');
  const [logoHovered, setLogoHovered] = useState(false);
  const [editCover, setEditCover] = useState('');
  const [editCategoryId, setEditCategoryId] = useState('');
  const [editScreenshots, setEditScreenshots] = useState([]);
  const [editDemoVideo, setEditDemoVideo] = useState('');
  const [editTagsInput, setEditTagsInput] = useState('');
  const [editSocials, setEditSocials] = useState({
    twitter: '',
    github: '',
    discord: '',
    linkedin: '',
    instagram: '',
    youtube: '',
  });
  const [categoriesList, setCategoriesList] = useState([]);
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    api.getAllCategories().then(c => setCategoriesList(c || [])).catch(() => {});
  }, []);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [cropModal, setCropModal] = useState({ open: false, file: null, target: 'cover' });

  const logoInputRef = useRef(null);
  const coverInputRef = useRef(null);
  const screenshotInputRef = useRef(null);

  // Review Form & Filter state
  const [reviewRating, setReviewRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewBody, setReviewBody] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [userVotes, setUserVotes] = useState(new Set());
  const [starFilter, setStarFilter] = useState('all');
  const [sortBy, setSortBy] = useState('helpful');
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedPromo, setCopiedPromo] = useState(false);
  const [reviewValidationErrors, setReviewValidationErrors] = useState({});
  const [editValidationErrors, setEditValidationErrors] = useState({});

  // Unsaved changes tracking for Review Form & Edit Website Modal
  const isReviewDirty = Boolean(reviewTitle.trim() || reviewBody.trim());
  const isEditDirty = Boolean(editModalOpen && (
    editName !== (site?.name || '') ||
    editTagline !== (site?.tagline || '') ||
    editDescription !== (site?.description || '')
  ));
  const { showPromptModal, confirmNavigation, handleConfirmLeave, handleCancelStay } = useUnsavedChanges(isReviewDirty || isEditDirty);

  function handleShareWebsite(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (e && e.stopPropagation) e.stopPropagation();
    setShareModalOpen(true);
  }

  async function handleToggleSave() {
    if (!site) return;
    if (!requireVerification('save bookmarks', handleToggleSave)) return;
    const isSaving = !saved;
    setSite(prev => prev ? {
      ...prev,
      bookmarkCount: isSaving ? (prev.bookmarkCount || 0) + 1 : Math.max(0, (prev.bookmarkCount || 1) - 1)
    } : prev);
    await toggleBookmark(site.slug || site.id);
  }

  const userLiked = isLiked(site?.id) || isLiked(site?.slug);

  async function handleToggleLike() {
    if (!site) return;
    const siteKey = site.id || site.slug;
    const isCurrentlyLiked = userLiked;
    setSite(prev => prev ? {
      ...prev,
      likeCount: isCurrentlyLiked ? Math.max(0, (prev.likeCount || 1) - 1) : (prev.likeCount || 0) + 1
    } : prev);
    const res = await toggleWebsiteLike(siteKey);
    if (res && typeof res.likeCount === 'number') {
      setSite(prev => prev ? { ...prev, likeCount: res.likeCount } : prev);
    }
  }

  useEffect(() => {
    let isMounted = true;
    async function loadSiteData() {
      setLoading(true);
      try {
        const s = await api.getWebsiteBySlug(slug);
        if (isMounted) {
          setSite(s);
          setLoading(false); // Unblock UI immediately — site details render instantly!
        }

        if (s) {
          // Non-blocking background tracking
          api.trackWebsiteView(s.slug || s.id).then(res => {
            if (isMounted && res && typeof res.viewCount === 'number') {
              setSite(prev => prev ? { ...prev, viewCount: res.viewCount } : prev);
            }
          }).catch(() => {});

          // Instant fetch for reviews (does not block on recommendation APIs)
          setReviewsLoading(true);
          api.getReviewsByWebsite(s.slug).then(revs => {
            if (isMounted) {
              setReviews(revs || []);
              setReviewsLoading(false);
            }
          }).catch(() => {
            if (isMounted) setReviewsLoading(false);
          });

          // Non-blocking background fetch for secondary content (similar websites)
          const catSlug = s.categories?.[0];
          Promise.all([
            api.getRelatedWebsites(s.slug).catch(() => []),
            catSlug ? api.getWebsitesByCategory(catSlug, 6).catch(() => []) : Promise.resolve([]),
            api.getTrendingWebsites(6).catch(() => []),
            api.getAllCategories().catch(() => []),
          ]).then(([rel, catWebsites, trendingWebsites, allCats]) => {
            if (!isMounted) return;
            if (s.categories && Array.isArray(allCats)) {
              setCats(allCats.filter(c => s.categories.includes(c.slug) || s.categories.includes(c.id)));
            }

            // Build similar websites list
            const combined = [...(rel || [])];
            (catWebsites || []).forEach(item => {
              if (item && item.slug !== s.slug && !combined.some(c => c.slug === item.slug)) {
                combined.push(item);
              }
            });
            (trendingWebsites || []).forEach(item => {
              if (item && item.slug !== s.slug && !combined.some(c => c.slug === item.slug)) {
                combined.push(item);
              }
            });
            setSimilarWebsites(combined.slice(0, 4));
          }).catch(() => {});
        }
      } catch (err) {
        console.error('Error loading website profile:', err);
        if (isMounted) setLoading(false);
      }
    }
    loadSiteData();
    return () => { isMounted = false; };
  }, [slug]);

  const saved = site ? bookmarks.includes(site.slug) : false;
  const isVerifiedOwner = site && user && ((site.owner && String(site.owner.id) === String(user.id)) || user.role === 'admin');
  const userPendingClaim = Boolean(site && user && (
    claimData?.websiteId === site.id ||
    (site.pendingClaims && site.pendingClaims.some(c => String(c.userId) === String(user.id)))
  ));

  // Background auto-check verification if user has a pending claim
  useEffect(() => {
    if (site && userPendingClaim && !site.owner) {
      api.verifyWebsiteOwnership(site.id, 'all')
        .then(res => {
          if (res?.success) {
            notify('Domain ownership verified automatically!');
            api.getWebsiteBySlug(slug).then(s => setSite(s)).catch(() => {});
          }
        })
        .catch(() => {});
    }
  }, [userPendingClaim, site, slug]);

  if (loading) return (
    <div className="page-shell">
      <div className="skeleton-profile-header" />
      <div className="skeleton-profile-meta">
        <div className="skeleton-profile-logo" />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="skeleton-title" style={{ width: '40%', height: 28 }} />
          <div className="skeleton-line" style={{ width: '70%' }} />
        </div>
      </div>
      <div className="wp-skeleton-grid" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
        <div className="skeleton-card" style={{ height: 350 }} />
        <div className="skeleton-card" style={{ height: 350 }} />
      </div>
    </div>
  );

  if (!site) return (
    <div className="page-shell"><div className="empty-state">
      <h2>Website not found</h2><p>This website doesn't exist in our directory yet.</p>
      <Link to="/explore" className="outline-button" style={{ marginTop: 18, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        <span>Explore websites</span> <Arrow />
      </Link>
    </div></div>
  );

  function copyToClipboard(text, fieldName) {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    notify('Copied to clipboard!');
    setTimeout(() => setCopiedField(null), 2000);
  }

  async function handleInitiateClaim() {
    if (!user) {
      openAuthModal('login');
      notify('Please sign in to claim website ownership');
      return;
    }
    setClaiming(true);
    setClaimStatusMsg('');
    try {
      const res = await api.claimWebsite(site.id);
      setClaimData(res);
      setClaimModalOpen(true);
      setSite(prev => prev ? ({
        ...prev,
        pendingClaims: [
          ...(prev.pendingClaims || []).filter(c => String(c.userId) !== String(user.id)),
          { userId: user.id, verificationCode: res.verificationCode }
        ]
      }) : prev);
    } catch (err) {
      notify('Failed to initiate claim: ' + err.message);
    } finally {
      setClaiming(false);
    }
  }

  async function handleVerifyClaim() {
    setVerifying(true);
    setClaimStatusMsg('');
    try {
      const res = await api.verifyWebsiteOwnership(site.id, claimMethod);
      notify('Ownership verified successfully!');
      setClaimStatusMsg('Ownership verified! You are now the official verified owner of this listing.');
      const updatedSite = await api.getWebsiteBySlug(slug);
      setSite(updatedSite);
      setTimeout(() => {
        setClaimModalOpen(false);
      }, 1500);
    } catch (err) {
      setClaimStatusMsg('Verification failed: ' + (err.message || 'Record not detected yet. Please double-check setup and propagation.'));
    } finally {
      setVerifying(false);
    }
  }

  async function handleSlugChange(val) {
    const sanitized = val.toLowerCase().replace(/[^a-z0-9-]/g, '-');
    setEditSlug(sanitized);
    if (!sanitized.trim()) {
      setSlugStatus({ available: false, message: 'Slug cannot be empty' });
      return;
    }
    if (sanitized === site.slug) {
      setSlugStatus({ available: true, message: 'Current website URL' });
      return;
    }
    setSlugChecking(true);
    try {
      const res = await api.checkWebsiteSlug(sanitized, site.id);
      setSlugStatus(res);
    } catch (err) {
      setSlugStatus({ available: false, message: 'Error checking slug' });
    } finally {
      setSlugChecking(false);
    }
  }

  function openEditModal() {
    setEditName(site.name || '');
    setEditSlug(site.slug || '');
    setSlugStatus({ available: true, message: 'Current website URL' });
    setEditTagline(site.tagline || '');
    setEditDescription(site.description || '');
    setEditPricing(site.pricing || 'free');
    setEditFavicon(site.favicon || '');
    setEditCover(site.coverImage || '');
    setEditCategoryId(cats.length > 0 ? (cats[0].id || cats[0].slug) : (site.categories?.[0] || ''));
    setEditScreenshots(site.screenshots || []);
    setEditDemoVideo(site.demoVideo || site.videoUrl || '');
    setEditTagsInput(site.tags ? site.tags.join(', ') : '');
    setEditSocials({
      twitter: site.socialLinks?.twitter || site.socialLinks?.x || '',
      github: site.socialLinks?.github || '',
      discord: site.socialLinks?.discord || '',
      linkedin: site.socialLinks?.linkedin || '',
      instagram: site.socialLinks?.instagram || '',
      youtube: site.socialLinks?.youtube || '',
    });
    setEditModalOpen(true);
  }

  function handleLogoFileSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCropModal({ open: true, file, target: 'logo' });
    if (logoInputRef.current) logoInputRef.current.value = '';
  }

  function handleCoverFileSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCropModal({ open: true, file, target: 'cover' });
    if (coverInputRef.current) coverInputRef.current.value = '';
  }

  async function handleScreenshotFileSelect(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    if (editScreenshots.length + files.length > 5) {
      notify('You can upload a maximum of 5 screenshots');
      return;
    }
    for (const file of files) {
      if (file.size > 5 * 1024 * 1024) {
        notify(`File "${file.name}" exceeds the 5MB size limit.`);
        return;
      }
    }

    setUploadingImage(true);
    try {
      const newUrls = await Promise.all(
        files.map(file => api.uploadImage(file, 'screenshots'))
      );
      setEditScreenshots(prev => [...prev, ...newUrls].slice(0, 5));
      notify('Screenshots uploaded successfully!');
    } catch (err) {
      notify('Failed to upload screenshots: ' + err.message);
    } finally {
      setUploadingImage(false);
      if (screenshotInputRef.current) screenshotInputRef.current.value = '';
    }
  }

  async function handleCropComplete(croppedFile) {
    const isLogo = cropModal.target === 'logo';
    setCropModal({ open: false, file: null, target: 'cover' });
    setUploadingImage(true);
    try {
      const uploadedUrl = await api.uploadImage(croppedFile, isLogo ? 'logos' : 'covers');
      if (isLogo) {
        setEditFavicon(uploadedUrl);
        notify('Website logo updated!');
      } else {
        setEditCover(uploadedUrl);
        notify('Website cover art updated!');
      }
    } catch (err) {
      notify('Failed to upload image: ' + err.message);
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSaveWebsiteEdits(e) {
    e.preventDefault();
    const errs = {};
    if (!editName.trim()) errs.name = 'Website Name is mandatory';
    if (!editTagline.trim()) errs.tagline = 'Tagline is mandatory';
    if (!editDescription.trim()) errs.description = 'Description is mandatory';
    if (!editCategoryId) errs.category = 'Category is mandatory';

    setEditValidationErrors(errs);
    if (Object.keys(errs).length > 0) {
      const msg = 'Please fill up all mandatory website fields (* Required) before saving edits!';
      notify(msg, 'error');
      console.warn('[Browsey Validation] Mandatory fields missing in Edit Website modal:', errs);
      return;
    }

    if (slugStatus && !slugStatus.available) {
      notify('Please choose a valid and available custom URL slug');
      return;
    }
    setSavingEdit(true);
    try {
      const updated = await api.updateWebsite(site.id, {
        name: editName,
        slug: editSlug,
        tagline: editTagline,
        description: editDescription,
        pricing: editPricing,
        favicon: editFavicon,
        coverImage: editCover,
        categoryId: editCategoryId,
        screenshots: editScreenshots,
        demoVideo: editDemoVideo,
        tags: editTagsInput,
        socialLinks: editSocials,
      });
      setSite(updated);
      if (updated?.categories) {
        const allCats = await api.getAllCategories();
        setCats(allCats.filter(c => updated.categories.includes(c.slug) || updated.categories.includes(c.id)));
      }
      setEditModalOpen(false);
      notify('Website page details updated successfully!');
      if (updated?.slug && updated.slug !== slug) {
        navigate(`/website/${updated.slug}`, { replace: true });
      }
    } catch (err) {
      notify('Failed to update website: ' + err.message);
    } finally {
      setSavingEdit(false);
    }
  }

  async function performSubmitReview() {
    setSubmittingReview(true);
    try {
      await api.createReview({
        websiteSlug: site.slug,
        websiteId: site.id,
        userId: user.id,
        rating: reviewRating,
        title: reviewTitle,
        body: reviewBody,
      });
      notify('Review posted successfully!');
      setReviewTitle('');
      setReviewBody('');
      setReviewValidationErrors({});
      const [updatedRevs, updatedSite] = await Promise.all([
        api.getReviewsByWebsite(site.slug),
        api.getWebsiteBySlug(slug)
      ]);
      if (updatedRevs) setReviews(updatedRevs);
      if (updatedSite) setSite(updatedSite);
    } catch (err) {
      notify('Failed to post review: ' + err.message);
    } finally {
      setSubmittingReview(false);
    }
  }

  function handleReviewSubmit(e) {
    e.preventDefault();
    const errs = {};
    if (!reviewRating) errs.rating = 'Rating is mandatory';
    if (!reviewTitle.trim()) errs.title = 'Review Title is mandatory';
    if (!reviewBody.trim()) errs.body = 'Review details are mandatory';

    setReviewValidationErrors(errs);
    if (Object.keys(errs).length > 0) {
      const msg = 'Please fill up all mandatory review fields (* Required) before submitting!';
      notify(msg, 'error');
      console.warn('[Browsey Validation] Mandatory fields missing in Write Review form:', errs);
      return;
    }

    const canProceed = requireVerification('leave a review', () => {
      performSubmitReview();
    });

    if (canProceed) {
      performSubmitReview();
    }
  }

  async function handlePostReply(parentId, text) {
    if (!user) {
      openAuthModal('login');
      return;
    }
    try {
      await api.createReview({
        websiteSlug: site.slug,
        websiteId: site.id,
        userId: user.id,
        parentId: parentId,
        rating: 0,
        body: text,
      });
      notify('Reply posted successfully!');
      const updatedRevs = await api.getReviewsByWebsite(site.slug);
      if (updatedRevs) setReviews(updatedRevs);
    } catch (err) {
      notify('Failed to post reply: ' + err.message);
    }
  }

  async function handleDeleteReview(reviewId) {
    try {
      await api.deleteReview(reviewId);
      notify('Deleted successfully!');
      const [updatedRevs, updatedSite] = await Promise.all([
        api.getReviewsByWebsite(site.slug),
        api.getWebsiteBySlug(slug)
      ]);
      if (updatedRevs) setReviews(updatedRevs);
      if (updatedSite) setSite(updatedSite);
    } catch (err) {
      notify('Failed to delete: ' + err.message);
    }
  }

  async function handleVoteHelpful(reviewId) {
    if (!user) {
      openAuthModal('login');
      return;
    }
    const isVoted = userVotes.has(reviewId);
    try {
      if (isVoted) {
        await api.removeHelpfulVote(reviewId, user.id);
        setUserVotes(prev => {
          const next = new Set(prev);
          next.delete(reviewId);
          return next;
        });
        setReviews(prev => prev.map(r => r.id === reviewId ? { ...r, helpfulCount: Math.max(0, (r.helpfulCount || 1) - 1) } : r));
      } else {
        await api.voteHelpful(reviewId, user.id);
        setUserVotes(prev => new Set(prev).add(reviewId));
        setReviews(prev => prev.map(r => r.id === reviewId ? { ...r, helpfulCount: (r.helpfulCount || 0) + 1 } : r));
      }
    } catch (err) {
      notify('Failed to update vote: ' + err.message);
    }
  }

  const mainReviewCount = reviews.filter(r => !r.parentId).length;
  const tabs = [
    { id:'overview', label:'Overview' },
    { id:'reviews', label:`Reviews (${mainReviewCount})` },
  ];

  return (
    <div className="website-profile">
      <div className="wp-content">
        {/* 3:1 Cover Banner */}
        <div className="wp-cover-31">
          {site.coverImage ? (
            <img src={site.coverImage} alt={site.name} className="wp-cover-img" />
          ) : (
            <div className="wp-cover-fallback">
              <span className="wp-fallback-mark">{site.mark || site.name?.charAt(0)}</span>
            </div>
          )}
        </div>

        <div className="wp-header">
          <div className="wp-logo">
            {logoSrcUrl && !logoFailed ? (
              <img
                src={logoSrcUrl}
                alt={site.name || ''}
                onError={() => {
                  let domain = '';
                  if (site?.url) {
                    try {
                      let raw = String(site.url).trim().toLowerCase();
                      if (!/^https?:\/\//i.test(raw)) raw = 'https://' + raw;
                      domain = new URL(raw).hostname.replace(/^www\./, '');
                    } catch (e) {}
                  } else if (site?.slug) {
                    domain = String(site.slug).replace(/-[0-9]+$/, '') + '.com';
                  }
                  const fallback = domain ? `https://www.google.com/s2/favicons?domain=${domain}&sz=128` : '';
                  if (fallback && logoSrcUrl !== fallback) {
                    setLogoSrcUrl(fallback);
                  } else {
                    setLogoFailed(true);
                  }
                }}
                style={{ width: 58, height: 58, borderRadius: 14, objectFit: 'cover', background: 'var(--card-bg)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}
              />
            ) : (
              <span className="site-mark large" style={{ width: 58, height: 58, borderRadius: 14, fontSize: 24 }}>{site.mark || site.name?.charAt(0)}</span>
            )}
          </div>
          <div className="wp-title-container">
            <h1 className="wp-title-heading">
              <span>{site.name}</span>
            </h1>
            <p className="wp-tagline">{site.tagline}</p>
            <div className="wp-quick-stats">
              <span className="wp-stat-pill">
                <StarIcon size={13} filled style={{ color: '#f59e0b' }} /> {(site.ratingAvg || site.rating || 0).toFixed(1)} <small>({site.reviewCount || 0})</small>
              </span>
              <span className="wp-stat-pill">
                <Heart size={13} filled={userLiked} style={{ color: userLiked ? '#ef4444' : 'currentColor' }} /> <b>{formatNumber(site.likeCount || 0)}</b> likes
              </span>
              <span className="wp-stat-pill">
                <Bookmark size={13} /> <b>{formatNumber(site.bookmarkCount || 0)}</b> saves
              </span>
              {SHOW_VIEW_METRICS && (
                <span className="wp-stat-pill">
                  <Eye size={13} /> <b>{formatNumber(site.viewCount || 0)}</b> views
                </span>
              )}
            </div>
          </div>
          <div className="wp-actions wp-header-actions">
            {isVerifiedOwner ? (
              <button
                type="button"
                className="outline-button wp-edit-btn"
                onClick={openEditModal}
                title="Edit Website"
              >
                <Edit3 size={13} /> Edit
              </button>
            ) : userPendingClaim ? (
              <button
                type="button"
                className="outline-button wp-verify-btn"
                onClick={handleInitiateClaim}
              >
                Verify
              </button>
            ) : null}

            <div className="wp-action-icons-group">
              <button
                type="button"
                className="wp-icon-action-btn"
                onClick={handleToggleLike}
                title={userLiked ? 'Unlike website' : 'Like website'}
                aria-label={userLiked ? 'Unlike website' : 'Like website'}
              >
                <Heart size={14} filled={userLiked} style={{ color: userLiked ? '#ef4444' : 'currentColor' }} />
              </button>

              <button
                type="button"
                className="wp-icon-action-btn"
                onClick={handleToggleSave}
                title={saved ? 'Remove bookmark' : 'Save website'}
                aria-label={saved ? 'Remove bookmark' : 'Save website'}
              >
                <Bookmark size={14} filled={saved} />
              </button>

              <button
                type="button"
                className="wp-icon-action-btn"
                onClick={handleShareWebsite}
                title="Share website link"
                aria-label="Share website link"
              >
                {copiedLink ? <Check size={14} style={{ color: '#10b981' }} /> : <Share size={14} />}
              </button>
            </div>

            <a
              href={site.url}
              target="_blank"
              rel="noopener noreferrer"
              className="dark-button wp-visit-button"
            >
              Visit website <ArrowUp size={12} />
            </a>
          </div>
        </div>

        <div className="wp-tabs">
          {tabs.map(t => (
            <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>{t.label}</button>
          ))}
        </div>

        <div className="wp-body">
          <div className="wp-main">
            {tab === 'overview' && (() => {
              const mediaItems = [];
              if (site?.demoVideo && getEmbedVideoUrl(site.demoVideo)) {
                mediaItems.push({ type: 'video', url: getEmbedVideoUrl(site.demoVideo), label: 'Demo Video' });
              }
              if (site?.screenshots && site.screenshots.length > 0) {
                site.screenshots.forEach((src, idx) => {
                  mediaItems.push({ type: 'image', url: src, label: `Screenshot ${idx + 1}` });
                });
              }

              return (
                <>
                  {/* Overview About Section */}
                  <div className="wp-section" style={{ marginBottom: 28 }}>
                    <div style={{ marginBottom: 14 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)', display: 'block', marginBottom: 4 }}>
                        01 / OVERVIEW
                      </span>
                      <h2 className="wp-section-title">
                        About <em>{site.name}.</em>
                      </h2>
                    </div>

                    <div className="wp-about-card">
                      {site.tagline && (
                        <blockquote className="wp-about-quote">
                          "{site.tagline}"
                        </blockquote>
                      )}
                      <p className="wp-desc">
                        {site.description}
                      </p>

                      {/* Editorial Footer Pills */}
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border)', alignItems: 'center' }}>
                        {site.pricing && (
                          <span style={{ fontSize: 11.5, fontWeight: 600, padding: '3px 12px', borderRadius: 20, background: 'var(--subtle)', color: 'var(--ink)', border: '1px solid var(--border)', textTransform: 'capitalize' }}>
                            Pricing: {site.pricing}
                          </span>
                        )}
                        {cats.map(c => (
                          <Link
                            key={c.slug}
                            to={`/explore?category=${c.slug}`}
                            title={`Filter by category: ${c.name}`}
                            style={{ fontSize: 11.5, fontWeight: 600, padding: '3px 12px', borderRadius: 20, background: 'var(--subtle)', color: 'var(--ink)', border: '1px solid var(--border)', textDecoration: 'none', transition: 'all 0.15s ease' }}
                          >
                            {c.name}
                          </Link>
                        ))}
                        {site.tags && site.tags.length > 0 && site.tags.map((tag, idx) => (
                          <Link
                            key={idx}
                            to={`/explore?tag=${encodeURIComponent(tag)}`}
                            title={`Search tag: #${tag}`}
                            style={{ fontSize: 11.5, fontWeight: 500, padding: '3px 12px', borderRadius: 20, background: 'var(--subtle)', color: 'var(--ink)', border: '1px solid var(--border)', textDecoration: 'none', transition: 'all 0.15s ease' }}
                          >
                            #{tag}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Media Carousel (16:9 Aspect Ratio Display) */}
                  {mediaItems.length > 0 && (
                    <div className="wp-section" style={{ marginTop: 28 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 14 }}>
                        <div>
                          <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)', display: 'block', marginBottom: 4 }}>
                            02 / VISUAL SHOWCASE
                          </span>
                          <h2 className="wp-section-title">
                            Media & <em>Previews.</em>
                          </h2>
                        </div>
                        {mediaItems.length > 1 && (
                          <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--muted)', background: 'var(--subtle)', border: '1px solid var(--border)', padding: '3px 12px', borderRadius: 20 }}>
                            {activeMediaIndex + 1} of {mediaItems.length}
                          </span>
                        )}
                      </div>

                      <div
                        style={{
                          position: 'relative',
                          width: '100%',
                          paddingTop: '56.25%', // 16:9 aspect ratio
                          borderRadius: 16,
                          overflow: 'hidden',
                          background: '#0a0a0c',
                          border: '1px solid var(--border)',
                          boxShadow: 'var(--shadow-md)'
                        }}
                      >
                        {/* Slide Content */}
                        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
                          {mediaItems[activeMediaIndex]?.type === 'video' ? (
                            isDirectVideoFile(mediaItems[activeMediaIndex].url) ? (
                              <video
                                src={mediaItems[activeMediaIndex].url}
                                controls
                                playsInline
                                preload="metadata"
                                style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#000' }}
                              />
                            ) : (
                              <iframe
                                src={mediaItems[activeMediaIndex].url}
                                title={`${site.name} Demo Video`}
                                style={{ width: '100%', height: '100%', border: 'none', background: '#000' }}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; playsinline"
                                allowFullScreen
                              />
                            )
                          ) : (
                            <div
                              onClick={() => setZoomImage(mediaItems[activeMediaIndex].url)}
                              style={{ width: '100%', height: '100%', position: 'relative', cursor: 'zoom-in' }}
                              title="Click to zoom in"
                            >
                              <img
                                src={mediaItems[activeMediaIndex].url}
                                alt={`${site.name} preview`}
                                style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#000' }}
                              />
                            </div>
                          )}
                        </div>

                        {/* Navigation Arrows (Prev / Next) */}
                        {mediaItems.length > 1 && (
                          <>
                            <button
                              type="button"
                              onClick={() => setActiveMediaIndex(prev => (prev === 0 ? mediaItems.length - 1 : prev - 1))}
                              style={{
                                position: 'absolute',
                                top: '50%',
                                left: 14,
                                transform: 'translateY(-50%)',
                                width: 38,
                                height: 38,
                                borderRadius: '50%',
                                background: 'rgba(0, 0, 0, 0.65)',
                                color: '#ffffff',
                                border: '1px solid rgba(255, 255, 255, 0.25)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                zIndex: 10,
                                backdropFilter: 'blur(8px)',
                                transition: 'transform 0.15s ease, background 0.15s ease'
                              }}
                              aria-label="Previous slide"
                            >
                              <ChevronLeft size={18} />
                            </button>

                            <button
                              type="button"
                              onClick={() => setActiveMediaIndex(prev => (prev === mediaItems.length - 1 ? 0 : prev + 1))}
                              style={{
                                position: 'absolute',
                                top: '50%',
                                right: 14,
                                transform: 'translateY(-50%)',
                                width: 38,
                                height: 38,
                                borderRadius: '50%',
                                background: 'rgba(0, 0, 0, 0.65)',
                                color: '#ffffff',
                                border: '1px solid rgba(255, 255, 255, 0.25)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                zIndex: 10,
                                backdropFilter: 'blur(8px)',
                                transition: 'transform 0.15s ease, background 0.15s ease'
                              }}
                              aria-label="Next slide"
                            >
                              <ChevronRight size={18} />
                            </button>
                          </>
                        )}
                      </div>

                      {/* Thumbnail Slider Preview Strip Below Carousel */}
                      {mediaItems.length > 1 && (
                        <div style={{ display: 'flex', gap: 10, marginTop: 12, overflowX: 'auto', paddingBottom: 4 }}>
                          {mediaItems.map((item, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setActiveMediaIndex(idx)}
                              style={{
                                position: 'relative',
                                width: 84,
                                height: 50,
                                borderRadius: 10,
                                overflow: 'hidden',
                                border: activeMediaIndex === idx ? '2px solid var(--ink)' : '1px solid var(--border)',
                                opacity: activeMediaIndex === idx ? 1 : 0.55,
                                cursor: 'pointer',
                                background: '#000',
                                padding: 0,
                                flexShrink: 0,
                                transition: 'all 0.15s ease'
                              }}
                            >
                              {item.type === 'video' ? (
                                <div style={{ position: 'relative', width: '100%', height: '100%', background: '#000' }}>
                                  {getVideoThumbnailUrl(site.demoVideo) ? (
                                    <img
                                      src={getVideoThumbnailUrl(site.demoVideo)}
                                      alt="Video thumbnail"
                                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                  ) : (
                                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#18181b', color: '#fff', fontSize: 10, fontWeight: 600 }}>
                                      VIDEO
                                    </div>
                                  )}
                                  <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'rgba(255,255,255,0.92)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 6px rgba(0,0,0,0.4)' }}>
                                      <svg width="10" height="10" viewBox="0 0 24 24" fill="#000" stroke="none"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                                    </div>
                                  </div>
                                </div>
                              ) : (
                                <img src={item.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </>
              );
            })()}

            {tab === 'reviews' && (() => {
              const allMainReviews = reviews.filter(r => !r.parentId);
              const count = allMainReviews.length;
              const avgScore = count > 0 ? (allMainReviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / count).toFixed(1) : (site.ratingAvg || site.rating || 0).toFixed(1);

              // Filter main reviews by star rating
              let filteredMain = allMainReviews;
              if (starFilter !== 'all') {
                filteredMain = filteredMain.filter(r => Number(r.rating) === Number(starFilter));
              }

              // Sort main reviews
              const sortedMain = [...filteredMain].sort((a, b) => {
                if (sortBy === 'helpful') return (b.helpfulCount || 0) - (a.helpfulCount || 0);
                if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
                if (sortBy === 'highest') return Number(b.rating || 0) - Number(a.rating || 0);
                if (sortBy === 'lowest') return Number(a.rating || 0) - Number(b.rating || 0);
                return 0;
              });

              // Rating breakdown stats (5 down to 1)
              const distribution = [5, 4, 3, 2, 1].map(stars => {
                const num = allMainReviews.filter(r => Number(r.rating) === stars).length;
                const pct = count > 0 ? Math.round((num / count) * 100) : 0;
                return { stars, num, pct };
              });

              const sortOptions = [
                { value: 'helpful', label: 'Most Helpful' },
                { value: 'newest', label: 'Newest' },
                { value: 'highest', label: 'Highest Rating' },
                { value: 'lowest', label: 'Lowest Rating' },
              ];

              return (
                <div className="wp-section">
                  {/* Rating Breakdown & Header */}
                  <div className="wp-rating-breakdown" style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'center', background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: 16, padding: '22px 26px', marginBottom: 24 }}>
                    <div className="wp-rating-score-box" style={{ textAlign: 'center', paddingRight: 24, borderRight: '1px solid var(--border)', minWidth: 110 }}>
                      <div style={{ fontSize: 44, fontWeight: 800, color: 'var(--ink)', lineHeight: 1 }}>{avgScore}</div>
                      <div style={{ display: 'flex', justifyContent: 'center', gap: 3, margin: '8px 0 4px' }}>
                        {[1, 2, 3, 4, 5].map(star => (
                          <StarIcon key={star} size={14} filled={star <= Math.round(Number(avgScore))} style={{ color: star <= Math.round(Number(avgScore)) ? '#f59e0b' : 'var(--border)' }} />
                        ))}
                      </div>
                      <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 500 }}>{count} {count === 1 ? 'review' : 'reviews'}</span>
                    </div>

                    <div style={{ flex: 1, minWidth: 200, display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {distribution.map(d => (
                        <div key={d.stars} onClick={() => setStarFilter(starFilter === String(d.stars) ? 'all' : String(d.stars))} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, cursor: 'pointer', opacity: starFilter === 'all' || starFilter === String(d.stars) ? 1 : 0.45, transition: 'opacity 0.15s ease' }}>
                          <span style={{ width: 32, fontWeight: 600, color: 'var(--ink)' }}>{d.stars} ★</span>
                          <div style={{ flex: 1, height: 6, background: 'var(--subtle)', borderRadius: 3, overflow: 'hidden', border: '1px solid var(--border)' }}>
                            <div style={{ width: `${d.pct}%`, height: '100%', background: '#f59e0b', borderRadius: 3 }} />
                          </div>
                          <span style={{ width: 28, textAlign: 'right', color: 'var(--muted)', fontWeight: 500 }}>{d.num}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Review Submission Form / Verification & Single Review Guard */}
                  {!user ? (
                    <div style={{ padding: '16px 20px', background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: 14, marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 13, color: 'var(--ink)', fontWeight: 500 }}>Sign in to rate and review {site.name}.</span>
                      <button type="button" onClick={() => openAuthModal('login')} className="dark-button" style={{ padding: '6px 16px', fontSize: 12, borderRadius: 18 }}>
                        Sign In
                      </button>
                    </div>
                  ) : !user.isVerified ? (
                    <div style={{ padding: '16px 20px', background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: 14, marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 13, color: 'var(--ink)', fontWeight: 500 }}>Email verification is required to post ratings and reviews.</span>
                      <button type="button" onClick={() => requireVerification('leave a review')} className="dark-button" style={{ padding: '6px 16px', fontSize: 12, borderRadius: 18 }}>
                        Verify Email
                      </button>
                    </div>
                  ) : allMainReviews.some(r => String(r.userId) === String(user.id)) ? null : (
                    <form className="review-form" onSubmit={handleReviewSubmit} style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', padding: 22, borderRadius: 16, marginBottom: 24 }}>
                      <h3 style={{ fontSize: 15, fontWeight: 700, margin: '0 0 12px', color: 'var(--ink)' }}>Write a review</h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 14 }}>
                        <span style={{ fontSize: 12, color: 'var(--muted)', marginRight: 6, fontWeight: 500 }}>Your Rating:</span>
                        {[1, 2, 3, 4, 5].map(star => {
                          const isFilled = star <= (hoverRating || reviewRating);
                          return (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setReviewRating(star)}
                              onMouseEnter={() => setHoverRating(star)}
                              onMouseLeave={() => setHoverRating(0)}
                              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, transition: 'transform 0.1s ease' }}
                            >
                              <StarIcon size={20} filled={isFilled} style={{ color: isFilled ? '#f59e0b' : 'var(--border)', transition: 'color 0.12s ease' }} />
                            </button>
                          );
                        })}
                      </div>
                      <input type="text" placeholder="Title of your review" value={reviewTitle} onChange={e => setReviewTitle(e.target.value)} className="sp-input" style={{ marginBottom: 10, width: '100%', borderRadius: 10, background: 'var(--card-bg)', border: '1px solid var(--border)', color: 'var(--ink)' }} required />
                      <textarea placeholder="Share your experience using this website..." value={reviewBody} onChange={e => setReviewBody(e.target.value)} className="sp-textarea" rows={3} style={{ marginBottom: 14, width: '100%', borderRadius: 10, background: 'var(--card-bg)', border: '1px solid var(--border)', color: 'var(--ink)' }} required />
                      <button type="submit" className="dark-button" style={{ padding: '8px 20px', fontSize: 13, borderRadius: 20 }} disabled={submittingReview}>
                        {submittingReview ? 'Posting...' : 'Submit Review'}
                      </button>
                    </form>
                  )}

                  {/* Filter Pills & Sort Bar */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                      <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)', marginRight: 4 }}>Filter:</span>
                      {['all', '5', '4', '3', '2', '1'].map(f => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setStarFilter(f)}
                          style={{
                            background: starFilter === f ? 'var(--ink)' : 'var(--card-bg)',
                            color: starFilter === f ? 'var(--paper)' : 'var(--ink)',
                            border: starFilter === f ? '1px solid var(--ink)' : '1px solid var(--border)',
                            padding: '4px 14px',
                            borderRadius: 20,
                            fontSize: 12,
                            fontWeight: 500,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease'
                          }}
                        >
                          {f === 'all' ? 'All Reviews' : `${f} ★`}
                        </button>
                      ))}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>Sort by:</span>
                      <div style={{ width: 155 }}>
                        <CustomSelect
                          value={sortBy}
                          onChange={setSortBy}
                          options={sortOptions}
                          height="36px"
                          fontSize="12px"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Reviews List & Threaded Replies Tree */}
                  <div className="reviews-list" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {reviewsLoading ? (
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
                    ) : sortedMain.length > 0 ? (
                      sortedMain.map(r => (
                        <ReviewCard
                          key={r.id}
                          review={r}
                          allReviews={reviews}
                          user={user}
                          userVotes={userVotes}
                          siteOwnerId={site?.ownerId || site?.owner?.id}
                          onVoteHelpful={handleVoteHelpful}
                          onPostReply={handlePostReply}
                          onDeleteReview={handleDeleteReview}
                          onRequireVerification={(intent) => requireVerification(intent)}
                          onRequireAuth={() => openAuthModal('login')}
                        />
                      ))
                    ) : (
                      <div className="empty-state" style={{ padding: 32, textAlign: 'center', background: 'var(--card-bg)', borderRadius: 16, border: '1px solid var(--border)' }}>
                        <p style={{ margin: 0, color: 'var(--muted)', fontSize: 13 }}>
                          {starFilter !== 'all' ? `No ${starFilter}-star reviews found.` : 'No reviews yet. Be the first to review!'}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>

          <aside className="wp-sidebar">
            <div className="wp-widget wp-info-widget">
              <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)', display: 'block', marginBottom: 2 }}>
                SPECIFICATIONS
              </span>
              <h3 className="wp-section-title" style={{ fontSize: 24, margin: '0 0 18px' }}>
                Basic <em>Info.</em>
              </h3>

              <div className="wp-info-list">
                <div className="wp-info-row">
                  <span className="wp-info-label">Pricing Model</span>
                  <Link
                    to={`/explore?pricing=${encodeURIComponent(site.pricing || 'free')}`}
                    className="wp-info-val"
                    style={{ textTransform: 'capitalize' }}
                    title={`Filter by ${site.pricing || 'free'}`}
                  >
                    {site.pricing || 'Free'}
                  </Link>
                </div>

                <div className="wp-info-row">
                  <span className="wp-info-label">Category</span>
                  {cats.length > 0 ? (
                    <div className="wp-info-val" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                      {cats.map(c => (
                        <Link key={c.slug} to={`/explore?category=${c.slug}`} style={{ fontWeight: 600, color: 'var(--ink)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <CategoryIcon category={c} size={14} /> {c.name}
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <span className="wp-info-val" style={{ color: 'var(--muted)', fontStyle: 'italic' }}>
                      {site.categories?.length > 0 ? site.categories.join(', ') : 'Uncategorized'}
                    </span>
                  )}
                </div>

                {site.submittedByUser && (
                  <div className="wp-info-row">
                    <span className="wp-info-label">Listed By</span>
                    <Link to={`/profile/${site.submittedByUser.username}`} className="wp-info-val" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <img src={site.submittedByUser.avatarUrl || getInitialAvatar(site.submittedByUser.displayName)} alt="" style={{ width: 20, height: 20, borderRadius: '50%', objectFit: 'cover' }} />
                      <span>{site.submittedByUser.displayName}</span>
                    </Link>
                  </div>
                )}

                <div className="wp-info-row">
                  <span className="wp-info-label">Owner</span>
                  {site.owner ? (
                    <Link to={`/profile/${site.owner.username}`} className="wp-info-val wp-owner-link" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <img src={site.owner.avatarUrl || getInitialAvatar(site.owner.displayName)} alt="" style={{ width: 20, height: 20, borderRadius: '50%', objectFit: 'cover' }} />
                      <span>{site.owner.displayName}</span>
                    </Link>
                  ) : (
                    <button type="button" onClick={handleInitiateClaim} disabled={claiming} className="wp-info-val wp-owner-link" style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, textDecoration: 'underline' }}>
                      {claiming ? 'Initiating...' : userPendingClaim ? 'Verify Ownership' : 'Claim Ownership'}
                    </button>
                  )}
                </div>

                {site.launchYear && (
                  <div className="wp-info-row">
                    <span className="wp-info-label">Launch Year</span>
                    <span className="wp-info-val">{site.launchYear}</span>
                  </div>
                )}

                {site.founder && (
                  <div className="wp-info-row">
                    <span className="wp-info-label">Founder</span>
                    <span className="wp-info-val">{site.founder}</span>
                  </div>
                )}

                {site.company && (
                  <div className="wp-info-row">
                    <span className="wp-info-label">Company</span>
                    <span className="wp-info-val">{site.company}</span>
                  </div>
                )}

                <div className="wp-info-row" style={{ borderBottom: site.socialLinks && Object.values(site.socialLinks).some(Boolean) ? '1px solid var(--border)' : 'none' }}>
                  <span className="wp-info-label">Website URL</span>
                  <a href={site.url} target="_blank" rel="noopener noreferrer" className="wp-info-val">
                    {(() => { try { return new URL(site.url).hostname.replace(/^www\./, ''); } catch { return site.url; } })()}
                  </a>
                </div>

                {site.socialLinks && Object.values(site.socialLinks).some(Boolean) && (
                  <div className="wp-info-row" style={{ borderBottom: 'none' }}>
                    <span className="wp-info-label">Socials</span>
                    <div className="wp-info-val" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      {Object.entries(site.socialLinks).map(([platform, url]) => {
                        if (!url) return null;
                        return (
                          <a
                            key={platform}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={platform}
                            style={{ color: 'var(--ink)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 26, height: 26, borderRadius: '50%', background: 'var(--subtle)', border: '1px solid var(--border)', transition: 'all 0.15s ease' }}
                          >
                            <SocialIcon platform={platform} size={13} />
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>

        {/* Similar Websites Section at Bottom */}
        {similarWebsites.length > 0 && (
          <div className="content-section" style={{ marginTop: 56, paddingTop: 40, borderTop: '1px solid var(--border)' }}>
            <div className="section-heading wp-similar-heading" style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <span className="section-kicker" style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)', display: 'block', marginBottom: 4 }}>
                  03 / DISCOVER MORE
                </span>
                <h2 className="wp-section-title">
                  Similar <em>websites.</em>
                </h2>
              </div>
              <Link to="/explore" className="text-link" style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span>Explore directory</span> <Arrow size={12} />
              </Link>
            </div>
            <div className="wp-similar-grid">
              {similarWebsites.map(sim => (
                <WebsiteCard key={sim.id || sim.slug} site={sim} />
              ))}
            </div>
          </div>
        )}
      </div>

      {claimModalOpen && claimData && (
        <div className="modal-backdrop" onClick={() => setClaimModalOpen(false)}>
          <div className="modal-content claim-modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setClaimModalOpen(false)} aria-label="Close"><X size={16} /></button>
            <h2 className="claim-modal-title">Claim ownership of <em>{site.name}.</em></h2>
            <p style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 16px' }}>Verify domain ownership for <b>{claimData.domain}</b> using any of the options below:</p>

            <div className="claim-method-tabs">
              <button className={`claim-method-tab ${claimMethod === 'dns_txt' ? 'active' : ''}`} onClick={() => setClaimMethod('dns_txt')}>DNS TXT</button>
              <button className={`claim-method-tab ${claimMethod === 'dns_cname' ? 'active' : ''}`} onClick={() => setClaimMethod('dns_cname')}>DNS CNAME</button>
              <button className={`claim-method-tab ${claimMethod === 'html_tag' ? 'active' : ''}`} onClick={() => setClaimMethod('html_tag')}>HTML Tag</button>
              <button className={`claim-method-tab ${claimMethod === 'html_file' ? 'active' : ''}`} onClick={() => setClaimMethod('html_file')}>HTML File</button>
            </div>

            {claimMethod === 'dns_txt' && (
              <div>
                <div className="claim-copy-block">
                  <div className="claim-copy-field">
                    <div className="claim-copy-label">HOST / NAME</div>
                    <div className="claim-copy-row">
                      <code className="claim-copy-val">@</code>
                      <button type="button" className={`claim-copy-btn ${copiedField === 'txt_host' ? 'copied' : ''}`} onClick={() => copyToClipboard('@', 'txt_host')} title="Copy Host">
                        {copiedField === 'txt_host' ? <Check size={13}/> : <Copy size={13}/>}
                      </button>
                    </div>
                  </div>
                  <div className="claim-copy-field">
                    <div className="claim-copy-label">TXT VALUE</div>
                    <div className="claim-copy-row">
                      <code className="claim-copy-val">{claimData.verificationCode}</code>
                      <button type="button" className={`claim-copy-btn ${copiedField === 'txt_val' ? 'copied' : ''}`} onClick={() => copyToClipboard(claimData.verificationCode, 'txt_val')} title="Copy TXT Value">
                        {copiedField === 'txt_val' ? <Check size={13}/> : <Copy size={13}/>}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {claimMethod === 'dns_cname' && (
              <div>
                <div className="claim-copy-block">
                  <div className="claim-copy-field">
                    <div className="claim-copy-label">HOST / SUBDOMAIN</div>
                    <div className="claim-copy-row">
                      <code className="claim-copy-val">browsey-verify</code>
                      <button type="button" className={`claim-copy-btn ${copiedField === 'cname_host' ? 'copied' : ''}`} onClick={() => copyToClipboard('browsey-verify', 'cname_host')} title="Copy Subdomain">
                        {copiedField === 'cname_host' ? <Check size={13}/> : <Copy size={13}/>}
                      </button>
                    </div>
                  </div>
                  <div className="claim-copy-field">
                    <div className="claim-copy-label">TARGET</div>
                    <div className="claim-copy-row">
                      <code className="claim-copy-val">verify.browsey.space</code>
                      <button type="button" className={`claim-copy-btn ${copiedField === 'cname_val' ? 'copied' : ''}`} onClick={() => copyToClipboard('verify.browsey.space', 'cname_val')} title="Copy Target">
                        {copiedField === 'cname_val' ? <Check size={13}/> : <Copy size={13}/>}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {claimMethod === 'html_tag' && (
              <div>
                <div className="claim-copy-block">
                  <div className="claim-copy-field">
                    <div className="claim-copy-label">HTML META TAG SNIPPET</div>
                    <div className="claim-copy-row">
                      <code className="claim-copy-val">{claimData.htmlTag?.snippet || `<meta name="browsey-verification" content="${claimData.verificationCode}">`}</code>
                      <button type="button" className={`claim-copy-btn ${copiedField === 'html_snippet' ? 'copied' : ''}`} onClick={() => copyToClipboard(claimData.htmlTag?.snippet || `<meta name="browsey-verification" content="${claimData.verificationCode}">`, 'html_snippet')} title="Copy Snippet">
                        {copiedField === 'html_snippet' ? <Check size={13}/> : <Copy size={13}/>}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {claimMethod === 'html_file' && (
              <div>
                <div className="claim-copy-block">
                  <div className="claim-copy-field">
                    <div className="claim-copy-label">FILENAME</div>
                    <div className="claim-copy-row">
                      <code className="claim-copy-val">{claimData.htmlFile?.filename || `${claimData.verificationCode}.html`}</code>
                      <button type="button" className={`claim-copy-btn ${copiedField === 'file_name' ? 'copied' : ''}`} onClick={() => copyToClipboard(claimData.htmlFile?.filename || `${claimData.verificationCode}.html`, 'file_name')} title="Copy Filename">
                        {copiedField === 'file_name' ? <Check size={13}/> : <Copy size={13}/>}
                      </button>
                    </div>
                  </div>
                  <div className="claim-copy-field">
                    <div className="claim-copy-label">FILE CONTENT</div>
                    <div className="claim-copy-row">
                      <code className="claim-copy-val">{claimData.htmlFile?.content || `browsey-site-verification: ${claimData.verificationCode}`}</code>
                      <button type="button" className={`claim-copy-btn ${copiedField === 'file_val' ? 'copied' : ''}`} onClick={() => copyToClipboard(claimData.htmlFile?.content || `browsey-site-verification: ${claimData.verificationCode}`, 'file_val')} title="Copy File Content">
                        {copiedField === 'file_val' ? <Check size={13}/> : <Copy size={13}/>}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {claimStatusMsg && (
              <div style={{ padding: '10px 14px', borderRadius: 12, fontSize: 13, marginBottom: 16, background: claimStatusMsg.toLowerCase().startsWith('ownership verified') ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', color: claimStatusMsg.toLowerCase().startsWith('ownership verified') ? '#10b981' : '#ef4444', fontWeight: 500 }}>
                {claimStatusMsg}
              </div>
            )}

            <div className="claim-modal-actions" style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button
                type="button"
                className="outline-button"
                onClick={() => setClaimModalOpen(false)}
                style={{ height: 34, padding: '0 16px', borderRadius: 18, fontSize: 12.5, fontWeight: 500 }}
              >
                Cancel
              </button>
              <button
                type="button"
                className="dark-button"
                onClick={handleVerifyClaim}
                disabled={verifying}
                style={{ height: 34, padding: '0 18px', borderRadius: 18, fontSize: 12.5, fontWeight: 600 }}
              >
                {verifying ? 'Verifying...' : 'Verify Ownership'}
              </button>
            </div>
          </div>
        </div>
      )}

      {editModalOpen && (
        <div className="modal-backdrop" onClick={() => setEditModalOpen(false)}>
          <div
            className="modal-content claim-modal edit-website-modal"
            onClick={e => e.stopPropagation()}
          >
            <button className="modal-close" onClick={() => setEditModalOpen(false)} aria-label="Close"><X size={16} /></button>
            <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)', display: 'block', marginBottom: 2 }}>
              EDIT DIRECTORY ENTRY
            </span>
            <h2 className="claim-modal-title" style={{ fontFamily: 'var(--serif)', fontSize: 28, fontWeight: 400, margin: '0 0 20px', color: 'var(--ink)', lineHeight: 1.15 }}>
              Edit website <em>listing.</em>
            </h2>
            
            <form onSubmit={handleSaveWebsiteEdits} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {/* Website Logo / Icon */}
              <div className="sp-field-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span className="sp-label" style={{ margin: 0 }}>WEBSITE LOGO</span>
                  <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 500 }}>1:1 Aspect Ratio (Square)</span>
                </div>
                <div
                  className="sp-cover-box sp-logo-box"
                  onClick={() => logoInputRef.current?.click()}
                  style={{
                    cursor: 'pointer',
                    width: 80,
                    height: 80,
                    background: 'var(--card-bg)',
                    borderRadius: 14,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '1px dashed var(--border)',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                >
                  {editFavicon ? (
                    <>
                      <img src={editFavicon} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover', background: 'var(--card-bg)' }} />
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setEditFavicon(''); }}
                        style={{
                          position: 'absolute',
                          top: 5,
                          right: 5,
                          background: 'rgba(0,0,0,0.65)',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '50%',
                          width: 20,
                          height: 20,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer'
                        }}
                        title="Remove logo"
                      >
                        <X size={12} />
                      </button>
                    </>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, color: 'var(--muted)', fontSize: 11 }}>
                      <Upload size={16} />
                      <span>Logo</span>
                    </div>
                  )}
                  <input type="file" ref={logoInputRef} onChange={handleLogoFileSelect} accept="image/*" style={{ display: 'none' }} />
                </div>
              </div>

              {/* Cover Art */}
              <div className="sp-field-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span className="sp-label" style={{ margin: 0 }}>COVER ART</span>
                  <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 500 }}>3:1 Aspect Ratio (e.g. 1200x400)</span>
                </div>
                <div className="sp-cover-box sp-cover-art-box" onClick={() => coverInputRef.current?.click()} style={{ cursor: 'pointer', height: 110, background: 'var(--card-bg)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px dashed var(--border)', position: 'relative', overflow: 'hidden' }}>
                  {editCover ? (
                    <>
                      <img src={editCover} alt="Cover" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setEditCover(''); }}
                        style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,0.65)', color: '#fff', border: 'none', borderRadius: '50%', width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                        title="Remove cover art"
                      >
                        <X size={13} />
                      </button>
                    </>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, color: 'var(--muted)', fontSize: 12 }}>
                      <Upload size={16} />
                      <span>Click to upload cover art</span>
                    </div>
                  )}
                  <input type="file" ref={coverInputRef} onChange={handleCoverFileSelect} accept="image/*" style={{ display: 'none' }} />
                </div>
              </div>

              {/* Website Name */}
              <div className="sp-field-group">
                <span className="sp-label">WEBSITE NAME</span>
                <input type="text" value={editName} onChange={e => setEditName(e.target.value)} className="sp-input" style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', color: 'var(--ink)' }} required />
              </div>

              {/* Custom Page URL Slug */}
              <div className="sp-field-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <span className="sp-label" style={{ margin: 0 }}>CUSTOM PAGE URL SLUG</span>
                  {slugChecking && <span style={{ fontSize: 11, color: 'var(--muted)' }}>Checking availability...</span>}
                  {!slugChecking && slugStatus && (
                    <span style={{ fontSize: 11, fontWeight: 600, color: slugStatus.available ? '#10b981' : '#ef4444' }}>
                      {slugStatus.available ? '✓ ' + slugStatus.message : '✕ ' + slugStatus.message}
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', background: 'var(--card-bg)', border: `1px solid ${slugStatus ? (slugStatus.available ? '#10b981' : '#ef4444') : 'var(--border)'}`, borderRadius: 14, overflow: 'hidden', paddingLeft: 12 }}>
                  <span style={{ fontSize: 12.5, color: 'var(--muted)', fontWeight: 500, whiteSpace: 'nowrap', userSelect: 'none' }}>
                    browsey.io/website/
                  </span>
                  <input
                    type="text"
                    value={editSlug}
                    onChange={e => handleSlugChange(e.target.value)}
                    placeholder="my-custom-slug"
                    className="sp-input"
                    style={{ border: 'none', background: 'transparent', paddingLeft: 4, flex: 1, color: 'var(--ink)' }}
                    required
                  />
                </div>
              </div>

              {/* Category (CustomSelect UI) */}
              <div className="sp-field-group">
                <span className="sp-label">CATEGORY</span>
                <CustomSelect
                  value={editCategoryId}
                  onChange={val => setEditCategoryId(val)}
                  options={[
                    { value: '', label: '-- Select Category --' },
                    ...categoriesList.map(c => ({ value: c.id || c.slug, label: c.name }))
                  ]}
                  height={40}
                  fontSize={13}
                  background="var(--card-bg)"
                />
              </div>

              {/* Description */}
              <div className="sp-field-group">
                <span className="sp-label">DESCRIPTION</span>
                <textarea value={editDescription} onChange={e => setEditDescription(e.target.value)} className="sp-textarea" rows={3} style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', color: 'var(--ink)' }} />
              </div>

              {/* SEO Tags (Comma separated, Max 5) */}
              <div className="sp-field-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span className="sp-label" style={{ margin: 0 }}>SEO TAGS</span>
                  <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 500 }}>Comma separated (Max 5 tags)</span>
                </div>
                <input
                  type="text"
                  value={editTagsInput}
                  onChange={e => setEditTagsInput(e.target.value)}
                  placeholder="e.g. design, ai, developer-tools, portfolio, open-source"
                  className="sp-input"
                  style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', color: 'var(--ink)' }}
                />
                {editTagsInput.trim() && (
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                    {editTagsInput.split(',').map(t => t.trim().toLowerCase().replace(/^#/, '')).filter(Boolean).slice(0, 5).map((tag, idx) => (
                      <span key={idx} style={{ fontSize: 11.5, padding: '3px 10px', borderRadius: 14, background: 'var(--card-bg)', border: '1px solid var(--border)', color: 'var(--ink)', fontWeight: 500 }}>
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Screenshots Gallery (Max 5, 5MB Max each) */}
              <div className="sp-field-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span className="sp-label" style={{ margin: 0 }}>SCREENSHOTS</span>
                  <span style={{ fontSize: 11, color: 'var(--muted)' }}>Max 5 images (5MB max each)</span>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                  {editScreenshots.map((url, idx) => (
                    <div key={idx} style={{ position: 'relative', width: 72, height: 48, borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)' }}>
                      <img src={url} alt={`Screenshot ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      <button
                        type="button"
                        onClick={() => setEditScreenshots(prev => prev.filter((_, i) => i !== idx))}
                        style={{ position: 'absolute', top: 3, right: 3, background: 'rgba(0,0,0,0.65)', color: '#fff', border: 'none', borderRadius: '50%', width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                        title="Remove screenshot"
                      >
                        <X size={11} />
                      </button>
                    </div>
                  ))}
                  {editScreenshots.length < 5 && (
                    <div
                      onClick={() => screenshotInputRef.current?.click()}
                      style={{ width: 72, height: 48, borderRadius: 8, border: '1px dashed var(--border)', background: 'var(--card-bg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--muted)' }}
                    >
                      <Plus size={16} />
                      <span style={{ fontSize: 9.5, fontWeight: 500, marginTop: 2 }}>Add</span>
                    </div>
                  )}
                  <input
                    type="file"
                    ref={screenshotInputRef}
                    onChange={handleScreenshotFileSelect}
                    accept="image/*"
                    multiple
                    style={{ display: 'none' }}
                  />
                </div>
              </div>

              {/* Demo Video URL (YouTube, Vimeo, Loom) */}
              <div className="sp-field-group">
                <span className="sp-label">DEMO VIDEO URL (YOUTUBE, VIMEO, LOOM)</span>
                <input
                  type="url"
                  value={editDemoVideo}
                  onChange={e => setEditDemoVideo(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=... or https://loom.com/share/..."
                  className="sp-input"
                  style={{ fontSize: 12.5, background: 'var(--card-bg)', border: '1px solid var(--border)', color: 'var(--ink)' }}
                />
              </div>

              {/* Social Links */}
              <div className="sp-field-group">
                <span className="sp-label">SOCIAL LINKS</span>
                <div className="wp-edit-form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <input
                    type="text"
                    placeholder="X / Twitter URL"
                    value={editSocials.twitter}
                    onChange={e => setEditSocials(s => ({ ...s, twitter: e.target.value }))}
                    className="sp-input"
                    style={{ fontSize: 12, background: 'var(--card-bg)', border: '1px solid var(--border)', color: 'var(--ink)' }}
                  />
                  <input
                    type="text"
                    placeholder="GitHub URL"
                    value={editSocials.github}
                    onChange={e => setEditSocials(s => ({ ...s, github: e.target.value }))}
                    className="sp-input"
                    style={{ fontSize: 12, background: 'var(--card-bg)', border: '1px solid var(--border)', color: 'var(--ink)' }}
                  />
                  <input
                    type="text"
                    placeholder="Discord URL"
                    value={editSocials.discord}
                    onChange={e => setEditSocials(s => ({ ...s, discord: e.target.value }))}
                    className="sp-input"
                    style={{ fontSize: 12, background: 'var(--card-bg)', border: '1px solid var(--border)', color: 'var(--ink)' }}
                  />
                  <input
                    type="text"
                    placeholder="LinkedIn URL"
                    value={editSocials.linkedin}
                    onChange={e => setEditSocials(s => ({ ...s, linkedin: e.target.value }))}
                    className="sp-input"
                    style={{ fontSize: 12, background: 'var(--card-bg)', border: '1px solid var(--border)', color: 'var(--ink)' }}
                  />
                </div>
              </div>

              {/* Compact Modal Action Buttons */}
              <div className="claim-modal-actions" style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 12 }}>
                <button
                  type="button"
                  className="outline-button"
                  onClick={() => setEditModalOpen(false)}
                  style={{ height: 34, padding: '0 16px', borderRadius: 18, fontSize: 12.5, fontWeight: 500 }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="dark-button"
                  disabled={savingEdit}
                  style={{ height: 34, padding: '0 18px', borderRadius: 18, fontSize: 12.5, fontWeight: 600 }}
                >
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {cropModal.open && (
        <ImageCropModal
          file={cropModal.file}
          type={cropModal.target === 'logo' ? 'avatar' : 'cover'}
          onCropComplete={handleCropComplete}
          onCancel={() => setCropModal({ open: false, file: null, target: 'cover' })}
        />
      )}



      {/* Full Resolution Zoom Lightbox Modal */}
      {zoomImage && (
        <div
          className="modal-backdrop"
          onClick={() => setZoomImage(null)}
          style={{ zIndex: 3000, background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <div style={{ position: 'relative', maxWidth: '92vw', maxHeight: '92vh' }} onClick={e => e.stopPropagation()}>
            <button
              onClick={() => setZoomImage(null)}
              style={{
                position: 'absolute',
                top: -16,
                right: -16,
                background: '#ffffff',
                color: '#000000',
                border: 'none',
                borderRadius: '50%',
                width: 32,
                height: 32,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                zIndex: 10
              }}
              aria-label="Close zoom preview"
            >
              <X size={16} />
            </button>
            <img
              src={zoomImage}
              alt="Enlarged screenshot"
              style={{ maxWidth: '92vw', maxHeight: '90vh', objectFit: 'contain', borderRadius: 12, boxShadow: '0 12px 40px rgba(0,0,0,0.5)' }}
            />
          </div>
        </div>
      )}

      {/* Editorial Share Modal */}
      {site && (
        <ShareModal
          isOpen={shareModalOpen}
          onClose={() => setShareModalOpen(false)}
          title={`Share ${site.name}`}
          subtitle="Spread the word about this remarkable website from Browsey."
          text={`Check out ${site.name} on Browsey — ${site.tagline || 'A remarkable web experience.'}`}
        />
      )}

      {/* Unsaved Changes Confirmation Modal */}
      <UnsavedChangesModal
        open={showPromptModal}
        onConfirmLeave={handleConfirmLeave}
        onCancelStay={handleCancelStay}
        title="Unsaved Changes"
        message="You have filled in information in a review or website edit form. If you leave or close the page, your unsaved changes won't be saved."
      />
    </div>
  );
}
