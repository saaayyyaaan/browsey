import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Logo, Search, Arrow, Moon, Sun, Mail, Check, Menu, X } from './Icons';
import { useStore } from '../store';
import { getInitialAvatar } from '../data/utils';
import * as api from '../api';

const navLinks = [
  { to: '/explore', label: 'Explore' },
  { to: '/categories', label: 'Categories' },
  { to: '/collections', label: 'Collections' },
  { to: '/trending', label: 'Trending' },
  { to: '/advertise', label: 'Advertise' },
];

export default function Navbar({ hideAuth = false }) {
  const { setSearchOpen, theme, toggleTheme, user, openAuthModal, logout, notify, addSubscribedEmail, isSubscribedEmail } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [newsletterOpen, setNewsletterOpen] = useState(false);
  const [mobileNewsletterOpen, setMobileNewsletterOpen] = useState(false);
  const mobileNewsletterRef = useRef(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterLoading, setNewsletterLoading] = useState(false);
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const dropdownRef = useRef(null);
  const newsletterRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    setUserMenuOpen(false);
    setNewsletterOpen(false);
    setMobileOpen(false);
    setMobileNewsletterOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const h = () => {
      // On homepage, navbar becomes solid only after scrolling past the hero
      const isHome = document.body.classList.contains('is-home');
      if (isHome) {
        const hero = document.querySelector('.hero-ss, .hero-skeleton');
        const threshold = hero ? hero.offsetHeight - 80 : 300;
        setScrolled(window.scrollY > threshold);
      } else {
        setScrolled(window.scrollY > 20);
      }
    };
    window.addEventListener('scroll', h, { passive: true });
    h(); // run once on mount
    return () => window.removeEventListener('scroll', h);
  }, [location.pathname]);

  // Lock body scroll while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  useEffect(() => {
    const h = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const h = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setUserMenuOpen(false);
      if (newsletterRef.current && !newsletterRef.current.contains(e.target)) setNewsletterOpen(false);
      if (mobileNewsletterRef.current && !mobileNewsletterRef.current.contains(e.target)) setMobileNewsletterOpen(false);
    };
    if (userMenuOpen || newsletterOpen || mobileNewsletterOpen) document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [userMenuOpen, newsletterOpen, mobileNewsletterOpen]);

  // Auto-fill logged-in user's email into newsletter form & lock editing
  useEffect(() => {
    if (user && user.email) {
      setNewsletterEmail(user.email);
    }
  }, [user]);

  const isAlreadySubscribed = newsletterSubscribed || isSubscribedEmail(newsletterEmail);

  async function handleNewsletterSubmit(e) {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes('@')) return;
    setNewsletterLoading(true);
    try {
      const res = await api.subscribeNewsletter(newsletterEmail, 'navbar');
      addSubscribedEmail(newsletterEmail);
      setNewsletterSubscribed(true);
      if (res.alreadySubscribed) {
        addSubscribedEmail(newsletterEmail);
      }
      notify(res.message || 'Thank you for subscribing to our newsletter!');
    } catch (err) {
      notify(err.message || 'Failed to subscribe. Please try again.');
    } finally {
      setNewsletterLoading(false);
    }
  }

  const avatarUrl = user?.avatarUrl || (user?.displayName ? getInitialAvatar(user.displayName) : '');

  return (
    <header className={'nav-shell' + (scrolled ? ' scrolled' : '') + (mobileOpen ? ' mobile-open' : '')}>
      <nav className="nav">
        {/* BRAND LOGO */}
        <Link className="brand" to="/">
          <Logo />
          <span>browsey</span>
        </Link>

        {/* CENTER DIRECTORY NAV LINKS */}
        <div className="nav-links">
          {navLinks.map((l) => (
            <Link key={l.to} to={l.to} className={location.pathname.startsWith(l.to) ? 'active' : ''}>
              {l.label}
            </Link>
          ))}
        </div>

        {/* COMPACT UNIFIED ACTION BAR */}
        <div className="nav-actions">
          {/* SEARCH BUTTON */}
          <button className="search-trigger" onClick={() => setSearchOpen(true)} title="Search websites (⌘K)">
            <Search size={14} /> <span>Search</span> <kbd>⌘K</kbd>
          </button>

          {/* NEWSLETTER POPOVER TRIGGER — hidden once subscribed */}
          {!isAlreadySubscribed && <div className="newsletter-trigger-wrap" ref={newsletterRef}>
            <button
              type="button"
              className="theme-btn"
              onClick={() => setNewsletterOpen(!newsletterOpen)}
              aria-label="Newsletter"
              title="Subscribe to Newsletter"
              style={{
                borderRadius: 0,
                borderColor: newsletterOpen ? 'var(--ink)' : undefined,
                color: newsletterOpen ? 'var(--ink)' : undefined,
              }}
            >
              <Mail size={15} />
            </button>
            {/* NEWSLETTER POPUP */}
            {newsletterOpen && (
              <div className="newsletter-popup">
                <div style={{ marginBottom: 12 }}>
                  <h4 style={{ fontFamily: 'var(--serif)', fontSize: 20, margin: '0 0 4px', color: 'var(--ink)', fontWeight: 400 }}>
                    The Browsey Newsletter.
                  </h4>
                  <p style={{ fontSize: 12.5, color: 'var(--muted)', margin: 0, lineHeight: 1.45 }}>
                    Handpicked weekly updates on newest tools, side projects, and web design.
                  </p>
                </div>
                {isAlreadySubscribed ? (
                  <div style={{ padding: '12px 0 4px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 42, height: 42, borderRadius: '50%', background: '#10B981', color: '#ffffff', display: 'grid', placeItems: 'center', boxShadow: '0 4px 12px rgba(16,185,129,0.25)' }}>
                      <Check size={22} />
                    </div>
                    <h5 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: 'var(--ink)' }}>You're Subscribed!</h5>
                    <p style={{ margin: 0, fontSize: 12, color: 'var(--muted)', lineHeight: 1.4 }}>Weekly updates will be sent to <b>{newsletterEmail}</b>.</p>
                  </div>
                ) : (
                  <form onSubmit={handleNewsletterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <input
                      type="email"
                      required
                      placeholder="your@email.com"
                      value={newsletterEmail}
                      readOnly={Boolean(user?.email)}
                      onChange={(e) => !user?.email && setNewsletterEmail(e.target.value)}
                      style={{
                        width: '100%', height: 38, borderRadius: 0,
                        border: '1px solid #282828', background: user?.email ? '#141414' : '#0E0E0E',
                        padding: '0 12px', fontSize: 13, color: 'var(--ink)', outline: 'none',
                        cursor: user?.email ? 'not-allowed' : 'text', opacity: user?.email ? 0.85 : 1,
                      }}
                    />
                    <button
                      type="submit"
                      disabled={newsletterLoading}
                      style={{
                        height: 36, borderRadius: 0, background: 'var(--ink)', color: 'var(--paper)',
                        border: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                      }}
                    >
                      {newsletterLoading ? 'Subscribing...' : 'Subscribe Free'}
                    </button>
                  </form>
                )}
                <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid #282828', textAlign: 'center', fontSize: 11.5, color: 'var(--muted)' }}>
                  Zero spam · Unsubscribe anytime
                </div>
              </div>
            )}
          </div>}

          {/* SUBMIT A SITE PRIMARY BUTTON */}
          {!hideAuth && (
            <Link to="/submit" className="submit-btn">
              Submit a site <Arrow />
            </Link>
          )}

          {/* AUTH / PROFILE */}
          {!hideAuth &&
            (user ? (
              <div className="user-nav-dropdown" ref={dropdownRef}>
                <button className="user-avatar-btn" onClick={() => setUserMenuOpen(!userMenuOpen)}>
                  <img src={avatarUrl} alt={user.displayName} className="user-avatar-img" />
                  <span className="user-avatar-name">{user.displayName.split(' ')[0]}</span>
                  <svg className={'user-chevron' + (userMenuOpen ? ' open' : '')} width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path d="M2.5 4L5 6.5 7.5 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                {userMenuOpen && (
                  <div className="user-menu-popover">
                    <div className="user-menu-header">
                      <img src={avatarUrl} alt="" className="user-menu-avatar" />
                      <div>
                        <strong>{user.displayName}</strong>
                        <span>@{user.username}</span>
                      </div>
                    </div>
                    <div className="user-menu-divider" />
                    <Link to={`/profile/${user.username}`} className="user-menu-item" onClick={() => setUserMenuOpen(false)}>
                      <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                        <circle cx="8" cy="5.5" r="2.5" stroke="currentColor" strokeWidth="1.2" />
                        <path d="M3 14c0-2.8 2.2-5 5-5s5 2.2 5 5" stroke="currentColor" strokeWidth="1.2" />
                      </svg>
                      My Profile
                    </Link>
                    <Link to={`/profile/${user.username}`} className="user-menu-item" onClick={() => setUserMenuOpen(false)}>
                      <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                        <path d="M2 3h12M2 6.5h12M2 10h8M2 13.5h5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                      </svg>
                      Saved Websites
                    </Link>
                    <Link to="/settings/account" className="user-menu-item" onClick={() => setUserMenuOpen(false)}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="3" />
                        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                      </svg>
                      Account Settings
                    </Link>
                    <div className="user-menu-divider" />
                    <button
                      className="user-menu-item logout-item"
                      onClick={() => {
                        logout();
                        setUserMenuOpen(false);
                      }}
                    >
                      <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                        <path d="M6 2H4a2 2 0 00-2 2v8a2 2 0 002 2h2M10.5 11.5L14 8l-3.5-3.5M6 8h8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button className="outline-button auth-btn" onClick={() => openAuthModal('login')}>
                Sign In
              </button>
            ))}
        </div>

        {/* MOBILE HEADER CONTROLS */}
        <div className="mobile-nav-controls">
          {!isAlreadySubscribed && <div className="mobile-newsletter-trigger-wrap" ref={mobileNewsletterRef}>
            <button
              className="theme-btn mobile-theme-btn"
              onClick={() => setMobileNewsletterOpen(!mobileNewsletterOpen)}
              aria-label="Newsletter"
              style={{
                borderColor: mobileNewsletterOpen ? 'var(--ink)' : undefined,
                color: mobileNewsletterOpen ? 'var(--ink)' : undefined,
              }}
            >
              <Mail size={15} />
            </button>
            {/* MOBILE NEWSLETTER POPUP */}
            {mobileNewsletterOpen && (
              <div className="mobile-newsletter-popup">
                <div style={{ marginBottom: 12 }}>
                  <h4 style={{ fontFamily: 'var(--serif)', fontSize: 20, margin: '0 0 4px', color: 'var(--ink)', fontWeight: 400 }}>
                    The Browsey Newsletter.
                  </h4>
                  <p style={{ fontSize: 12.5, color: 'var(--muted)', margin: 0, lineHeight: 1.45 }}>
                    Handpicked weekly updates on newest tools, side projects, and web design.
                  </p>
                </div>
                {isAlreadySubscribed ? (
                  <div style={{ padding: '16px 0 8px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#10B981', color: '#ffffff', display: 'grid', placeItems: 'center', boxShadow: '0 4px 12px rgba(16,185,129,0.25)' }}>
                      <Check size={24} />
                    </div>
                    <h5 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: 'var(--ink)' }}>You're Subscribed!</h5>
                    <p style={{ margin: 0, fontSize: 12, color: 'var(--muted)', lineHeight: 1.4 }}>Weekly updates will be sent to <b>{newsletterEmail}</b>.</p>
                  </div>
                ) : (
                  <form onSubmit={(e) => { handleNewsletterSubmit(e); }} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <input
                      type="email"
                      required
                      placeholder="your@email.com"
                      value={newsletterEmail}
                      readOnly={Boolean(user?.email)}
                      onChange={(e) => !user?.email && setNewsletterEmail(e.target.value)}
                      style={{
                        width: '100%', height: 38, borderRadius: 10,
                        border: '1px solid var(--border)', background: user?.email ? 'var(--subtle)' : 'var(--paper)',
                        padding: '0 12px', fontSize: 13, color: 'var(--ink)', outline: 'none',
                        cursor: user?.email ? 'not-allowed' : 'text', opacity: user?.email ? 0.85 : 1,
                      }}
                    />
                    <button
                      type="submit"
                      disabled={newsletterLoading}
                      style={{
                        height: 36, borderRadius: 10, background: 'var(--ink)', color: 'var(--paper)',
                        border: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                      }}
                    >
                      {newsletterLoading ? 'Subscribing...' : 'Subscribe Free'}
                    </button>
                  </form>
                )}
                <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--line)', textAlign: 'center', fontSize: 11.5, color: 'var(--muted)' }}>
                  Zero spam · Unsubscribe anytime
                </div>
              </div>
            )}
          </div>}

          <button
            className="theme-btn mobile-hamburger-btn"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </nav>

      {/* MOBILE OVERLAY */}
      {mobileOpen && (
        <div className="mobile-pop">
          <div className="mobile-pop-content">
            {user ? (
              <div className="mobile-user-card">
                <Link to={`/profile/${user.username}`} className="mobile-user-info" onClick={() => setMobileOpen(false)}>
                  <img src={avatarUrl} alt={user.displayName} className="mobile-user-avatar" />
                  <div>
                    <strong>{user.displayName}</strong>
                    <span>@{user.username}</span>
                  </div>
                </Link>
                <button className="mobile-signout-btn" onClick={() => { logout(); setMobileOpen(false); }}>Sign out</button>
              </div>
            ) : (
              <div className="mobile-auth-row">
                <button className="outline-button" onClick={() => { openAuthModal('login'); setMobileOpen(false); }}>Sign In</button>
                <button className="dark-button" onClick={() => { openAuthModal('register'); setMobileOpen(false); }}>Sign Up</button>
              </div>
            )}

            <button className="mobile-pop-search-btn" onClick={() => { setSearchOpen(true); setMobileOpen(false); }}>
              <Search size={13} /> Search websites...
            </button>
            <div className="mobile-pop-links">
              {navLinks.map(l => (
                <Link key={l.to} to={l.to} className={location.pathname.startsWith(l.to) ? 'active' : ''} onClick={() => setMobileOpen(false)}>
                  {l.label}
                  <Arrow size={12} />
                </Link>
              ))}
            </div>
            <div className="mobile-pop-divider" />
            <div className="mobile-pop-actions">
              <Link to="/submit" className="dark-button mobile-submit-btn" onClick={() => setMobileOpen(false)}>
                Submit a site <Arrow size={12} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
