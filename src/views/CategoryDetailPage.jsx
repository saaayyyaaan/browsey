'use client';

import React, { useState, useEffect } from 'react';
import { useParams, Link } from '../compat/router';
import WebsiteCard from '../components/WebsiteCard';

import { Arrow, CategoryIcon } from '../components/Icons';
import * as api from '../api';

export default function CategoryDetailPage() {
  const { slug } = useParams();
  const [cat, setCat] = useState(null);
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      setLoading(true);
      try {
        const c = await api.getCategoryBySlug(slug);
        if (isMounted) {
          setCat(c);
          setLoading(false); // Unblock UI immediately — header renders instantly!
        }
        if (c) {
          const list = await api.getWebsitesByCategory(slug);
          if (isMounted) setSites(list || []);
        }
      } catch (err) {
        console.error('Failed to load category:', err);
        if (isMounted) setLoading(false);
      }
    }
    loadData();
    return () => { isMounted = false; };
  }, [slug]);

  if (loading && !cat) return (
    <div className="page-shell">
      <div className="skeleton-collection-banner" style={{ height: 120, marginBottom: 32 }} />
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
    </div>
  );

  if (!cat) return <div className="page-shell"><h2>Category not found</h2><Link to="/categories" className="outline-button">All categories <Arrow /></Link></div>;

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <span className="section-kicker"><Link to="/categories">CATEGORIES</Link> / {cat.name.toUpperCase()}</span>
          <h1><span className="cat-icon-lg" style={{ display: 'inline-flex', alignItems: 'center' }}><CategoryIcon category={cat} size={32} /></span> {cat.name}</h1>
        </div>
        <p>{cat.description}</p>
      </div>
      {sites.length > 0 ? (
        <div className="site-grid">
          {sites.map(s => <WebsiteCard key={s.slug || s.id} site={s} />)}
        </div>
      ) : (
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
      )}
    </div>
  );
}
