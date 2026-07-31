'use client';

import React, { useState } from 'react';
import { Arrow, Spark, Shield, Check, Globe, Folder, Users, StarIcon } from '../components/Icons';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import * as api from '../api';

const featureCards = [
  {
    icon: '✦',
    kicker: '01 / HAND-PICKED QUALITY',
    title: 'Curated Web Directory',
    desc: 'Every website on Browsey is hand-picked for great design and real usefulness. No spam or low-quality noise.',
    variant: 'big',
  },
  {
    icon: '✳',
    kicker: '02 / SAVED LISTS & STACKS',
    title: 'Web Collections',
    desc: 'Save your favorite corners of the web into clean, shareable collections of tools and websites.',
    variant: 'wide',
  },
  {
    icon: '◉',
    kicker: '03 / REAL REVIEWS',
    title: 'Community Ratings & Reviews',
    desc: 'Read honest reviews and helpful ratings from real creators, developers, and web users.',
    variant: 'medium',
  },
  {
    icon: '⌁',
    kicker: '04 / EASY DISCOVERY',
    title: 'Smart Search & Categories',
    desc: 'Find websites quickly by category, pricing model, tech stack, or general topic.',
    variant: 'medium',
  },
];

export default function WaitlistPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await api.joinWaitlist(email);
      setSubmitted(true);
      setMessage(res.message || "You're on the list! We'll email you when Browsey is live.");
    } catch (err) {
      const msg = err.message || err.data?.error || 'Temporary email addresses are not allowed. Please use a different email address.';
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Navbar with Auth buttons hidden for Waitlist visitors */}
      <Navbar hideAuth={true} />

      {/* HERO SECTION */}
      <section className="hero" style={{ paddingBottom: 40 }}>
        <div className="eyebrow">
          <span></span> LAUNCHING SOON • JOIN THE LIST
        </div>
        <h1>Find your next<br /><em>favorite corner</em> of the internet.</h1>
        <p>Browsey is a clean directory of great websites and products — hand-picked and saved into shareable collections.</p>
        
        {/* SLEEK MINIMALIST EMAIL WAITLIST INPUT */}
        <div
          className="search-wrap waitlist-form-wrap"
          style={{
            maxWidth: 580,
            margin: '32px auto 0',
            background: 'var(--card)',
            border: '1px solid var(--line)',
            borderRadius: 28,
            boxShadow: 'var(--shadow-md)',
            padding: 4,
          }}
        >
          {!submitted ? (
            <form onSubmit={handleSubmit} className="waitlist-email-form" style={{ display: 'flex', width: '100%', alignItems: 'center', gap: 8 }}>
              <input
                className="waitlist-email-input"
                type="email"
                required
                placeholder="your.name@domain.com"
                value={email}
                onChange={e => { setEmail(e.target.value); setErrorMsg(''); }}
                style={{
                  flex: 1,
                  height: 48,
                  border: 'none',
                  background: 'transparent',
                  padding: '0 20px',
                  fontSize: 14.5,
                  color: 'var(--ink)',
                  outline: 'none',
                }}
              />
              <button
                type="submit"
                disabled={submitting}
                className="dark-button waitlist-submit-btn"
                style={{
                  height: 46,
                  padding: '0 24px',
                  borderRadius: 23,
                  fontSize: 13.5,
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  whiteSpace: 'nowrap',
                }}
              >
                {submitting ? 'Joining...' : 'Get Launch Access'} <Arrow size={14} />
              </button>
            </form>
          ) : (
            <div className="waitlist-success-msg">
              <span className="waitlist-success-icon">✓</span>
              <span className="waitlist-success-text">{message}</span>
            </div>
          )}
        </div>
        {errorMsg && (
          <div className="waitlist-error-msg">
            {errorMsg}
          </div>
        )}
      </section>

      {/* TICKER BAR */}
      <section className="ticker">
        <div>
          <span>LAUNCHING SOON</span><b>Hand-Picked Quality</b><i></i>
          <span>PRODUCT LAUNCHES</span><b>Showcase & Reviews</b><i></i>
          <span>FEATURED LISTINGS</span><b>Curated Web Stacks</b><i></i>
          <span>OPEN WAITLIST</span><b>Get Early Access</b>
        </div>
      </section>

      {/* BIG DARK PHILOSOPHY BANNER CARD */}
      <section className="content-section" style={{ paddingTop: 40, paddingBottom: 20 }}>
        <div className="statement" id="community">
          <div className="statement-inner">
            <span className="section-kicker">THE BROWSEY APPROACH</span>
            <h2>The internet is too big<br />to rely on <em>algorithms.</em></h2>
            <p>We're building a simple place for websites that are useful, well-made, and worth remembering.</p>
            <button onClick={scrollToTop} className="dark-button" style={{ cursor: 'pointer' }}>
              Get Early Access <Arrow size={14} />
            </button>
          </div>
          <div className="statement-orbit">
            <div className="orbit orbit-a"></div>
            <div className="orbit orbit-b"></div>
            <div className="floating-card fc-one"><Spark size={17} /><span>Simple &<br />organized.</span></div>
            <div className="floating-card fc-two"><Spark size={17} /><span>Hand-picked<br />by humans.</span></div>
            <div className="sphere"></div>
          </div>
        </div>
      </section>

      {/* PRODUCT LAUNCH & COLLECTIONS SHOWCASE BANNER */}
      <section className="content-section" style={{ paddingTop: 20, paddingBottom: 40 }}>
        <div className="section-heading" style={{ marginBottom: 28 }}>
          <div>
            <span className="section-kicker">01 / DISCOVER & COLLECT</span>
            <h2>More than a directory. <em>A place to share.</em></h2>
          </div>
          <span style={{ fontSize: 12.5, color: 'var(--muted)', fontWeight: 500 }}>
            What you can do on Browsey
          </span>
        </div>

        <div style={{ width: '100%' }}>
          {/* Single Full-Width Card: Launch Day Feedback for Builders & Developers */}
          <div
            className="waitlist-builder-card"
            style={{
              background: 'var(--card-bg)',
              border: '1px solid var(--border)',
              borderRadius: 24,
              padding: '40px 36px',
              boxShadow: 'var(--shadow-sm)',
              width: '100%',
            }}
          >
            <div>
              <div style={{ width: 44, height: 44, borderRadius: 14, background: 'var(--subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20, color: 'var(--ink)' }}>
                <Globe size={20} />
              </div>
              <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.08em', color: 'var(--muted)', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>
                FOR BUILDERS & DEVELOPERS
              </span>
              <h3 className="waitlist-builder-title" style={{ fontFamily: 'var(--serif)', fontSize: 32, fontWeight: 400, margin: '0 0 12px', color: 'var(--ink)', letterSpacing: '-0.5px' }}>
                Launch Day Feedback & Early Users
              </h3>
              <p className="waitlist-builder-desc" style={{ fontSize: 15, color: 'var(--muted)', lineHeight: 1.6, margin: 0, maxWidth: 640 }}>
                Share your new web app, side project, or dev tool with a community of builders who test your product and give real feedback.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* IRREGULAR TETRIS BENTO GRID FEATURE CARDS */}
      <section className="content-section" style={{ padding: '40px 0' }}>
        <div className="section-heading" style={{ marginBottom: 28 }}>
          <div>
            <span className="section-kicker">02 / WHY BROWSEY</span>
            <h2>Built for people who <em>love discovering great sites.</em></h2>
          </div>
        </div>

        {/* Tetris Packed Categories Grid */}
        <div className="categories-grid">
          {featureCards.map(card => (
            <div key={card.title} className={`cat-card ${card.variant}`}>
              <div className="cat-icon" style={{ fontSize: card.variant === 'big' ? 32 : 24 }}>
                {card.icon}
              </div>
              <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', color: 'var(--muted)', display: 'block', marginBottom: 4 }}>
                {card.kicker}
              </span>
              <h3>{card.title}</h3>
              <p>{card.desc}</p>
              <Arrow className="cat-arrow" />
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORY MOODS TETRIS PACKED GRID */}
      <section className="content-section browse-section" style={{ paddingTop: 0, paddingBottom: 40 }}>
        <div className="section-heading">
          <div>
            <span className="section-kicker">03 / CATEGORIES & MOODS</span>
            <h2>Browse by <em>topic on launch day.</em></h2>
          </div>
        </div>

        {/* Tetris Packed Irregular Mood Grid */}
        <div className="categories-grid">
          {[
            ['✳', '01 / MAKING', 'For building & design', 'Design tools, code, AI tools & software.', 'big'],
            ['◉', '02 / LEARNING', 'For reading & research', 'Learning resources, articles, research & blogs.', 'tall'],
            ['⌁', '03 / WORKFLOWS', 'For getting things done', 'Workflows, notes, planning & productivity.', 'medium'],
            ['✦', '04 / CURIOSITY', 'Just for fun & inspiration', 'Fun projects, culture, games & unexpected finds.', 'wide']
          ].map(([icon, kicker, title, desc, variant]) => (
            <div key={title} className={`cat-card ${variant}`} style={{ cursor: 'default' }}>
              <div className="cat-icon" style={{ fontSize: variant === 'big' ? 32 : variant === 'tall' ? 26 : 22 }}>{icon}</div>
              <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', color: 'var(--muted)', display: 'block', marginBottom: 4 }}>{kicker}</span>
              <h3>{title}</h3>
              <p>{desc}</p>
              <Arrow className="cat-arrow" />
            </div>
          ))}
        </div>
      </section>

      {/* BIG BLACK CTA BANNER CARD */}
      <section className="content-section cta-section" style={{ paddingTop: 20 }}>
        <div className="cta-box">
          <h2>Have a website or product to share?</h2>
          <p>Submit your website to Browsey. Every site gets its own page where users can discover it, test it, and leave reviews.</p>
          <button onClick={scrollToTop} className="cta-button" style={{ cursor: 'pointer' }}>
            Get Early Access <Arrow size={16} />
          </button>
        </div>
      </section>

      <Footer />
    </>
  );
}
