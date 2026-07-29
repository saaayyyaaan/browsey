import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Arrow, Search, Spark, Bookmark, Globe, Chat, Folder, Users } from '../components/Icons';
import WebsiteCard from '../components/WebsiteCard';
import CollectionCard from '../components/CollectionCard';
import ReviewCard from '../components/ReviewCard';
import { useStore } from '../store';
import * as api from '../api';

export default function HomePage() {
  const { setSearchOpen } = useStore();
  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [recentReviews, setRecentReviews] = useState([]);
  const [featuredCollections, setFeaturedCollections] = useState([]);
  const [sponsored, setSponsored] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [f, t, tr, rr, fc, sp] = await Promise.all([
          api.getFeaturedWebsites(6),
          api.getTrendingWebsites(8),
          api.getTopRatedWebsites(6),
          api.getRecentReviews(4),
          api.getFeaturedCollections(3),
          api.getSponsoredWebsites(3),
        ]);
        setFeatured(f || []);
        setTrending(t || []);
        setTopRated(tr || []);
        setRecentReviews(rr || []);
        setFeaturedCollections(fc || []);
        setSponsored(sp || []);
      } catch (err) {
        console.error('Failed to load homepage data from Turso:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const heroFeatured = featured[0];

  return <>
    {/* HERO */}
    <section className="hero">
      <div className="eyebrow"><span></span> THE GOOD INTERNET, INDEXED</div>
      <h1>Find your next<br/><em>favorite corner</em> of the internet.</h1>
      <p>Browsey is a living directory of remarkable websites — thoughtfully collected by people who still believe the web is a place to wander.</p>
      <div className="search-wrap">
        <button className="search-box" onClick={() => setSearchOpen(true)}>
          <Search size={20}/> <span>Search remarkable websites</span> <kbd>⌘K</kbd>
        </button>
      </div>
      <div className="hero-tags">
        <span>Popular:</span>
        {['AI tools','Design inspiration','For developers','Hidden gems'].map(t =>
          <button key={t} onClick={() => setSearchOpen(true)}>{t}</button>
        )}
      </div>
    </section>

    {/* TICKER */}
    <section className="ticker"><div>
      <span>NOW EXPLORING</span><b>Live Turso DB Connected</b><i></i>
      <span>COMMUNITY CURATED</span><b>100% human taste</b><i></i>
      <span>REALTIME DATA</span><b>Turso cloud active</b>
    </div></section>

    {/* FEATURED PICK */}
    {heroFeatured && (
      <section id="discover" className="content-section featured">
        <div className="section-heading">
          <div><span className="section-kicker">01 / A FRESH PICK</span><h2>Worth your <em>attention.</em></h2></div>
          <Link to="/explore" className="text-link">Explore all picks <Arrow /></Link>
        </div>
        <div className="feature-layout">
          <WebsiteCard site={heroFeatured} />
          <div className="feature-copy">
            <span className="section-kicker">CURATED FOR TODAY</span>
            <h3>{heroFeatured.name} — {heroFeatured.tagline?.toLowerCase()}.</h3>
            <p>{heroFeatured.description?.slice(0, 200)}...</p>
            <div className="byline">
              <div className="face face-1"></div>
              <span>Selected by <b>Olivia Chen</b><small>Editor, Browsey</small></span>
            </div>
            <Link to={`/website/${heroFeatured.slug}`} className="dark-button"><Bookmark size={14}/> View full profile</Link>
          </div>
        </div>
      </section>
    )}

    {/* SPONSORED SHOWCASE */}
    {sponsored.length > 0 && (
      <section className="content-section" style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: 24, padding: '28px 24px', margin: '36px 0', boxShadow: 'var(--shadow-sm)' }}>
        <div className="section-heading" style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span className="section-kicker" style={{ color: '#d97706', fontWeight: 700, letterSpacing: '0.08em', fontSize: 10.5 }}>
              ★ FEATURED SPONSORS
            </span>
            <h2 style={{ fontSize: 26, fontFamily: 'var(--serif)', margin: '4px 0 0', color: 'var(--ink)' }}>
              Promoted <em>listings.</em>
            </h2>
          </div>
          <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 500 }}>
            Curated sponsored products
          </span>
        </div>
        <div className="site-grid">
          {sponsored.map(s => (
            <WebsiteCard key={s.id || s.slug} site={s} />
          ))}
        </div>
      </section>
    )}

    {/* BROWSE BY MOOD */}
    <section className="content-section browse-section">
      <div className="section-heading">
        <div><span className="section-kicker">02 / START SOMEWHERE</span><h2>Browse by <em>mood.</em></h2></div>
        <Link to="/categories" className="text-link">All categories <Arrow /></Link>
      </div>
      <div className="mood-grid">
        {[
          ['✳','For making things','Design, code & creative tools','01'],
          ['◉','For thinking deeply','Learning, writing & research','02'],
          ['⌁','For getting organized','Workflows & productivity','03'],
          ['✦','Just for the joy of it','Culture, play & the unexpected','04']
        ].map(([i,t,d,n]) =>
          <Link to="/explore" className="mood-card" key={t}>
            <span className="mood-index">{n}</span>
            <strong>{i}</strong>
            <h3>{t}</h3>
            <p>{d}</p>
            <Arrow />
          </Link>
        )}
      </div>
    </section>

    {/* LATEST SITES */}
    <section className="content-section latest" id="all">
      <div className="section-heading">
        <div><span className="section-kicker">03 / NEWLY NOTICED</span><h2>Fresh on <em>the shelf.</em></h2></div>
        <div className="tabs">
          <Link to="/explore" className="active">All</Link>
          <Link to="/explore?sort=most-bookmarked">Most saved</Link>
          <Link to="/explore?sort=top-rated">Top rated</Link>
        </div>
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
          {trending.slice(0,6).map(site => <WebsiteCard key={site.slug || site.id} site={site} />)}
        </div>
      )}
      <div className="center">
        <Link to="/explore" className="outline-button">Load more discoveries <Arrow /></Link>
      </div>
    </section>

    {/* PHILOSOPHY */}
    <section className="statement" id="community">
      <div className="statement-inner">
        <span className="section-kicker">THE BROWSEY PHILOSOPHY</span>
        <h2>The internet is too vast<br/>to be left to <em>algorithms.</em></h2>
        <p>We're building a place for the sites that deserve to be remembered — with context, care, and a little bit of human taste.</p>
        <Link to="/explore" className="dark-button">Meet the community <Arrow /></Link>
      </div>
      <div className="statement-orbit">
        <div className="orbit orbit-a"></div>
        <div className="orbit orbit-b"></div>
        <div className="floating-card fc-one"><Spark size={17}/><span>Beautifully<br/>indexed.</span></div>
        <div className="floating-card fc-two"><Spark size={17}/><span>Human<br/>curated.</span></div>
        <div className="sphere"></div>
      </div>
    </section>

    {/* TOP RATED + REVIEWS */}
    <section className="content-section split-section">
      <div className="section-heading">
        <div><span className="section-kicker">04 / BY THE NUMBERS</span><h2>Highest <em>rated.</em></h2></div>
        <Link to="/explore?sort=top-rated" className="text-link">View all <Arrow /></Link>
      </div>
      <div className="split-layout">
        <div className="split-main">
          {loading && topRated.length === 0 ? (
            <div className="site-grid compact">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="skeleton-card" style={{ height: 260 }}>
                  <div className="skeleton-cover" style={{ height: 120 }} />
                  <div className="skeleton-body">
                    <div className="skeleton-title" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="site-grid compact">{topRated.slice(0,4).map(s => <WebsiteCard key={s.slug || s.id} site={s}/>)}</div>
          )}
        </div>
        <div className="split-side">
          <h3 className="side-title">Recent reviews</h3>
          {recentReviews.map(r => <ReviewCard key={r.id} review={r} showWebsite />)}
        </div>
      </div>
    </section>

    {/* COLLECTIONS */}
    <section className="content-section collections" id="collections">
      <div className="section-heading">
        <div><span className="section-kicker">05 / COLLECTED WITH CARE</span><h2>Follow the <em>good trails.</em></h2></div>
        <Link to="/collections" className="text-link">View collections <Arrow /></Link>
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
          {featuredCollections.map(c => <CollectionCard key={c.id} collection={c} />)}
        </div>
      )}
    </section>

    {/* CTA BANNER */}
    <section className="content-section cta-section" style={{ paddingBottom: 60 }}>
      <div className="cta-box" style={{ marginBottom: 0 }}>
        <h2>Know a great website?</h2>
        <p>Submit it to Browsey and help others discover it. Every website gets a permanent profile page.</p>
        <Link to="/submit" className="cta-button">Submit a website <Arrow /></Link>
      </div>
    </section>
  </>;
}
