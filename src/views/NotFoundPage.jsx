'use client';

import React from 'react';
import { Link } from '../compat/router';

import { Arrow, Search } from '../components/Icons';

export default function NotFoundPage() {
  return (
    <div className="page-shell">
      <div className="not-found">
        <span className="nf-code">404</span>
        <h1>Page not <em>found.</em></h1>
        <p>The page you're looking for doesn't exist or has been moved.</p>
        <div className="nf-actions">
          <Link to="/" className="dark-button"><span>Go home</span> <Arrow /></Link>
          <Link to="/explore" className="outline-button" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><span>Explore websites</span> <Arrow /></Link>
        </div>
      </div>
    </div>
  );
}
