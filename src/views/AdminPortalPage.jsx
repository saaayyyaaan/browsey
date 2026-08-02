'use client';

import React, { useState, useEffect } from 'react';
import * as api from '../api';
import { Logo, Arrow, Check, X, Search, Spark, Plus, Trash, Edit, ExternalLink, Shield } from '../components/Icons';
import { Link } from '../compat/router';

export default function AdminPortalPage() {
  // Auth state
  const [authenticated, setAuthenticated] = useState(false);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [adminUser, setAdminUser] = useState(null);

  // Login Form state
  const [email, setEmail] = useState('sayan@browsey.space');
  const [password, setPassword] = useState('Sayan@145890');
  const [authStep, setAuthStep] = useState(1); // 1: Email+Pass, 2: 2FA TOTP
  const [tempToken, setTempToken] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [setupTotp, setSetupTotp] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [secretKey, setSecretKey] = useState('');
  const [loginError, setLoginError] = useState('');
  const [submittingAuth, setSubmittingAuth] = useState(false);

  // Active Tab
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'users' | 'websites' | 'collections' | 'blogs'

  // Data states
  const [stats, setStats] = useState(null);
  const [loadingData, setLoadingData] = useState(false);

  // Users state
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [editUserModal, setEditUserModal] = useState(false);

  // Websites state
  const [websitesList, setWebsitesList] = useState([]);
  const [websiteSearch, setWebsiteSearch] = useState('');
  const [websiteStatusFilter, setWebsiteStatusFilter] = useState('all');
  const [selectedWebsite, setSelectedWebsite] = useState(null);
  const [editWebsiteModal, setEditWebsiteModal] = useState(false);

  // Collections state
  const [collectionsList, setCollectionsList] = useState([]);
  const [collectionSearch, setCollectionSearch] = useState('');
  const [selectedCollection, setSelectedCollection] = useState(null);
  const [editCollectionModal, setEditCollectionModal] = useState(false);

  // Blogs state
  const [blogsList, setBlogsList] = useState([]);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [editBlogModal, setEditBlogModal] = useState(false);
  const [blogFormData, setBlogFormData] = useState({
    id: '', title: '', slug: '', subtitle: '', category: 'Editorial', author: 'Sayan Maitra', coverImage: '', content: '', status: 'published'
  });

  // Check admin session on mount
  useEffect(() => {
    async function checkAdmin() {
      try {
        const res = await api.getAdminSession();
        if (res?.authenticated) {
          setAuthenticated(true);
          setAdminUser(res.admin);
        }
      } catch (err) {
        setAuthenticated(false);
      } finally {
        setLoadingAuth(false);
      }
    }
    checkAdmin();
  }, []);

  // Fetch tab data when authenticated or activeTab changes
  useEffect(() => {
    if (!authenticated) return;
    loadTabData(activeTab);
  }, [authenticated, activeTab]);

  async function loadTabData(tab) {
    setLoadingData(true);
    try {
      if (tab === 'overview') {
        const [st, pendingWs] = await Promise.all([
          api.getAdminStats(),
          api.getAdminWebsites({ status: 'pending', limit: 10 }),
        ]);
        setStats(st);
        setWebsitesList(pendingWs.data || []);
      } else if (tab === 'users') {
        const res = await api.getAdminUsers({ search: userSearch });
        setUsers(res.data || []);
      } else if (tab === 'websites') {
        const res = await api.getAdminWebsites({ search: websiteSearch, status: websiteStatusFilter });
        setWebsitesList(res.data || []);
      } else if (tab === 'collections') {
        const res = await api.getAdminCollections({ search: collectionSearch });
        setCollectionsList(res.data || []);
      } else if (tab === 'blogs') {
        const res = await api.getAdminBlogs();
        setBlogsList(res.posts || []);
      }
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoadingData(false);
    }
  }

  // Handle Step 1 Login
  async function handleLoginStep1(e) {
    e.preventDefault();
    setLoginError('');
    setSubmittingAuth(true);
    try {
      const res = await api.adminLoginStep1(email, password);
      setTempToken(res.tempToken);
      setSetupTotp(res.setupTotp);
      if (res.qrCodeUrl) setQrCodeUrl(res.qrCodeUrl);
      if (res.secretKey) setSecretKey(res.secretKey);
      setAuthStep(2);
    } catch (err) {
      setLoginError(err.message || 'Invalid admin credentials');
    } finally {
      setSubmittingAuth(false);
    }
  }

  // Handle Step 2 2FA TOTP Verification
  async function handleVerify2FA(e) {
    e.preventDefault();
    setLoginError('');
    setSubmittingAuth(true);
    try {
      const res = await api.adminVerify2FA(tempToken, totpCode);
      if (res.success) {
        setAuthenticated(true);
        setAdminUser(res.user);
      }
    } catch (err) {
      setLoginError(err.message || 'Invalid 6-digit Google Authenticator code');
    } finally {
      setSubmittingAuth(false);
    }
  }

  // Admin Logout
  async function handleLogout() {
    await api.adminLogout();
    setAuthenticated(false);
    setAdminUser(null);
    setAuthStep(1);
    setTotpCode('');
  }

  // User Actions
  async function handleSaveUser(e) {
    e.preventDefault();
    if (!selectedUser) return;
    try {
      await api.updateAdminUser(selectedUser.id, selectedUser);
      setEditUserModal(false);
      loadTabData('users');
    } catch (err) {
      alert(err.message || 'Failed to update user');
    }
  }

  async function handleDeleteUser(userId) {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.deleteAdminUser(userId);
      setEditUserModal(false);
      loadTabData('users');
    } catch (err) {
      alert(err.message || 'Failed to delete user');
    }
  }

  // Website Actions
  async function handleSaveWebsite(e) {
    e.preventDefault();
    if (!selectedWebsite) return;
    try {
      await api.updateAdminWebsite(selectedWebsite.id, selectedWebsite);
      setEditWebsiteModal(false);
      loadTabData(activeTab);
    } catch (err) {
      alert(err.message || 'Failed to update website');
    }
  }

  async function handleDeleteWebsite(siteId) {
    if (!confirm('Are you sure you want to delete this website?')) return;
    try {
      await api.deleteAdminWebsite(siteId);
      setEditWebsiteModal(false);
      loadTabData(activeTab);
    } catch (err) {
      alert(err.message || 'Failed to delete website');
    }
  }

  // Collection Actions
  async function handleSaveCollection(e) {
    e.preventDefault();
    if (!selectedCollection) return;
    try {
      await api.updateAdminCollection(selectedCollection.id, selectedCollection);
      setEditCollectionModal(false);
      loadTabData('collections');
    } catch (err) {
      alert(err.message || 'Failed to update collection');
    }
  }

  async function handleDeleteCollection(colId) {
    if (!confirm('Are you sure you want to delete this collection?')) return;
    try {
      await api.deleteAdminCollection(colId);
      setEditCollectionModal(false);
      loadTabData('collections');
    } catch (err) {
      alert(err.message || 'Failed to delete collection');
    }
  }

  // Blog Actions
  function openCreateBlogModal() {
    setBlogFormData({
      id: '', title: '', slug: '', subtitle: '', category: 'Editorial', author: 'Sayan Maitra', coverImage: '', content: '', status: 'published'
    });
    setSelectedBlog(null);
    setEditBlogModal(true);
  }

  function openEditBlogModal(post) {
    setSelectedBlog(post);
    setBlogFormData({ ...post });
    setEditBlogModal(true);
  }

  async function handleSaveBlog(e) {
    e.preventDefault();
    try {
      if (selectedBlog) {
        await api.updateAdminBlog(selectedBlog.id, blogFormData);
      } else {
        await api.createAdminBlog(blogFormData);
      }
      setEditBlogModal(false);
      loadTabData('blogs');
    } catch (err) {
      alert(err.message || 'Failed to save blog post');
    }
  }

  async function handleDeleteBlog(postId) {
    if (!confirm('Are you sure you want to delete this blog post?')) return;
    try {
      await api.deleteAdminBlog(postId);
      setEditBlogModal(false);
      loadTabData('blogs');
    } catch (err) {
      alert(err.message || 'Failed to delete blog post');
    }
  }

  // ── Render Unauthenticated Gateway ──────────────────────────────────────────
  if (loadingAuth) {
    return (
      <div className="admin-loading-screen" style={{ minHeight: '100vh', background: '#050505', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888' }}>
        <div style={{ textAlign: 'center' }}>
          <Logo size={40} />
          <p style={{ marginTop: 16, fontSize: 14 }}>Verifying admin authorization...</p>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="admin-login-wrapper" style={{ minHeight: '100vh', background: '#050505', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <div className="admin-login-card" style={{ width: '100%', maxWidth: 440, background: '#0c0c0c', border: '1px solid #1f1f1f', borderRadius: 24, padding: 36, boxShadow: '0 24px 48px rgba(0,0,0,0.8)' }}>
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{ display: 'inline-flex', padding: 12, borderRadius: 20, background: '#141414', border: '1px solid #262626', marginBottom: 16 }}>
              <Shield size={28} style={{ color: '#10b981' }} />
            </div>
            <h1 style={{ fontFamily: 'var(--serif)', fontSize: 32, fontWeight: 400, color: '#fff', margin: '0 0 6px' }}>Browsey <em>Admin Gateway.</em></h1>
            <p style={{ fontSize: 13, color: '#888', margin: 0 }}>Restricted access for Sayan (`sayan@browsey.space`)</p>
          </div>

          {loginError && (
            <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.25)', color: '#f87171', padding: '12px 16px', borderRadius: 14, fontSize: 13, marginBottom: 20 }}>
              {loginError}
            </div>
          )}

          {authStep === 1 ? (
            <form onSubmit={handleLoginStep1}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#aaa', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Admin Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  style={{ width: '100%', height: 44, padding: '0 14px', background: '#141414', border: '1px solid #262626', borderRadius: 12, color: '#fff', fontSize: 14 }}
                />
              </div>

              <div style={{ marginBottom: 24 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#aaa', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  style={{ width: '100%', height: 44, padding: '0 14px', background: '#141414', border: '1px solid #262626', borderRadius: 12, color: '#fff', fontSize: 14 }}
                />
              </div>

              <button
                type="submit"
                disabled={submittingAuth}
                style={{ width: '100%', height: 46, background: '#fff', color: '#000', border: 'none', borderRadius: 14, fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
              >
                {submittingAuth ? 'Verifying Credentials...' : 'Continue to 2FA Verification →'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerify2FA}>
              {setupTotp && (
                <div style={{ textAlign: 'center', marginBottom: 20, padding: 16, background: '#141414', borderRadius: 16, border: '1px solid #262626' }}>
                  <p style={{ fontSize: 12, color: '#10b981', fontWeight: 700, margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Initial 2FA Setup — Scan with Google Authenticator</p>
                  {qrCodeUrl && <img src={qrCodeUrl} alt="2FA QR Code" style={{ width: 160, height: 160, borderRadius: 12, margin: '0 auto 10px', display: 'block' }} />}
                  <p style={{ fontSize: 11, color: '#aaa', margin: 0 }}>Secret Key: <code style={{ color: '#fff', background: '#222', padding: '2px 6px', borderRadius: 4 }}>{secretKey}</code></p>
                </div>
              )}

              <div style={{ marginBottom: 24 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#aaa', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>6-Digit Google Authenticator Code</label>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="123456"
                  value={totpCode}
                  onChange={e => setTotpCode(e.target.value.replace(/\D/g, ''))}
                  autoFocus
                  required
                  style={{ width: '100%', height: 50, padding: '0 14px', background: '#141414', border: '1px solid #10b981', borderRadius: 14, color: '#fff', fontSize: 22, fontWeight: 700, textAlign: 'center', letterSpacing: '0.3em' }}
                />
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  onClick={() => setAuthStep(1)}
                  style={{ flex: 1, height: 46, background: '#181818', color: '#aaa', border: '1px solid #262626', borderRadius: 14, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
                >
                  ← Back
                </button>
                <button
                  type="submit"
                  disabled={submittingAuth || totpCode.length !== 6}
                  style={{ flex: 2, height: 46, background: '#10b981', color: '#000', border: 'none', borderRadius: 14, fontSize: 14, fontWeight: 700, cursor: 'pointer' }}
                >
                  {submittingAuth ? 'Verifying 2FA...' : 'Authenticate Admin'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  // ── Render Authenticated Workspace ──────────────────────────────────────────
  return (
    <div className="admin-workspace" style={{ minHeight: '100vh', background: '#050505', color: '#fff', fontFamily: 'Inter, sans-serif' }}>
      {/* Admin Top Header */}
      <header style={{ height: 70, borderBottom: '1px solid #1a1a1a', background: '#090909', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Logo size={24} />
          <span style={{ fontFamily: 'Plus Jakarta Sans', fontSize: 18, fontWeight: 800 }}>browsey</span>
          <span style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#10b981', fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, letterSpacing: '0.05em' }}>
            ● ADMIN PORTAL (2FA VERIFIED)
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: 13, color: '#aaa' }}>Logged in as <strong style={{ color: '#fff' }}>Sayan</strong> ({adminUser?.email || 'sayan@browsey.space'})</span>
          <button onClick={handleLogout} style={{ background: '#1a1a1a', border: '1px solid #282828', color: '#fff', padding: '6px 14px', borderRadius: 12, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
            Sign Out
          </button>
        </div>
      </header>

      {/* Admin Navigation Tabs */}
      <div style={{ background: '#090909', borderBottom: '1px solid #1a1a1a', padding: '0 32px' }}>
        <div style={{ display: 'flex', gap: 24 }}>
          {[
            { id: 'overview', label: '📊 Overview' },
            { id: 'users', label: '👥 Users' },
            { id: 'websites', label: '🌐 Websites' },
            { id: 'collections', label: '📚 Collections' },
            { id: 'blogs', label: '✍️ Blog Posts' },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              style={{
                padding: '16px 0',
                background: 'none',
                border: 'none',
                borderBottom: activeTab === t.id ? '2px solid #fff' : '2px solid transparent',
                color: activeTab === t.id ? '#fff' : '#777',
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Tab Content */}
      <main style={{ padding: 32, maxWidth: 1400, margin: '0 auto' }}>
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div>
            <h2 style={{ fontFamily: 'var(--serif)', fontSize: 32, fontWeight: 400, margin: '0 0 24px' }}>Platform <em>Overview.</em></h2>
            
            {stats && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 40 }}>
                {[
                  { label: 'Registered Users', val: stats.totalUsers, icon: '👥' },
                  { label: 'Total Websites', val: stats.totalWebsites, icon: '🌐' },
                  { label: 'Pending Approvals', val: stats.pendingWebsites, icon: '⏳', highlight: stats.pendingWebsites > 0 },
                  { label: 'Collections', val: stats.totalCollections, icon: '📚' },
                  { label: 'User Reviews', val: stats.totalReviews, icon: '⭐' },
                  { label: 'Total Likes', val: stats.totalLikes, icon: '❤️' },
                ].map((s, i) => (
                  <div key={i} style={{ background: s.highlight ? 'rgba(245, 158, 11, 0.1)' : '#0c0c0c', border: s.highlight ? '1px solid rgba(245, 158, 11, 0.3)' : '1px solid #1a1a1a', borderRadius: 18, padding: 20 }}>
                    <div style={{ fontSize: 20, marginBottom: 8 }}>{s.icon}</div>
                    <div style={{ fontSize: 28, fontWeight: 800, color: s.highlight ? '#f59e0b' : '#fff' }}>{s.val}</div>
                    <div style={{ fontSize: 12, color: '#888', fontWeight: 600, marginTop: 4 }}>{s.label}</div>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 24 }}>
              <div style={{ background: '#0c0c0c', border: '1px solid #1a1a1a', borderRadius: 20, padding: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Pending Website Approvals</h3>
                  <button onClick={() => setActiveTab('websites')} style={{ background: '#181818', border: '1px solid #262626', color: '#fff', padding: '6px 12px', borderRadius: 10, fontSize: 12, cursor: 'pointer' }}>View All Websites</button>
                </div>

                {websitesList.length === 0 ? (
                  <p style={{ color: '#666', fontSize: 14 }}>No pending websites to review.</p>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, textAlign: 'left' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid #1a1a1a', color: '#888' }}>
                          <th style={{ padding: 12 }}>Site</th>
                          <th style={{ padding: 12 }}>URL</th>
                          <th style={{ padding: 12 }}>Status</th>
                          <th style={{ padding: 12 }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {websitesList.map(w => (
                          <tr key={w.id} style={{ borderBottom: '1px solid #141414' }}>
                            <td style={{ padding: 12, fontWeight: 600 }}>{w.name}</td>
                            <td style={{ padding: 12, color: '#888' }}>{w.url}</td>
                            <td style={{ padding: 12 }}><span style={{ background: '#f59e0b22', color: '#f59e0b', padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>{w.status}</span></td>
                            <td style={{ padding: 12 }}>
                              <button onClick={() => { setSelectedWebsite(w); setEditWebsiteModal(true); }} style={{ background: '#fff', color: '#000', border: 'none', padding: '4px 10px', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Review / Edit</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* USERS TAB */}
        {activeTab === 'users' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <div>
                <h2 style={{ fontFamily: 'var(--serif)', fontSize: 32, fontWeight: 400, margin: '0 0 6px' }}>Registered <em>Users.</em></h2>
                <p style={{ fontSize: 13, color: '#888', margin: 0 }}>View, edit profiles, banners, avatars, bios, roles, and user submissions.</p>
              </div>

              <div style={{ width: 300, position: 'relative' }}>
                <input
                  type="text"
                  placeholder="Search by username, email..."
                  value={userSearch}
                  onChange={e => setUserSearch(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && loadTabData('users')}
                  style={{ width: '100%', height: 40, padding: '0 14px', background: '#0c0c0c', border: '1px solid #1f1f1f', borderRadius: 12, color: '#fff', fontSize: 13 }}
                />
              </div>
            </div>

            <div style={{ background: '#0c0c0c', border: '1px solid #1a1a1a', borderRadius: 20, overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #1a1a1a', background: '#080808', color: '#888' }}>
                    <th style={{ padding: 14 }}>User</th>
                    <th style={{ padding: 14 }}>Email</th>
                    <th style={{ padding: 14 }}>Role</th>
                    <th style={{ padding: 14 }}>Websites</th>
                    <th style={{ padding: 14 }}>Collections</th>
                    <th style={{ padding: 14 }}>Joined</th>
                    <th style={{ padding: 14 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} style={{ borderBottom: '1px solid #141414' }}>
                      <td style={{ padding: 14 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#222', backgroundImage: u.avatarUrl ? `url(${u.avatarUrl})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center', flexShrink: 0 }} />
                          <div>
                            <div style={{ fontWeight: 700, color: '#fff' }}>{u.displayName || u.username}</div>
                            <div style={{ fontSize: 11, color: '#777' }}>@{u.username}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: 14, color: '#aaa' }}>{u.email || '—'}</td>
                      <td style={{ padding: 14 }}>
                        <span style={{ background: u.role === 'admin' ? 'rgba(16, 185, 129, 0.2)' : '#181818', color: u.role === 'admin' ? '#10b981' : '#aaa', padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
                          {u.role}
                        </span>
                      </td>
                      <td style={{ padding: 14, fontWeight: 600 }}>{u.websitesCount}</td>
                      <td style={{ padding: 14, fontWeight: 600 }}>{u.collectionsCount}</td>
                      <td style={{ padding: 14, color: '#777', fontSize: 12 }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td style={{ padding: 14 }}>
                        <button
                          onClick={() => { setSelectedUser({ ...u }); setEditUserModal(true); }}
                          style={{ background: '#181818', border: '1px solid #282828', color: '#fff', padding: '5px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer', marginRight: 8 }}
                        >
                          Edit Profile
                        </button>
                        <button
                          onClick={() => handleDeleteUser(u.id)}
                          style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#ef4444', padding: '5px 10px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* WEBSITES TAB */}
        {activeTab === 'websites' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <div>
                <h2 style={{ fontFamily: 'var(--serif)', fontSize: 32, fontWeight: 400, margin: '0 0 6px' }}>Websites <em>Directory.</em></h2>
                <p style={{ fontSize: 13, color: '#888', margin: 0 }}>Full edit access, status moderation, trending/featured toggles, media management.</p>
              </div>

              <div style={{ display: 'flex', gap: 12 }}>
                <select
                  value={websiteStatusFilter}
                  onChange={e => { setWebsiteStatusFilter(e.target.value); }}
                  style={{ height: 40, padding: '0 12px', background: '#0c0c0c', border: '1px solid #1f1f1f', borderRadius: 12, color: '#fff', fontSize: 13 }}
                >
                  <option value="all">All Statuses</option>
                  <option value="published">Published</option>
                  <option value="pending">Pending</option>
                  <option value="draft">Draft</option>
                  <option value="rejected">Rejected</option>
                </select>

                <input
                  type="text"
                  placeholder="Search websites..."
                  value={websiteSearch}
                  onChange={e => setWebsiteSearch(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && loadTabData('websites')}
                  style={{ width: 260, height: 40, padding: '0 14px', background: '#0c0c0c', border: '1px solid #1f1f1f', borderRadius: 12, color: '#fff', fontSize: 13 }}
                />
              </div>
            </div>

            <div style={{ background: '#0c0c0c', border: '1px solid #1a1a1a', borderRadius: 20, overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #1a1a1a', background: '#080808', color: '#888' }}>
                    <th style={{ padding: 14 }}>Website</th>
                    <th style={{ padding: 14 }}>Status</th>
                    <th style={{ padding: 14 }}>Flags</th>
                    <th style={{ padding: 14 }}>Likes / Saves</th>
                    <th style={{ padding: 14 }}>Created</th>
                    <th style={{ padding: 14 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {websitesList.map(w => (
                    <tr key={w.id} style={{ borderBottom: '1px solid #141414' }}>
                      <td style={{ padding: 14 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div style={{ width: 36, height: 36, borderRadius: 8, background: '#1a1a1a', backgroundImage: w.coverImage || w.favicon ? `url(${w.coverImage || w.favicon})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center', flexShrink: 0 }} />
                          <div>
                            <div style={{ fontWeight: 700, color: '#fff' }}>{w.name}</div>
                            <a href={w.url} target="_blank" rel="noreferrer" style={{ fontSize: 11, color: '#888', textDecoration: 'none' }}>{w.url} ↗</a>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: 14 }}>
                        <span style={{
                          background: w.status === 'published' ? 'rgba(16,185,129,0.15)' : w.status === 'pending' ? 'rgba(245,158,11,0.15)' : '#1a1a1a',
                          color: w.status === 'published' ? '#10b981' : w.status === 'pending' ? '#f59e0b' : '#aaa',
                          padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700
                        }}>
                          {w.status}
                        </span>
                      </td>
                      <td style={{ padding: 14 }}>
                        <div style={{ display: 'flex', gap: 4 }}>
                          {w.isTrending && <span style={{ background: '#ef444422', color: '#ef4444', padding: '2px 6px', borderRadius: 4, fontSize: 10, fontWeight: 700 }}>Trending</span>}
                          {w.isFeatured && <span style={{ background: '#3b82f622', color: '#3b82f6', padding: '2px 6px', borderRadius: 4, fontSize: 10, fontWeight: 700 }}>Featured</span>}
                        </div>
                      </td>
                      <td style={{ padding: 14, color: '#aaa' }}>❤️ {w.likeCount || 0} / 🔖 {w.bookmarkCount || 0}</td>
                      <td style={{ padding: 14, color: '#777', fontSize: 12 }}>{new Date(w.createdAt).toLocaleDateString()}</td>
                      <td style={{ padding: 14 }}>
                        <button
                          onClick={() => { setSelectedWebsite({ ...w }); setEditWebsiteModal(true); }}
                          style={{ background: '#fff', color: '#000', border: 'none', padding: '5px 12px', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer', marginRight: 8 }}
                        >
                          Edit Site
                        </button>
                        <button
                          onClick={() => handleDeleteWebsite(w.id)}
                          style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#ef4444', padding: '5px 10px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* COLLECTIONS TAB */}
        {activeTab === 'collections' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <div>
                <h2 style={{ fontFamily: 'var(--serif)', fontSize: 32, fontWeight: 400, margin: '0 0 6px' }}>Curated <em>Collections.</em></h2>
                <p style={{ fontSize: 13, color: '#888', margin: 0 }}>Manage community collections, featured status, cover artwork, and content.</p>
              </div>

              <div style={{ width: 300 }}>
                <input
                  type="text"
                  placeholder="Search collections..."
                  value={collectionSearch}
                  onChange={e => setCollectionSearch(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && loadTabData('collections')}
                  style={{ width: '100%', height: 40, padding: '0 14px', background: '#0c0c0c', border: '1px solid #1f1f1f', borderRadius: 12, color: '#fff', fontSize: 13 }}
                />
              </div>
            </div>

            <div style={{ background: '#0c0c0c', border: '1px solid #1a1a1a', borderRadius: 20, overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #1a1a1a', background: '#080808', color: '#888' }}>
                    <th style={{ padding: 14 }}>Collection</th>
                    <th style={{ padding: 14 }}>Featured</th>
                    <th style={{ padding: 14 }}>Created Date</th>
                    <th style={{ padding: 14 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {collectionsList.map(c => (
                    <tr key={c.id} style={{ borderBottom: '1px solid #141414' }}>
                      <td style={{ padding: 14 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div style={{ width: 44, height: 30, borderRadius: 6, background: '#222', backgroundImage: c.coverImage ? `url(${c.coverImage})` : 'none', backgroundSize: 'cover', flexShrink: 0 }} />
                          <div>
                            <div style={{ fontWeight: 700, color: '#fff' }}>{c.title}</div>
                            <div style={{ fontSize: 11, color: '#777' }}>{c.description ? c.description.slice(0, 50) + '...' : 'No description'}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: 14 }}>
                        {c.isFeatured ? <span style={{ background: '#3b82f622', color: '#3b82f6', padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>Featured</span> : <span style={{ color: '#666' }}>Standard</span>}
                      </td>
                      <td style={{ padding: 14, color: '#777', fontSize: 12 }}>{new Date(c.createdAt).toLocaleDateString()}</td>
                      <td style={{ padding: 14 }}>
                        <button
                          onClick={() => { setSelectedCollection({ ...c }); setEditCollectionModal(true); }}
                          style={{ background: '#181818', border: '1px solid #282828', color: '#fff', padding: '5px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer', marginRight: 8 }}
                        >
                          Edit Collection
                        </button>
                        <button
                          onClick={() => handleDeleteCollection(c.id)}
                          style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#ef4444', padding: '5px 10px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* BLOG POSTS TAB */}
        {activeTab === 'blogs' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <div>
                <h2 style={{ fontFamily: 'var(--serif)', fontSize: 32, fontWeight: 400, margin: '0 0 6px' }}>Blog &amp; <em>Articles.</em></h2>
                <p style={{ fontSize: 13, color: '#888', margin: 0 }}>Write and publish editorial blog posts, product announcements, and design articles.</p>
              </div>

              <button
                onClick={openCreateBlogModal}
                style={{ background: '#fff', color: '#000', border: 'none', padding: '10px 18px', borderRadius: 14, fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
              >
                + Write New Blog Post
              </button>
            </div>

            <div style={{ background: '#0c0c0c', border: '1px solid #1a1a1a', borderRadius: 20, overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #1a1a1a', background: '#080808', color: '#888' }}>
                    <th style={{ padding: 14 }}>Article</th>
                    <th style={{ padding: 14 }}>Category</th>
                    <th style={{ padding: 14 }}>Author</th>
                    <th style={{ padding: 14 }}>Status</th>
                    <th style={{ padding: 14 }}>Published Date</th>
                    <th style={{ padding: 14 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {blogsList.map(post => (
                    <tr key={post.id} style={{ borderBottom: '1px solid #141414' }}>
                      <td style={{ padding: 14 }}>
                        <div style={{ fontWeight: 700, color: '#fff' }}>{post.title}</div>
                        <div style={{ fontSize: 11, color: '#777' }}>/{post.slug}</div>
                      </td>
                      <td style={{ padding: 14, color: '#aaa' }}>{post.category}</td>
                      <td style={{ padding: 14, color: '#aaa' }}>{post.author}</td>
                      <td style={{ padding: 14 }}>
                        <span style={{
                          background: post.status === 'published' ? 'rgba(16, 185, 129, 0.2)' : '#222',
                          color: post.status === 'published' ? '#10b981' : '#aaa',
                          padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700
                        }}>
                          {post.status}
                        </span>
                      </td>
                      <td style={{ padding: 14, color: '#777', fontSize: 12 }}>{new Date(post.createdAt).toLocaleDateString()}</td>
                      <td style={{ padding: 14 }}>
                        <button
                          onClick={() => openEditBlogModal(post)}
                          style={{ background: '#181818', border: '1px solid #282828', color: '#fff', padding: '5px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer', marginRight: 8 }}
                        >
                          Edit Post
                        </button>
                        <button
                          onClick={() => handleDeleteBlog(post.id)}
                          style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#ef4444', padding: '5px 10px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* USER EDIT MODAL */}
      {editUserModal && selectedUser && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div style={{ width: '100%', maxWidth: 560, background: '#0e0e0e', border: '1px solid #222', borderRadius: 24, padding: 28, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>Edit User Profile</h3>
              <button onClick={() => setEditUserModal(false)} style={{ background: 'none', border: 'none', color: '#aaa', cursor: 'pointer' }}>✕</button>
            </div>

            <form onSubmit={handleSaveUser}>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#aaa', marginBottom: 4 }}>Display Name</label>
                <input type="text" value={selectedUser.displayName || ''} onChange={e => setSelectedUser({ ...selectedUser, displayName: e.target.value })} style={{ width: '100%', height: 40, padding: '0 12px', background: '#181818', border: '1px solid #282828', borderRadius: 10, color: '#fff' }} />
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#aaa', marginBottom: 4 }}>Username</label>
                <input type="text" value={selectedUser.username || ''} onChange={e => setSelectedUser({ ...selectedUser, username: e.target.value })} style={{ width: '100%', height: 40, padding: '0 12px', background: '#181818', border: '1px solid #282828', borderRadius: 10, color: '#fff' }} />
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#aaa', marginBottom: 4 }}>Email</label>
                <input type="email" value={selectedUser.email || ''} onChange={e => setSelectedUser({ ...selectedUser, email: e.target.value })} style={{ width: '100%', height: 40, padding: '0 12px', background: '#181818', border: '1px solid #282828', borderRadius: 10, color: '#fff' }} />
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#aaa', marginBottom: 4 }}>Avatar Image URL</label>
                <input type="text" value={selectedUser.avatarUrl || ''} onChange={e => setSelectedUser({ ...selectedUser, avatarUrl: e.target.value })} style={{ width: '100%', height: 40, padding: '0 12px', background: '#181818', border: '1px solid #282828', borderRadius: 10, color: '#fff' }} />
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#aaa', marginBottom: 4 }}>Banner Image URL (empty = solid black background)</label>
                <input type="text" value={selectedUser.bannerUrl || ''} onChange={e => setSelectedUser({ ...selectedUser, bannerUrl: e.target.value })} style={{ width: '100%', height: 40, padding: '0 12px', background: '#181818', border: '1px solid #282828', borderRadius: 10, color: '#fff' }} />
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#aaa', marginBottom: 4 }}>Bio</label>
                <textarea rows={3} value={selectedUser.bio || ''} onChange={e => setSelectedUser({ ...selectedUser, bio: e.target.value })} style={{ width: '100%', padding: 12, background: '#181818', border: '1px solid #282828', borderRadius: 10, color: '#fff' }} />
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#aaa', marginBottom: 4 }}>Role</label>
                <select value={selectedUser.role || 'user'} onChange={e => setSelectedUser({ ...selectedUser, role: e.target.value })} style={{ width: '100%', height: 40, padding: '0 12px', background: '#181818', border: '1px solid #282828', borderRadius: 10, color: '#fff' }}>
                  <option value="user">user</option>
                  <option value="admin">admin</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setEditUserModal(false)} style={{ background: '#181818', border: '1px solid #282828', color: '#aaa', padding: '8px 16px', borderRadius: 10, cursor: 'pointer' }}>Cancel</button>
                <button type="submit" style={{ background: '#fff', color: '#000', border: 'none', padding: '8px 20px', borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}>Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WEBSITE EDIT MODAL */}
      {editWebsiteModal && selectedWebsite && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div style={{ width: '100%', maxWidth: 640, background: '#0e0e0e', border: '1px solid #222', borderRadius: 24, padding: 28, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>Edit Website Listing</h3>
              <button onClick={() => setEditWebsiteModal(false)} style={{ background: 'none', border: 'none', color: '#aaa', cursor: 'pointer' }}>✕</button>
            </div>

            <form onSubmit={handleSaveWebsite}>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#aaa', marginBottom: 4 }}>Website Name</label>
                <input type="text" value={selectedWebsite.name || ''} onChange={e => setSelectedWebsite({ ...selectedWebsite, name: e.target.value })} style={{ width: '100%', height: 40, padding: '0 12px', background: '#181818', border: '1px solid #282828', borderRadius: 10, color: '#fff' }} />
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#aaa', marginBottom: 4 }}>Tagline</label>
                <input type="text" value={selectedWebsite.tagline || ''} onChange={e => setSelectedWebsite({ ...selectedWebsite, tagline: e.target.value })} style={{ width: '100%', height: 40, padding: '0 12px', background: '#181818', border: '1px solid #282828', borderRadius: 10, color: '#fff' }} />
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#aaa', marginBottom: 4 }}>URL</label>
                <input type="text" value={selectedWebsite.url || ''} onChange={e => setSelectedWebsite({ ...selectedWebsite, url: e.target.value })} style={{ width: '100%', height: 40, padding: '0 12px', background: '#181818', border: '1px solid #282828', borderRadius: 10, color: '#fff' }} />
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#aaa', marginBottom: 4 }}>Cover Image / Screenshot URL</label>
                <input type="text" value={selectedWebsite.coverImage || ''} onChange={e => setSelectedWebsite({ ...selectedWebsite, coverImage: e.target.value })} style={{ width: '100%', height: 40, padding: '0 12px', background: '#181818', border: '1px solid #282828', borderRadius: 10, color: '#fff' }} />
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#aaa', marginBottom: 4 }}>Favicon URL</label>
                <input type="text" value={selectedWebsite.favicon || ''} onChange={e => setSelectedWebsite({ ...selectedWebsite, favicon: e.target.value })} style={{ width: '100%', height: 40, padding: '0 12px', background: '#181818', border: '1px solid #282828', borderRadius: 10, color: '#fff' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, color: '#aaa', marginBottom: 4 }}>Status</label>
                  <select value={selectedWebsite.status || 'published'} onChange={e => setSelectedWebsite({ ...selectedWebsite, status: e.target.value })} style={{ width: '100%', height: 40, padding: '0 12px', background: '#181818', border: '1px solid #282828', borderRadius: 10, color: '#fff' }}>
                    <option value="published">published</option>
                    <option value="pending">pending</option>
                    <option value="draft">draft</option>
                    <option value="rejected">rejected</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, color: '#aaa', marginBottom: 4 }}>Pricing</label>
                  <select value={selectedWebsite.pricing || 'Free'} onChange={e => setSelectedWebsite({ ...selectedWebsite, pricing: e.target.value })} style={{ width: '100%', height: 40, padding: '0 12px', background: '#181818', border: '1px solid #282828', borderRadius: 10, color: '#fff' }}>
                    <option value="Free">Free</option>
                    <option value="Freemium">Freemium</option>
                    <option value="Paid">Paid</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 24, marginBottom: 20 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#fff', cursor: 'pointer' }}>
                  <input type="checkbox" checked={Boolean(selectedWebsite.isTrending)} onChange={e => setSelectedWebsite({ ...selectedWebsite, isTrending: e.target.checked })} />
                  Trending Flag
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#fff', cursor: 'pointer' }}>
                  <input type="checkbox" checked={Boolean(selectedWebsite.isFeatured)} onChange={e => setSelectedWebsite({ ...selectedWebsite, isFeatured: e.target.checked })} />
                  Featured Flag
                </label>
              </div>

              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setEditWebsiteModal(false)} style={{ background: '#181818', border: '1px solid #282828', color: '#aaa', padding: '8px 16px', borderRadius: 10, cursor: 'pointer' }}>Cancel</button>
                <button type="submit" style={{ background: '#fff', color: '#000', border: 'none', padding: '8px 20px', borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}>Save Website</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* COLLECTION EDIT MODAL */}
      {editCollectionModal && selectedCollection && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div style={{ width: '100%', maxWidth: 560, background: '#0e0e0e', border: '1px solid #222', borderRadius: 24, padding: 28, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>Edit Collection</h3>
              <button onClick={() => setEditCollectionModal(false)} style={{ background: 'none', border: 'none', color: '#aaa', cursor: 'pointer' }}>✕</button>
            </div>

            <form onSubmit={handleSaveCollection}>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#aaa', marginBottom: 4 }}>Collection Title</label>
                <input type="text" value={selectedCollection.title || ''} onChange={e => setSelectedCollection({ ...selectedCollection, title: e.target.value })} style={{ width: '100%', height: 40, padding: '0 12px', background: '#181818', border: '1px solid #282828', borderRadius: 10, color: '#fff' }} />
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#aaa', marginBottom: 4 }}>Cover Image URL</label>
                <input type="text" value={selectedCollection.coverImage || ''} onChange={e => setSelectedCollection({ ...selectedCollection, coverImage: e.target.value })} style={{ width: '100%', height: 40, padding: '0 12px', background: '#181818', border: '1px solid #282828', borderRadius: 10, color: '#fff' }} />
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#aaa', marginBottom: 4 }}>Description</label>
                <textarea rows={3} value={selectedCollection.description || ''} onChange={e => setSelectedCollection({ ...selectedCollection, description: e.target.value })} style={{ width: '100%', padding: 12, background: '#181818', border: '1px solid #282828', borderRadius: 10, color: '#fff' }} />
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#fff', cursor: 'pointer' }}>
                  <input type="checkbox" checked={Boolean(selectedCollection.isFeatured)} onChange={e => setSelectedCollection({ ...selectedCollection, isFeatured: e.target.checked })} />
                  Featured Collection
                </label>
              </div>

              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setEditCollectionModal(false)} style={{ background: '#181818', border: '1px solid #282828', color: '#aaa', padding: '8px 16px', borderRadius: 10, cursor: 'pointer' }}>Cancel</button>
                <button type="submit" style={{ background: '#fff', color: '#000', border: 'none', padding: '8px 20px', borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}>Save Collection</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BLOG EDIT MODAL */}
      {editBlogModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div style={{ width: '100%', maxWidth: 720, background: '#0e0e0e', border: '1px solid #222', borderRadius: 24, padding: 28, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>{selectedBlog ? 'Edit Blog Post' : 'Create Blog Post'}</h3>
              <button onClick={() => setEditBlogModal(false)} style={{ background: 'none', border: 'none', color: '#aaa', cursor: 'pointer' }}>✕</button>
            </div>

            <form onSubmit={handleSaveBlog}>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#aaa', marginBottom: 4 }}>Post Title</label>
                <input type="text" value={blogFormData.title || ''} onChange={e => setBlogFormData({ ...blogFormData, title: e.target.value })} required style={{ width: '100%', height: 40, padding: '0 12px', background: '#181818', border: '1px solid #282828', borderRadius: 10, color: '#fff' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, color: '#aaa', marginBottom: 4 }}>Slug</label>
                  <input type="text" placeholder="auto-generated-from-title" value={blogFormData.slug || ''} onChange={e => setBlogFormData({ ...blogFormData, slug: e.target.value })} style={{ width: '100%', height: 40, padding: '0 12px', background: '#181818', border: '1px solid #282828', borderRadius: 10, color: '#fff' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, color: '#aaa', marginBottom: 4 }}>Category</label>
                  <input type="text" value={blogFormData.category || 'Editorial'} onChange={e => setBlogFormData({ ...blogFormData, category: e.target.value })} style={{ width: '100%', height: 40, padding: '0 12px', background: '#181818', border: '1px solid #282828', borderRadius: 10, color: '#fff' }} />
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#aaa', marginBottom: 4 }}>Subtitle / Short Summary</label>
                <input type="text" value={blogFormData.subtitle || ''} onChange={e => setBlogFormData({ ...blogFormData, subtitle: e.target.value })} style={{ width: '100%', height: 40, padding: '0 12px', background: '#181818', border: '1px solid #282828', borderRadius: 10, color: '#fff' }} />
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#aaa', marginBottom: 4 }}>Cover Image / Media URL</label>
                <input type="text" value={blogFormData.coverImage || ''} onChange={e => setBlogFormData({ ...blogFormData, coverImage: e.target.value })} style={{ width: '100%', height: 40, padding: '0 12px', background: '#181818', border: '1px solid #282828', borderRadius: 10, color: '#fff' }} />
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#aaa', marginBottom: 4 }}>Full Article Body Content (Markdown / Text)</label>
                <textarea rows={10} value={blogFormData.content || ''} onChange={e => setBlogFormData({ ...blogFormData, content: e.target.value })} required style={{ width: '100%', padding: 14, background: '#181818', border: '1px solid #282828', borderRadius: 10, color: '#fff', fontFamily: 'monospace', fontSize: 13 }} />
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#aaa', marginBottom: 4 }}>Status</label>
                <select value={blogFormData.status || 'published'} onChange={e => setBlogFormData({ ...blogFormData, status: e.target.value })} style={{ width: '100%', height: 40, padding: '0 12px', background: '#181818', border: '1px solid #282828', borderRadius: 10, color: '#fff' }}>
                  <option value="published">published</option>
                  <option value="draft">draft</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setEditBlogModal(false)} style={{ background: '#181818', border: '1px solid #282828', color: '#aaa', padding: '8px 16px', borderRadius: 10, cursor: 'pointer' }}>Cancel</button>
                <button type="submit" style={{ background: '#fff', color: '#000', border: 'none', padding: '8px 20px', borderRadius: 10, fontWeight: 700, cursor: 'pointer' }}>{selectedBlog ? 'Update Post' : 'Publish Post'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
