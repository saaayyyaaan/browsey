'use client';

import React, { useState, useEffect } from 'react';
import { Link } from '../compat/router';
import { Logo, Arrow, Check } from './Icons';
import { useStore } from '../store';

import * as api from '../api';

export default function Footer() {
  const { user, notify, addSubscribedEmail, isSubscribedEmail } = useStore();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    if (user && user.email) {
      setEmail(user.email);
    }
  }, [user]);

  const isAlreadySubscribed = subscribed || isSubscribedEmail(email);

  async function handleSubscribe(e) {
    e.preventDefault();
    if (!email || !email.includes('@')) return;
    setSubmitting(true);
    try {
      const res = await api.subscribeNewsletter(email, 'footer');
      addSubscribedEmail(email);
      setSubscribed(true);
      notify(res.message || "Thank you for subscribing to our newsletter!");
    } catch (err) {
      notify(err.message || 'Failed to subscribe. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <footer>
      <div className="footer-brand">
        <Link className="brand" to="/"><Logo /><span>browsey</span></Link>
        <p>Made for the curious.</p>
      </div>
      <div className="footer-links">
        <div>
          <span>EXPLORE</span>
          <Link to="/explore">Discover</Link>
          <Link to="/collections">Collections</Link>
          <Link to="/categories">Categories</Link>
          <Link to="/trending">Trending</Link>
          <Link to="/blog">Blog</Link>
        </div>
        <div>
          <span>COMMUNITY & LEGAL</span>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms of Service</Link>
          <Link to="/support">Support & Help</Link>
          <a href="mailto:support@browsey.space">support@browsey.space</a>
        </div>
        <div>
          <span>STAY IN THE LOOP</span>
          <p>A monthly note from the good internet.</p>
          {isAlreadySubscribed ? (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#10B981', fontSize: 13, fontWeight: 600, marginTop: 10 }}>
              <div className="subscribe-tick-icon" style={{ display: 'grid', placeItems: 'center' }}>
                <Check size={16} />
              </div>
              <span>Subscribed to updates!</span>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} style={{ display: 'flex', flexDirection: 'column', width: '100%', maxWidth: 260, margin: '8px 0 0', gap: 4 }}>
              <div style={{ display: 'flex', width: '100%' }}>
                <input
                  type="email"
                  required
                  placeholder="your@email.com"
                  value={email}
                  readOnly={Boolean(user?.email)}
                  onChange={e => !user?.email && setEmail(e.target.value)}
                  className="newsletter-input"
                  style={{
                    flex: 1,
                    height: 38,
                    background: 'transparent',
                    border: 'none',
                    borderBottom: '1px solid var(--muted)',
                    padding: '0 8px 0 0',
                    fontSize: 12.5,
                    color: 'var(--ink)',
                    outline: 'none',
                    cursor: user?.email ? 'not-allowed' : 'text',
                    opacity: user?.email ? 0.85 : 1,
                  }}
                />
                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    background: 'none',
                    border: 'none',
                    borderBottom: '1px solid var(--muted)',
                    color: 'var(--ink)',
                    cursor: 'pointer',
                    padding: '0 4px',
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                  aria-label="Subscribe"
                >
                  <Arrow size={14} />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Browsey. Made for the curious.</span>
        <span>
          <Link to="/privacy" style={{ color: 'inherit', textDecoration: 'none' }}>Privacy</Link> ·{' '}
          <Link to="/terms" style={{ color: 'inherit', textDecoration: 'none' }}>Terms</Link> ·{' '}
          <Link to="/support" style={{ color: 'inherit', textDecoration: 'none' }}>Support</Link>
        </span>
      </div>
    </footer>
  );
}
