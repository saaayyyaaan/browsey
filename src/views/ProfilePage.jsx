'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link } from '../compat/router';
import WebsiteCard from '../components/WebsiteCard';

import CollectionCard from '../components/CollectionCard';
import { Arrow, Spark, Globe, Plus, X, Check, Edit3, Calendar, Share } from '../components/Icons';
import * as api from '../api';
import { useStore } from '../store';
import { formatNumber, getInitialAvatar, formatDate } from '../data/utils';
import ImageCropModal from '../components/ImageCropModal';
import ShareModal from '../components/ShareModal';

// Helper for rendering social platform icons with brand colors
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
  return <Globe size={size} />;
}

export default function ProfilePage() {
  const { username } = useParams();
  const { user, setUser, notify, openAuthModal, requireVerification, isBookmarked } = useStore();
  const [profileUser, setProfileUser] = useState(null);
  const [savedSites, setSavedSites] = useState([]);
  const [listedSites, setListedSites] = useState([]);
  const [ownedSites, setOwnedSites] = useState([]);
  const [collections, setCollections] = useState([]);
  const [savedCollections, setSavedCollections] = useState([]);
  const [tab, setTab] = useState('listed');
  const [loading, setLoading] = useState(true);
  const [contentLoading, setContentLoading] = useState(true);
  const [followingLoading, setFollowingLoading] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [followModal, setFollowModal] = useState({ open: false, type: 'followers' });

  const activeSavedSites = savedSites.filter(s => isBookmarked(s.slug) || isBookmarked(s.id));

  const isOwn = Boolean(user && profileUser && (user.id === profileUser.id || user.username === profileUser.username));

  useEffect(() => {
    let isMounted = true;
    async function loadProfile() {
      setLoading(true);
      setContentLoading(true);
      try {
        const u = await api.getUserByUsername(username);
        if (!isMounted) return;
        setProfileUser(u);
        setLoading(false); // Unblock header immediately

        if (u) {
          const loggedInUser = user || (await api.getMe().catch(() => null))?.user;
          const isOwnerView = Boolean(loggedInUser && (loggedInUser.id === u.id || loggedInUser.username === u.username));
          const targetUserId = loggedInUser?.id || u.id;

          const [userBookmarks, sites, owned, cols, sCols] = await Promise.all([
            isOwnerView ? api.getUserBookmarks(targetUserId) : Promise.resolve([]),
            api.getUserWebsites(u.username),
            api.getUserOwnedWebsites(u.username),
            api.getUserCollections(u.username),
            isOwnerView ? api.getBookmarkedCollectionsByUser(targetUserId) : Promise.resolve([]),
          ]);

          if (!isMounted) return;

          setSavedSites(userBookmarks || []);
          setListedSites(sites || []);
          setOwnedSites(owned || []);
          setCollections(cols || []);
          setSavedCollections(sCols || []);
          setTab(isOwnerView ? 'saved' : 'owned');
        }
      } catch (err) {
        console.error('Failed to load profile:', err);
      } finally {
        if (isMounted) {
          setLoading(false);
          setContentLoading(false);
        }
      }
    }
    loadProfile();
    return () => { isMounted = false; };
  }, [username, user?.id, user?.username]);

  async function handleToggleFollow() {
    if (!requireVerification('follow users', handleToggleFollow)) return;
    if (followingLoading || !profileUser) return;
    setFollowingLoading(true);
    try {
      if (profileUser.isFollowing) {
        await api.unfollowUser(profileUser.id);
        setProfileUser(p => ({
          ...p,
          isFollowing: false,
          followerCount: Math.max(0, (p.followerCount || 1) - 1),
        }));
        notify(`Unfollowed @${profileUser.username}`);
      } else {
        await api.followUser(profileUser.id);
        setProfileUser(p => ({
          ...p,
          isFollowing: true,
          followerCount: (p.followerCount || 0) + 1,
        }));
        notify(`Following @${profileUser.username}`);
      }
    } catch (err) {
      console.error('Failed to toggle follow:', err);
    } finally {
      setFollowingLoading(false);
    }
  }

  if (loading) return (
    <div className="page-shell profile-page">
      <div className="profile-card skeleton-card">
        <div className="skeleton-banner"/>
        <div className="skeleton-avatar"/>
        <div className="skeleton-text" style={{width:180,height:22,marginTop:60}}/>
        <div className="skeleton-text" style={{width:120,height:14,marginTop:8}}/>
      </div>
    </div>
  );

  if (!profileUser) return (
    <div className="page-shell"><div className="empty-state">
      <h2>User not found</h2><Link to="/" className="outline-button">Go home <Arrow /></Link>
    </div></div>
  );

  const avatarUrl = profileUser.avatarUrl || getInitialAvatar(profileUser.displayName);

  const tabs = [
    ...(isOwn ? [{ id: 'saved', label: 'Saved', count: activeSavedSites.length }] : []),
    { id: 'owned', label: 'Owned Websites', count: ownedSites.length },
    { id: 'listed', label: 'Listed Websites', count: listedSites.length },
    { id: 'collections', label: 'Collections', count: collections.length },
  ];

  return (
    <div className="page-shell profile-page">
      {/* Banner */}
      <div className="profile-banner-wrap">
        <div
          className="profile-banner"
          style={profileUser.bannerUrl ? { backgroundImage: `url(${profileUser.bannerUrl})` } : {}}
        >
          {!profileUser.bannerUrl && (
            <div className="profile-banner-default">
              <div className="profile-banner-text-art">
                Ahead of the Curve
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Profile Card */}
      <div className="profile-card">
        <div className="profile-avatar-wrap">
          <img src={avatarUrl} alt={profileUser.displayName} className="profile-avatar" />
        </div>

        <div className="profile-info">
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
            <h1 className="profile-name">
              {profileUser.displayName}
            </h1>
            <span className="profile-username">
              @{profileUser.username}
            </span>
          </div>

          {profileUser.bio && (
            <p className="profile-bio">
              {profileUser.bio}
            </p>
          )}

          {/* Social Links */}
          {profileUser.socialLinks?.length > 0 && (
            <div className="profile-socials">
              {profileUser.socialLinks.map((s, idx) => (
                <a
                  key={idx}
                  href={s.url.startsWith('http') ? s.url : `https://${s.url}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="profile-social-link"
                  title={`${s.platform}: ${s.url}`}
                >
                  <SocialIcon platform={s.platform} size={14} />
                  <span>{s.platform}</span>
                </a>
              ))}
            </div>
          )}

          {/* Stats Bar */}
          <div className="profile-stats-editorial">
            <div
              className="profile-stat-item clickable"
              onClick={() => setFollowModal({ open: true, type: 'followers' })}
              style={{ cursor: 'pointer' }}
              title="View Followers"
            >
              <span className="stat-count">{formatNumber(profileUser.followerCount || 0)}</span>
              <span className="stat-label">Followers</span>
            </div>
            <div className="profile-stat-sep">•</div>
            <div
              className="profile-stat-item clickable"
              onClick={() => setFollowModal({ open: true, type: 'following' })}
              style={{ cursor: 'pointer' }}
              title="View Following"
            >
              <span className="stat-count">{formatNumber(profileUser.followingCount || 0)}</span>
              <span className="stat-label">Following</span>
            </div>
            {isOwn && (
              <>
                <div className="profile-stat-sep">•</div>
                <div className="profile-stat-item">
                  <span className="stat-count">{savedSites.length}</span>
                  <span className="stat-label">Saved</span>
                </div>
              </>
            )}
            <div className="profile-stat-sep">•</div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--muted)', fontWeight: 500 }}>
              <Calendar size={13} />
              <span>Joined {formatDate(profileUser.createdAt)}</span>
            </div>
          </div>

          {profileUser.badges?.length > 0 && (
            <div className="profile-badges">
              {profileUser.badges.map(b => (
                <span key={b.id} className="profile-badge" title={b.description}>
                  {b.name}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Profile Action Buttons */}
        <div className="profile-actions-area">
          {isOwn ? (
            <Link to="/settings/profile" className="profile-edit-btn" style={{ textDecoration: 'none' }}>
              <Edit3 size={13} />
              <span>Edit Profile</span>
            </Link>
          ) : (
            <button
              className={`profile-follow-btn ${profileUser.isFollowing ? 'following' : ''}`}
              onClick={handleToggleFollow}
              disabled={followingLoading}
            >
              {followingLoading ? 'Updating...' : profileUser.isFollowing ? 'Following' : '+ Follow'}
            </button>
          )}

          <button
            type="button"
            className="profile-share-btn"
            onClick={() => setShareModalOpen(true)}
            title="Share Profile"
          >
            <Share size={13} />
            <span>Share</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="profile-tabs">
        {tabs.map(t => (
          <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>
            {t.label}
            <span className="profile-tab-count">{t.count}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="profile-content">
        {contentLoading ? (
          tab === 'collections' ? (
            <div className="collection-grid full">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="skeleton-card" style={{ height: 180, borderRadius: 20 }} />
              ))}
            </div>
          ) : (
            <div className="site-grid">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="skeleton-card">
                  <div className="skeleton-cover" />
                  <div className="skeleton-body">
                    <div className="skeleton-header">
                      <div className="skeleton-avatar" />
                      <div className="skeleton-title" />
                    </div>
                    <div className="skeleton-line" />
                    <div className="skeleton-chips">
                      <div className="skeleton-chip" />
                      <div className="skeleton-chip" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <>
            {isOwn && tab === 'saved' && (
              savedSites.length > 0
                ? <div className="site-grid">{savedSites.map((s, idx) => <WebsiteCard key={s.id || s.slug || idx} site={s}/>)}</div>
                : <div className="empty-state">
                    <h3>No saved websites yet</h3>
                    <p>Start exploring to bookmark your favorites!</p>
                    <div style={{ marginTop: 16 }}>
                      <Link to="/explore" className="dark-button">Explore Websites <Arrow/></Link>
                    </div>
                  </div>
            )}

            {tab === 'owned' && (
              ownedSites.length > 0
                ? <div className="site-grid">{ownedSites.map(s => <WebsiteCard key={s.slug} site={s}/>)}</div>
                : <div className="empty-state">
                    <h3>No owned websites verified yet</h3>
                    <p>{isOwn ? "You haven't claimed or verified ownership of any websites yet." : `@${profileUser.username} has not verified ownership of any websites.`}</p>
                  </div>
            )}

            {tab === 'listed' && (
              listedSites.length > 0
                ? <div className="site-grid">{listedSites.map(s => <WebsiteCard key={s.slug} site={s}/>)}</div>
                : <div className="empty-state">
                    <h3>No websites listed yet</h3>
                    <p>{isOwn ? "You haven't submitted any websites to Browsey." : `@${profileUser.username} hasn't listed any websites.`}</p>
                    {isOwn && (
                      <div style={{ marginTop: 16 }}>
                        <Link to="/submit" className="dark-button"><Spark size={14}/> Submit a Website</Link>
                      </div>
                    )}
                  </div>
            )}

            {tab === 'collections' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
                {/* Created Collections */}
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 600, margin: '0 0 16px', color: 'var(--ink)' }}>
                    {isOwn ? 'My Collections' : `Collections by @${profileUser.username}`} ({collections.length})
                  </h3>
                  {collections.length > 0 ? (
                    <div className="collection-grid full" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 14 }}>
                      {collections.map(c => <CollectionCard key={c.id} collection={c} />)}
                    </div>
                  ) : (
                    <div className="cc-empty-websites-box" style={{ padding: '28px 20px' }}>
                      <p>{isOwn ? "You haven't created any collections yet." : `@${profileUser.username} has no public collections.`}</p>
                    </div>
                  )}
                </div>

                {/* Saved Collections (Only for Owner) */}
                {isOwn && (
                  <div>
                    <h3 style={{ fontSize: 16, fontWeight: 600, margin: '0 0 16px', color: 'var(--ink)' }}>
                      Saved Collections ({savedCollections.length})
                    </h3>
                    {savedCollections.length > 0 ? (
                      <div className="collection-grid full" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 14 }}>
                        {savedCollections.map(c => <CollectionCard key={c.id} collection={c} />)}
                      </div>
                    ) : (
                      <div className="cc-empty-websites-box" style={{ padding: '28px 20px' }}>
                        <p>You haven't saved any collections yet.</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Edit Profile Modal */}
      {editOpen && (
        <EditProfileModal
          user={profileUser}
          onClose={() => setEditOpen(false)}
          onSave={(u) => { setProfileUser(p => ({...p, ...u})); setUser(u); }}
          notify={notify}
        />
      )}

      {/* Followers & Following Modal */}
      {followModal.open && (
        <FollowModal
          profileUser={profileUser}
          currentUser={user}
          initialTab={followModal.type}
          onClose={() => setFollowModal({ open: false, type: 'followers' })}
          onUpdateProfileStats={setProfileUser}
          notify={notify}
          requireVerification={requireVerification}
        />
      )}

      {/* Share Profile Modal */}
      <ShareModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        title={`Share ${profileUser.displayName}`}
        subtitle={`Spread the word about @${profileUser.username}'s profile on Browsey.`}
        text={`Check out @${profileUser.username}'s profile on Browsey!`}
      />
    </div>
  );
}

/* ─── Followers / Following Modal ────────────────────────────── */
function FollowModal({
  profileUser,
  currentUser,
  initialTab = 'followers',
  onClose,
  onUpdateProfileStats,
  notify,
  requireVerification,
}) {
  const [activeTab, setActiveTab] = useState(initialTab); // 'followers' | 'following'
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const loadFollowData = useCallback(async () => {
    setLoading(true);
    try {
      const [fList, fgList] = await Promise.all([
        api.getUserFollowers(profileUser.username),
        api.getUserFollowing(profileUser.username),
      ]);
      const isOwnProfile = currentUser && profileUser && (currentUser.id === profileUser.id || currentUser.username === profileUser.username);
      setFollowers(fList || []);
      setFollowing((fgList || []).map(u => ({ ...u, isFollowing: isOwnProfile ? true : Boolean(u.isFollowing) })));
    } catch (err) {
      console.error('Failed to fetch follow list:', err);
    } finally {
      setLoading(false);
    }
  }, [profileUser.username, currentUser, profileUser]);

  useEffect(() => {
    loadFollowData();
  }, [loadFollowData]);

  const currentList = activeTab === 'followers' ? followers : following;
  const filteredList = currentList.filter(u => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (u.displayName && u.displayName.toLowerCase().includes(q)) ||
      (u.username && u.username.toLowerCase().includes(q))
    );
  });

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        background: 'rgba(0, 0, 0, 0.55)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 440,
          maxHeight: '80vh',
          background: 'var(--card-bg)',
          border: '1px solid var(--border)',
          borderRadius: 0,
          boxShadow: 'var(--shadow-lg)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header Tabs & Close */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px 12px',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <div style={{ display: 'flex', gap: 16 }}>
            <button
              type="button"
              onClick={() => setActiveTab('followers')}
              style={{
                background: 'none',
                border: 'none',
                padding: '4px 0',
                fontSize: 14,
                fontWeight: activeTab === 'followers' ? 700 : 500,
                color: activeTab === 'followers' ? 'var(--ink)' : 'var(--muted)',
                cursor: 'pointer',
                borderBottom: activeTab === 'followers' ? '2px solid var(--ink)' : '2px solid transparent',
              }}
            >
              Followers ({followers.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('following')}
              style={{
                background: 'none',
                border: 'none',
                padding: '4px 0',
                fontSize: 14,
                fontWeight: activeTab === 'following' ? 700 : 500,
                color: activeTab === 'following' ? 'var(--ink)' : 'var(--muted)',
                cursor: 'pointer',
                borderBottom: activeTab === 'following' ? '2px solid var(--ink)' : '2px solid transparent',
              }}
            >
              Following ({following.length})
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--muted)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 4,
              borderRadius: 0,
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Search Bar */}
        <div style={{ padding: '12px 16px 8px', borderBottom: '1px solid var(--line)' }}>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={`Search ${activeTab}...`}
            style={{
              width: '100%',
              padding: '9px 14px',
              borderRadius: 0,
              border: '1px solid var(--line)',
              background: 'var(--subtle)',
              color: 'var(--ink)',
              fontSize: 13,
              outline: 'none',
            }}
          />
        </div>

        {/* Scrollable User List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '10px 12px' }}>
          {loading ? (
            <div style={{ padding: '36px 0', textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>
              Loading...
            </div>
          ) : filteredList.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {filteredList.map(u => (
                <Link
                  key={u.id}
                  to={`/profile/${u.username}`}
                  onClick={onClose}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: 0,
                    textDecoration: 'none',
                    color: 'inherit',
                    transition: 'background 0.15s ease',
                  }}
                  className="follow-user-row"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                    <img
                      src={u.avatarUrl || getInitialAvatar(u.displayName)}
                      alt={u.displayName}
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 0,
                        objectFit: 'cover',
                        border: '1px solid var(--border)',
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {u.displayName}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        @{u.username}
                      </div>
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: 'var(--ink)',
                      padding: '4px 14px',
                      borderRadius: 0,
                      background: 'var(--subtle)',
                      border: '1px solid var(--border)',
                      flexShrink: 0,
                    }}
                  >
                    View
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div style={{ padding: '40px 16px', textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>
              {search.trim() ? 'No users found matching search.' : activeTab === 'followers' ? 'No followers yet.' : 'Not following anyone yet.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Edit Profile Modal ──────────────────────────────────────── */
function EditProfileModal({ user, onClose, onSave, notify }) {
  const [displayName, setDisplayName] = useState(user.displayName || '');
  const [bio, setBio] = useState(user.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl || '');
  const [bannerUrl, setBannerUrl] = useState(user.bannerUrl || '');
  const [socialLinks, setSocialLinks] = useState(user.socialLinks || []);
  const [loading, setLoading] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [error, setError] = useState('');
  const avatarInputRef = useRef(null);
  const bannerInputRef = useRef(null);

  // Close on Escape
  useEffect(() => {
    const h = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  function handleAddSocialLink() {
    setSocialLinks(s => [...s, { platform: 'github', url: '' }]);
  }

  function handleUpdateSocialLink(index, key, value) {
    setSocialLinks(s => {
      const copy = [...s];
      copy[index] = { ...copy[index], [key]: value };
      return copy;
    });
  }

  function handleRemoveSocialLink(index) {
    setSocialLinks(s => s.filter((_, i) => i !== index));
  }

  const [cropModal, setCropModal] = useState({ open: false, file: null, type: 'avatar' });

  function handleAvatarSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Profile picture must be 5MB or smaller. Please select an image under 5MB.');
      if (avatarInputRef.current) avatarInputRef.current.value = '';
      return;
    }
    setError('');
    setCropModal({ open: true, file, type: 'avatar' });
    if (avatarInputRef.current) avatarInputRef.current.value = '';
  }

  function handleBannerSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setError('Banner image must be 10MB or smaller. Please select an image under 10MB.');
      if (bannerInputRef.current) bannerInputRef.current.value = '';
      return;
    }
    setError('');
    setCropModal({ open: true, file, type: 'banner' });
    if (bannerInputRef.current) bannerInputRef.current.value = '';
  }

  async function handleCropComplete(croppedFile) {
    const isAvatar = cropModal.type === 'avatar';
    setCropModal({ open: false, file: null, type: 'avatar' });

    if (isAvatar) {
      setUploadingAvatar(true);
      setError('');
      try {
        const url = await api.uploadImage(croppedFile, 'avatars');
        setAvatarUrl(url);
        notify('Avatar updated!');
      } catch (err) {
        setError(err.message || 'Failed to upload avatar');
      } finally {
        setUploadingAvatar(false);
      }
    } else {
      setUploadingBanner(true);
      setError('');
      try {
        const url = await api.uploadImage(croppedFile, 'banners');
        setBannerUrl(url);
        notify('Banner updated!');
      } catch (err) {
        setError(err.message || 'Failed to upload banner');
      } finally {
        setUploadingBanner(false);
      }
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!displayName.trim()) { setError('Display name is required'); return; }
    setLoading(true);
    setError('');
    try {
      const res = await api.updateProfile({
        displayName: displayName.trim(),
        bio: bio.trim(),
        avatarUrl: avatarUrl.trim(),
        bannerUrl: bannerUrl.trim(),
        socialLinks: socialLinks.filter(l => l.url.trim()),
      });
      onSave(res.user);
      notify('Profile updated!');
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  }

  const avatarPreview = avatarUrl || getInitialAvatar(displayName || 'U');

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content edit-profile-modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">
          <X size={16} />
        </button>

        <div className="edit-profile-header">
          <h2>Edit Profile</h2>
          <p>Customize how others see you on Browsey</p>
        </div>

        {error && (
          <div className="auth-error">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5"/><path d="M8 5v3.5M8 10.5v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="edit-profile-form">
          {/* Banner Preview */}
          <div className="edit-banner-preview">
            <div className="edit-banner-img" style={bannerUrl ? { backgroundImage: `url(${bannerUrl})` } : {}}>
              {!bannerUrl && <span className="edit-banner-placeholder">Banner Preview (3:1 ratio recommended)</span>}
            </div>
            <div className="edit-avatar-preview">
              <img src={avatarPreview} alt="Avatar preview" />
            </div>
          </div>

          <div className="form-group">
            <label>Profile Picture / Avatar <span className="label-hint">(Max 5MB)</span></label>
            <div className="upload-input-row">
              <input type="file" ref={avatarInputRef} onChange={handleAvatarSelect} accept="image/*" style={{ display: 'none' }} />
              <button type="button" className="outline-button upload-btn" onClick={() => avatarInputRef.current?.click()} disabled={uploadingAvatar}>
                {uploadingAvatar ? 'Uploading...' : (avatarUrl ? 'Change Avatar' : 'Upload Avatar')}
              </button>
              {avatarUrl && (
                <button type="button" className="outline-button upload-btn remove-btn" onClick={() => setAvatarUrl('')}>
                  Remove
                </button>
              )}
            </div>
          </div>

          <div className="form-group">
            <label>Banner Image <span className="label-hint">(3:1 ratio, Max 10MB)</span></label>
            <div className="upload-input-row">
              <input type="file" ref={bannerInputRef} onChange={handleBannerSelect} accept="image/*" style={{ display: 'none' }} />
              <button type="button" className="outline-button upload-btn" onClick={() => bannerInputRef.current?.click()} disabled={uploadingBanner}>
                {uploadingBanner ? 'Uploading...' : (bannerUrl ? 'Change Banner' : 'Upload Banner')}
              </button>
              {bannerUrl && (
                <button type="button" className="outline-button upload-btn remove-btn" onClick={() => setBannerUrl('')}>
                  Remove
                </button>
              )}
            </div>
          </div>

          <div className="form-group">
            <label>Display Name</label>
            <div className="input-wrap">
              <svg className="input-icon" width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="5" r="3" stroke="currentColor" strokeWidth="1.2"/><path d="M2.5 14c0-3 2.5-5 5.5-5s5.5 2 5.5 5" stroke="currentColor" strokeWidth="1.2"/></svg>
              <input type="text" value={displayName} onChange={e => setDisplayName(e.target.value)} required/>
            </div>
          </div>

          <div className="form-group">
            <label>Bio</label>
            <textarea
              className="edit-bio-input"
              placeholder="Tell others about yourself..."
              value={bio}
              onChange={e => setBio(e.target.value)}
              rows={3}
              maxLength={180}
            />
            <span className="bio-counter">{bio.length}/180</span>
          </div>

          {/* Social Links Editor */}
          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <label style={{ margin: 0 }}>Social Links</label>
              <button type="button" className="outline-button" style={{ padding: '4px 10px', fontSize: 12 }} onClick={handleAddSocialLink}>
                <Plus size={12}/> Add Link
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {socialLinks.map((link, i) => (
                <div key={i} className="upload-input-row">
                  <select
                    value={link.platform}
                    onChange={e => handleUpdateSocialLink(i, 'platform', e.target.value)}
                    style={{ height: 38, padding: '0 8px', borderRadius: 8, background: 'var(--card-bg)', border: '1px solid var(--border)' }}
                  >
                    <option value="github">GitHub</option>
                    <option value="instagram">Instagram</option>
                    <option value="x">X / Twitter</option>
                    <option value="facebook">Facebook</option>
                    <option value="linkedin">LinkedIn</option>
                    <option value="youtube">YouTube</option>
                    <option value="discord">Discord</option>
                    <option value="website">Website</option>
                    <option value="other">Other</option>
                  </select>
                  <input
                    type="text"
                    placeholder="https://..."
                    value={link.url}
                    onChange={e => handleUpdateSocialLink(i, 'url', e.target.value)}
                    className="flex-1"
                    style={{ height: 38, padding: '0 12px', borderRadius: 8, background: 'var(--card-bg)', border: '1px solid var(--border)' }}
                  />
                  <button type="button" className="outline-button" style={{ padding: '0 10px', height: 38 }} onClick={() => handleRemoveSocialLink(i)}>
                    <X size={14}/>
                  </button>
                </div>
              ))}
              {socialLinks.length === 0 && (
                <p style={{ fontSize: 12, color: 'var(--muted)', margin: 0 }}>No social links added yet.</p>
              )}
            </div>
          </div>

          <div className="edit-profile-actions">
            <button type="button" className="outline-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? <span className="auth-spinner"/> : null}
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>

      {cropModal.open && (
        <ImageCropModal
          file={cropModal.file}
          type={cropModal.type}
          onCancel={() => setCropModal({ open: false, file: null, type: 'avatar' })}
          onCropComplete={handleCropComplete}
        />
      )}
    </div>
  );
}
