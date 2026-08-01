'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from '../compat/router';
import { Arrow, Globe, ChevronLeft, ChevronRight } from './Icons';

import { getWebsiteLogo, getOutboundUrl } from '../data/utils';

function getWebsiteCover(site) {
  if (!site) return '';
  if (site.coverImage && site.coverImage !== 'null' && site.coverImage !== 'undefined') return site.coverImage;
  if (site.imageUrl && site.imageUrl !== 'null') return site.imageUrl;
  if (site.screenshotUrl && site.screenshotUrl !== 'null') return site.screenshotUrl;
  if (Array.isArray(site.screenshots) && site.screenshots[0]) return site.screenshots[0];
  if (site.url) {
    try {
      let raw = String(site.url).trim().toLowerCase();
      if (!/^https?:\/\//i.test(raw)) raw = 'https://' + raw;
      const host = new URL(raw).hostname.replace(/^www\./, '');
      if (host && host.includes('.')) {
        return `https://s0.wp.com/mshots/v1/${encodeURIComponent('https://' + host)}?w=1600&h=900`;
      }
    } catch (e) {}
  }
  return '';
}

const DURATION = 6000;
const FADE_MS = 900;

export default function SlideshowBanner({ sites = [] }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [nextIdx, setNextIdx] = useState(null);
  const [transitioning, setTransitioning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [textVisible, setTextVisible] = useState(true);
  const timerRef = useRef(null);

  const slides = sites.filter(Boolean);

  const startTransition = useCallback((targetIdx) => {
    if (transitioning || !slides.length) return;

    // 1. Fade out text
    setTextVisible(false);

    // 2. After text fades, start image crossfade
    setTimeout(() => {
      setNextIdx(targetIdx);
      setTransitioning(true);

      // 3. After image crossfade completes, swap layers
      setTimeout(() => {
        setActiveIdx(targetIdx);
        setNextIdx(null);
        setTransitioning(false);
        setProgress(0);

        // 4. Fade text back in
        setTimeout(() => setTextVisible(true), 60);
      }, FADE_MS);
    }, 300);
  }, [transitioning, slides.length]);

  const goNext = useCallback(() => {
    startTransition((activeIdx + 1) % slides.length);
  }, [activeIdx, slides.length, startTransition]);

  const goPrev = useCallback(() => {
    startTransition((activeIdx - 1 + slides.length) % slides.length);
  }, [activeIdx, slides.length, startTransition]);

  const goTo = useCallback((i) => {
    if (i !== activeIdx) startTransition(i);
  }, [activeIdx, startTransition]);

  // Auto-advance with progress bar (never pauses on hover)
  useEffect(() => {
    if (!slides.length || transitioning) return;
    let elapsed = 0;
    const tick = 30;

    timerRef.current = setInterval(() => {
      elapsed += tick;
      setProgress((elapsed / DURATION) * 100);
      if (elapsed >= DURATION) {
        goNext();
      }
    }, tick);

    return () => clearInterval(timerRef.current);
  }, [slides.length, transitioning, activeIdx, goNext]);

  if (!slides.length) return null;

  const current = slides[activeIdx];
  const next = nextIdx !== null ? slides[nextIdx] : null;
  const logo = getWebsiteLogo(current);
  const category = current.category?.name;

  return (
    <section className="hero-ss">
      {/* ===== IMAGE LAYERS (crossfade) ===== */}
      <div className="hero-ss__bg">
        {/* Active layer — always visible */}
        <div className="hero-ss__layer hero-ss__layer--active" key={`bg-${activeIdx}`}>
          <img
            src={getWebsiteCover(current)}
            alt=""
            className="hero-ss__img"
          />
        </div>

        {/* Next layer — fades in on top during transition */}
        {next && (
          <div
            className={`hero-ss__layer hero-ss__layer--next ${transitioning ? 'hero-ss__layer--visible' : ''}`}
          >
            <img
              src={getWebsiteCover(next)}
              alt=""
              className="hero-ss__img"
            />
          </div>
        )}
      </div>

      {/* ===== GRADIENT OVERLAY ===== */}
      <div className="hero-ss__overlay" />

      {/* ===== CONTENT ===== */}
      <div className={`hero-ss__content ${textVisible ? 'hero-ss__content--visible' : ''}`}>
        {/* Tags */}
        <div className="hero-ss__tags">
          <span className={`hero-ss__tag ${current.isSponsored ? 'hero-ss__tag--gold' : 'hero-ss__tag--white'}`}>
            {current.isSponsored ? 'Sponsored' : 'Featured'}
          </span>
          {category && <span className="hero-ss__tag hero-ss__tag--glass">{category}</span>}
        </div>

        {/* Title row */}
        <div className="hero-ss__title-row">
          {logo && (
            <img
              src={logo}
              alt=""
              className="hero-ss__logo"
              onError={e => { e.target.style.display = 'none'; }}
            />
          )}
          <h2 className="hero-ss__name">{current.name}</h2>
        </div>

        {/* Tagline */}
        <p className="hero-ss__tagline">
          {current.tagline || current.description || ''}
        </p>

        {/* CTAs */}
        <div className="hero-ss__ctas">
          <Link to={`/website/${current.slug}`} className="hero-ss__btn hero-ss__btn--primary">
            Explore <Arrow size={13} />
          </Link>
          {current.url && (
            <a
              href={getOutboundUrl(current.url)}
              target="_blank"
              rel="noopener noreferrer"
              className="hero-ss__btn hero-ss__btn--ghost"
            >
              <Globe size={12} /> Visit
            </a>
          )}
        </div>
      </div>

      {/* ===== BOTTOM CONTROLS ===== */}
      <div className="hero-ss__controls">
        <div className="hero-ss__arrows">
          <button onClick={goPrev} aria-label="Previous" className="hero-ss__arrow">
            <ChevronLeft size={16} />
          </button>
          <button onClick={goNext} aria-label="Next" className="hero-ss__arrow">
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="hero-ss__pips">
          {slides.map((_, i) => (
            <button
              key={i}
              className={`hero-ss__pip ${i === activeIdx ? 'hero-ss__pip--active' : ''}`}
              onClick={() => goTo(i)}
              aria-label={`Slide ${i + 1}`}
            >
              {i === activeIdx && (
                <span className="hero-ss__pip-fill" style={{ width: `${progress}%` }} />
              )}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
