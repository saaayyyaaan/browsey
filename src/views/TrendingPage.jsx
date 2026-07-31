'use client';

import React, { useState, useEffect } from 'react';
import WebsiteCard from '../components/WebsiteCard';
import { TrendUp, Arrow } from '../components/Icons';
import * as api from '../api';
import { Link } from '../compat/router';


export default function TrendingPage() {
  const [trending, setTrending] = useState([]);
  const [newest, setNewest] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [t, n] = await Promise.all([
          api.getTrendingWebsites(20),
          api.getNewestWebsites(6),
        ]);
        setTrending(t || []);
        setNewest(n || []);
      } catch (err) {
        console.error('Error loading trending page:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="page-shell">
      <div className="page-header">
        <div><span className="section-kicker"><TrendUp size={12}/> WHAT'S HOT</span><h1>Trending <em>right now.</em></h1></div>
        <p>Websites gaining the most momentum this week based on views, saves, and reviews.</p>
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
                <div className="skeleton-chips">
                  <div className="skeleton-chip" />
                  <div className="skeleton-chip" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="site-grid">
          {trending.map(s => <WebsiteCard key={s.slug} site={s} />)}
        </div>
      )}
      {trending.length === 0 && !loading && <p className="empty-state">No trending websites right now. Check back soon!</p>}

      <div className="section-heading" style={{marginTop:80}}>
        <div><span className="section-kicker">RECENTLY ADDED</span><h2>Newest <em>additions.</em></h2></div>
        <Link to="/explore?sort=newest" className="text-link">View all <Arrow /></Link>
      </div>
      {loading && newest.length === 0 ? (
        <div className="site-grid">
          {Array.from({ length: 3 }).map((_, i) => (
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
          {newest.map(s => <WebsiteCard key={s.slug} site={s} />)}
        </div>
      )}
    </div>
  );
}
