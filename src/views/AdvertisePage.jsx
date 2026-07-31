'use client';

import React from 'react';
import { Mail, ExternalLink, XIcon, Spark, Grid, Folder, Share, Zap } from '../components/Icons';


export default function AdvertisePage() {
  const emailAddress = 'sayan@browsey.space';

  return (
    <div className="page-shell" style={{ maxWidth: 840, margin: '0 auto', padding: '60px 20px 100px' }}>
      {/* KICKER */}
      <div style={{ textAlign: 'center', marginBottom: 20 }}>
        <span
          style={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: 'var(--muted)',
            display: 'inline-block',
          }}
        >
          SPONSORSHIPS & PARTNERSHIPS
        </span>
      </div>

      {/* HERO HEADLINE */}
      <h1
        className="advertise-hero-title"
        style={{
          fontFamily: 'var(--serif)',
          fontSize: 'clamp(36px, 5vw, 56px)',
          fontWeight: 400,
          textAlign: 'center',
          lineHeight: 1.1,
          color: 'var(--ink)',
          margin: '0 0 20px',
          letterSpacing: '-0.02em',
        }}
      >
        Put your product in front of <em>discerning web enthusiasts.</em>
      </h1>

      {/* SUBTITLE */}
      <p
        className="advertise-hero-subtitle"
        style={{
          fontSize: 16,
          lineHeight: 1.6,
          color: 'var(--muted)',
          textAlign: 'center',
          maxWidth: 580,
          margin: '0 auto 40px',
        }}
      >
        Browsey reaches thousands of designers, developers, founders, and digital curators searching for exceptional products, tools, and inspiration.
      </p>

      {/* DIRECT CONTACT CTA BOX */}
      <div
        className="advertise-cta-card"
        style={{
          background: '#050505',
          border: '1px solid #181818',
          borderRadius: 0,
          padding: '40px 32px',
          textAlign: 'center',
          boxShadow: 'var(--shadow-sm)',
          marginBottom: 60,
        }}
      >
        <h2
          style={{
            fontFamily: 'var(--serif)',
            fontSize: 28,
            fontWeight: 400,
            color: 'var(--ink)',
            margin: '0 0 12px',
          }}
        >
          Let's discuss <em>opportunities.</em>
        </h2>
        <p
          style={{
            fontSize: 14.5,
            color: 'var(--muted)',
            maxWidth: 460,
            margin: '0 auto 28px',
            lineHeight: 1.55,
          }}
        >
          We offer bespoke homepage sponsorships, category spotlights, newsletter features, and custom partner placements.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <a
            href={`mailto:${emailAddress}?subject=Browsey%20Sponsorship%20Inquiry`}
            className="dark-button advertise-email-btn"
            style={{
              padding: '14px 28px',
              fontSize: 15,
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              textDecoration: 'none',
              borderRadius: 0,
            }}
          >
            <Mail size={18} /> Email sayan@browsey.space
          </a>

          <a
            href="https://x.com/saaayyyaaan"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              fontSize: 13,
              color: 'var(--muted)',
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              transition: 'color 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--ink)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--muted)')}
          >
            or message via Twitter / X: <strong>@saaayyyaaan</strong> <ExternalLink size={13} />
          </a>
        </div>
      </div>

      {/* SPONSORSHIP TYPES GRID */}
      <div>
        <h2
          className="advertise-section-title"
          style={{
            fontFamily: 'var(--serif)',
            fontSize: 32,
            fontWeight: 400,
            color: 'var(--ink)',
            margin: '0 0 32px',
            textAlign: 'center',
          }}
        >
          Sponsorship <em>Opportunities.</em>
        </h2>

        <div
          className="sponsorship-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 20,
          }}
        >
          <div className="sponsorship-card">
            <div className="sponsorship-card-icon">
              <Spark size={20} />
            </div>
            <h3>Homepage Showcase</h3>
            <p>
              Promoted directory cards with gold ★ SPONSORED badge placed at the top of the main feed.
            </p>
          </div>

          <div className="sponsorship-card">
            <div className="sponsorship-card-icon">
              <Grid size={20} />
            </div>
            <h3>Category Spotlight</h3>
            <p>
              Priority placement anchored on specific category directory pages.
            </p>
          </div>

          <div className="sponsorship-card">
            <div className="sponsorship-card-icon">
              <Mail size={20} />
            </div>
            <h3>Newsletter Feature</h3>
            <p>
              Dedicated product inclusion in the weekly Browsey email newsletter.
            </p>
          </div>

          <div className="sponsorship-card">
            <div className="sponsorship-card-icon">
              <Folder size={20} />
            </div>
            <h3>Collection Sponsorship</h3>
            <p>
              Sponsor curated website collections and topic roundups.
            </p>
          </div>

          <div className="sponsorship-card">
            <div className="sponsorship-card-icon">
              <Share size={20} />
            </div>
            <h3>Social Announcements</h3>
            <p>
              Featured shoutouts to our active community of builders on Twitter / X.
            </p>
          </div>

          <div className="sponsorship-card">
            <div className="sponsorship-card-icon">
              <Zap size={20} />
            </div>
            <h3>Custom Campaigns</h3>
            <p>
              Tailored multi-month partnerships designed for your launch goals.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
