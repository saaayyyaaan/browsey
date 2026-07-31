'use client';

import React, { useState, useEffect } from 'react';
import { Link } from '../compat/router';
import { Arrow, CategoryIcon } from '../components/Icons';

import * as api from '../api';

function getCardVariant(i) {
  // Tetris packing pattern for 4-column grid with 0 gaps
  const pattern = ['big', 'big', 'wide', 'medium', 'medium', 'medium', 'medium', 'wide', 'big', 'wide', 'medium', 'medium'];
  return pattern[i % pattern.length];
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getAllCategories()
      .then(cats => setCategories(cats || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-shell">
      <div className="page-header">
        <div><span className="section-kicker">BROWSE</span><h1>All <em>categories.</em></h1></div>
        <p>Explore {categories.length > 0 ? `${categories.length} ` : ''}categories covering every corner of the web.</p>
      </div>
      {loading && categories.length === 0 ? (
        <div className="categories-grid">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className={`cat-card ${getCardVariant(i)} skeleton-card`} style={{ height: 160 }} />
          ))}
        </div>
      ) : (
        <div className="categories-grid">
          {categories.map((cat, i) => {
            const variant = getCardVariant(i);
            const iconSize = variant === 'big' ? 32 : variant === 'wide' || variant === 'tall' ? 26 : 22;
            return (
              <Link key={cat.slug} to={`/categories/${cat.slug}`} className={`cat-card ${variant}`}>
                <span className="cat-icon"><CategoryIcon category={cat} size={iconSize} /></span>
                <h3>{cat.name}</h3>
                <p>{cat.description}</p>
                <span className="cat-count">{cat.websiteCount || 0} websites</span>
                <Arrow className="cat-arrow" />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
