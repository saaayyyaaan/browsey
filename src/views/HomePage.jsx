'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Link } from '../compat/router';
import { Arrow, Spark, Bookmark, Globe, Zap, Users } from '../components/Icons';

import WebsiteCard from '../components/WebsiteCard';
import CollectionCard from '../components/CollectionCard';
import HeroBanner from '../components/HeroBanner';
import Marquee from '../components/Marquee';
import { useStore } from '../store';
import * as api from '../api';
import Particles, { ParticlesProvider } from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';

const initParticles = async (engine) => {
  await loadSlim(engine);
};

// Marquee skeleton
function MarqueeSkeleton() {
  return (
    <div className="marquee-skeleton">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="marquee-skeleton__slot" />
      ))}
    </div>
  );
}

export default function HomePage() {
  const { setSearchOpen } = useStore();
  const [trending, setTrending] = useState([]);
  const [featuredCollections, setFeaturedCollections] = useState([]);
  const [loading, setLoading] = useState(true);

  // Subtle ambient starfield particles for section backgrounds
  const pageParticlesOptions = useMemo(() => ({
    fullScreen: { enable: false },
    fpsLimit: 60,
    detectRetina: true,
    background: { color: 'transparent' },
    particles: {
      number: { value: 45, density: { enable: true } },
      color: { value: '#ffffff' },
      shape: { type: 'circle' },
      size: { value: { min: 0.4, max: 1.5 } },
      opacity: {
        value: { min: 0.05, max: 0.35 },
        animation: { enable: true, speed: 0.5, sync: false },
      },
      move: {
        enable: true,
        speed: 0.2,
        direction: 'none',
        random: true,
        straight: false,
        outModes: { default: 'out' },
      },
      links: { enable: false },
    },
    interactivity: {
      events: { onHover: { enable: true, mode: 'parallax' } },
      modes: { parallax: { enable: true, force: 10, smooth: 20 } },
    },
  }), []);

  useEffect(() => {
    async function loadData() {
      try {
        const [tr, fc] = await Promise.all([
          api.getTrendingWebsites(8),
          api.getFeaturedCollections(3),
        ]);

        setTrending(tr || []);
        setFeaturedCollections(fc || []);
      } catch (err) {
        console.error('Failed to load homepage data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="page-shell home-page">
      {/* Ambient background atmosphere for page sections (Grid, Glow Orbs & Starfield Particles) */}
      <div className="home-page__grid-bg" />
      <div className="home-page__orb home-page__orb--1" />
      <div className="home-page__orb home-page__orb--2" />
      <div className="home-page__orb home-page__orb--3" />
      <ParticlesProvider init={initParticles}>
        <Particles id="page-section-particles" className="home-page__particles" options={pageParticlesOptions} />
      </ParticlesProvider>

      {/* HERO BANNER */}
      <HeroBanner />

      {/* SPONSOR MARQUEE */}
      {loading ? (
        <MarqueeSkeleton />
      ) : (
        <section className="sponsor-marquee-section" id="sponsors">
          <Marquee duration={25} pauseOnHover fade fadeAmount={6}>
            {Array.from({ length: 10 }).map((_, idx) => (
              <Link
                key={idx}
                to="/advertise"
                className="sponsor-marquee-slot"
              >
                <span className="sponsor-slot-plus">+</span>
                <span className="sponsor-slot-label">Your brand here</span>
              </Link>
            ))}
          </Marquee>
        </section>
      )}

      {/* DISCOVER WEBSITES GRID */}
      <section className="content-section latest" id="all" style={{ marginBottom: 44 }}>
        <div className="section-heading">
          <div>
            <span className="section-kicker">EXPLORE DIRECTORY</span>
            <h2>Fresh <em>discoveries.</em></h2>
          </div>
          <Link to="/explore" className="text-link">Explore all websites <Arrow /></Link>
        </div>

        {loading && trending.length === 0 ? (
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
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="site-grid">
            {trending.slice(0, 8).map(site => (
              <WebsiteCard key={site.slug || site.id} site={site} />
            ))}
          </div>
        )}

        <div className="center" style={{ marginTop: 24 }}>
          <Link to="/explore" className="outline-button" style={{ borderRadius: 0 }}>
            Load more discoveries <Arrow />
          </Link>
        </div>
      </section>

      {/* CURATED COLLECTIONS */}
      <section className="content-section collections" id="collections" style={{ marginBottom: 44 }}>
        <div className="section-heading">
          <div>
            <span className="section-kicker">COLLECTED WITH CARE</span>
            <h2>Curated <em>collections.</em></h2>
          </div>
          <Link to="/collections" className="text-link">View all collections <Arrow /></Link>
        </div>
        {loading && featuredCollections.length === 0 ? (
          <div className="collection-grid">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="skeleton-card" style={{ height: 240 }}>
                <div className="skeleton-cover" style={{ height: 130 }} />
                <div className="skeleton-body">
                  <div className="skeleton-title" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="collection-grid">
            {featuredCollections.map(c => (
              <CollectionCard key={c.id} collection={c} />
            ))}
          </div>
        )}
      </section>

      {/* EDITORIAL SUBMIT PRODUCT BANNER CARD */}
      <section className="content-section cta-section" style={{ marginBottom: 48 }}>
        <div className="editorial-submit-card" style={{ borderRadius: 0 }}>
          <div className="editorial-submit-content">
            <h2>Ready to launch <em>your product?</em></h2>
            <p>
              Launch your product on Browsey to get indexed, reach global audience, boost your domain authority with permanent profile backlinks and much more.
            </p>
            <div className="editorial-submit-actions">
              <Link to="/submit" className="editorial-submit-btn" style={{ borderRadius: 0 }}>
                <span>Submit a website</span> <Arrow size={16} />
              </Link>
              <span className="editorial-submit-note">Free & instant index submission</span>
            </div>
          </div>
          <div className="editorial-submit-visual">
            <div className="preview-card-glass" style={{ borderRadius: 0 }}>
              <div className="preview-card-header">
                <div className="preview-avatar" style={{ borderRadius: 0 }}>
                  <Globe size={18} />
                </div>
                <div className="preview-info">
                  <div className="preview-title">yourwebsite.com</div>
                  <div className="preview-sub">Browsey Profile</div>
                </div>
                <span className="preview-badge" style={{ borderRadius: 0 }}>LIVE</span>
              </div>
              <div className="preview-card-body">
                "Permanent profile & backlink."
              </div>
              <div className="preview-card-footer">
                <span className="preview-rating">★ 5.0 Rating</span>
                <span className="preview-live-tag">
                  <span className="live-dot-sm" /> Active
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
