'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { Link } from '../compat/router';
import { Search } from './Icons';
import { useStore } from '../store';
import Particles, { initParticlesEngine } from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';

export default function HeroBanner() {
  const { setSearchOpen } = useStore();
  const [particlesReady, setParticlesReady] = useState(false);

  // Init tsparticles engine once (slim bundle keeps it light)
  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadSlim(engine);
    }).then(() => setParticlesReady(true));
  }, []);

  // Subtle monochrome starfield with mouse parallax
  const particlesOptions = useMemo(() => ({
    fullScreen: { enable: false },
    fpsLimit: 60,
    detectRetina: true,
    background: { color: 'transparent' },
    particles: {
      number: { value: 70, density: { enable: true } },
      color: { value: '#ffffff' },
      shape: { type: 'circle' },
      size: { value: { min: 0.4, max: 1.6 } },
      opacity: {
        value: { min: 0.05, max: 0.4 },
        animation: { enable: true, speed: 0.6, sync: false },
      },
      move: {
        enable: true,
        speed: 0.25,
        direction: 'none',
        random: true,
        straight: false,
        outModes: { default: 'out' },
      },
      links: { enable: false },
    },
    interactivity: {
      events: { onHover: { enable: true, mode: 'parallax' } },
      modes: { parallax: { enable: true, force: 12, smooth: 20 } },
    },
  }), []);

  return (
    <section className="hero-banner">
      <div className="hero-banner__bg-base" />
      <div className="hero-banner__grid" />
      <div className="hero-banner__orb hero-banner__orb--1" />
      <div className="hero-banner__orb hero-banner__orb--2" />
      {particlesReady && (
        <Particles
          id="hero-particles"
          className="hero-banner__particles"
          options={particlesOptions}
        />
      )}
      <div className="hero-banner__noise" />

      <div className="hero-banner__content">
        {/* Kicker */}
        <div className="hero-banner__kicker">
          <span className="hero-banner__kicker-dot" />
          <span className="hero-banner__kicker-text">THE GOOD INTERNET, INDEXED</span>
        </div>

        {/* Headline — Strictly 2 Lines */}
        <h1 className="hero-banner__title">
          <span className="hero-banner__title-line hero-banner__title-sans">Find your next</span>
          <span className="hero-banner__title-line">
            <span className="hero-banner__title-serif">favorite corner </span>
            <span className="hero-banner__title-sans">of the internet.</span>
          </span>
        </h1>

        {/* Short, convincing subtitle */}
        <p className="hero-banner__desc">
          A hand-curated directory of the web's best tools, design inspiration, and hidden gems.
        </p>

        {/* Search Bar with sharp corners and ⌘K badge */}
        <div className="hero-banner__search-container">
          <div
            className="hero-banner__search-bar"
            role="button"
            tabIndex={0}
            aria-label="Search remarkable websites"
            onClick={() => setSearchOpen(true)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setSearchOpen(true);
              }
            }}
          >
            <Search size={18} className="hero-banner__search-icon" />
            <span className="hero-banner__search-placeholder">Search remarkable websites</span>
            <kbd className="hero-banner__search-shortcut">⌘K</kbd>
          </div>

          <div className="hero-banner__search-tags">
            <span className="hero-banner__tag-label">Popular:</span>
            <Link to="/categories/ai-tools" className="hero-banner__tag-link">AI tools</Link>
            <span className="hero-banner__tag-sep">·</span>
            <Link to="/categories/design" className="hero-banner__tag-link">Design inspiration</Link>
            <span className="hero-banner__tag-sep">·</span>
            <Link to="/categories/developer-tools" className="hero-banner__tag-link">For developers</Link>
            <span className="hero-banner__tag-sep">·</span>
            <Link to="/explore" className="hero-banner__tag-link">Hidden gems</Link>
          </div>
        </div>

        {/* Trust strip */}
        <div className="hero-banner__trust">
          <span>Hand-curated daily</span>
          <span className="hero-banner__trust-dot" />
          <span>Do-follow backlinks</span>
          <span className="hero-banner__trust-dot" />
          <span>Free to submit</span>
        </div>
      </div>

      {/* Scroll cue */}
      <div className="hero-banner__scroll-cue" aria-hidden="true">
        <span className="hero-banner__scroll-line" />
      </div>
    </section>
  );
}
