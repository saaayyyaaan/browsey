'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from '../compat/router';
import { Search, Arrow, X, CategoryIcon } from './Icons';

import { useStore } from '../store';
import * as api from '../api';
import { getInitialAvatar } from '../data/utils';

export default function SearchCommand() {
  const { searchOpen, setSearchOpen } = useStore();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [userResults, setUserResults] = useState([]);
  const [results, setResults] = useState([]);
  const [catResults, setCatResults] = useState([]);
  const [categories, setCategories] = useState([]);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.getAllCategories().then(cats => setCategories(cats || []));
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setQuery('');
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    async function doSearch() {
      const q = query.trim();
      if (!q) {
        const trending = await api.getTrendingWebsites(5);
        setResults(trending || []);
        setUserResults([]);
        setCatResults([]);
        return;
      }

      if (q.startsWith('@')) {
        const userQuery = q.slice(1);
        const [users, sites] = await Promise.all([
          api.searchUsers(userQuery, 6),
          userQuery ? api.searchWebsites(userQuery, 4) : Promise.resolve([])
        ]);
        setUserResults(users || []);
        setResults(sites || []);
        setCatResults([]);
      } else {
        const [sites, users] = await Promise.all([
          api.searchWebsites(q, 6),
          api.searchUsers(q, 4)
        ]);
        setResults(sites || []);
        setUserResults(users || []);
        const filteredCats = categories.filter(c => c.name.toLowerCase().includes(q.toLowerCase())).slice(0, 3);
        setCatResults(filteredCats);
      }
    }
    doSearch();
  }, [query, searchOpen, categories]);

  useEffect(() => {
    if (!searchOpen) return;
    const h = e => { if (e.key === 'Escape') setSearchOpen(false); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [searchOpen]);

  function go(slug) { navigate(`/website/${slug}`); setSearchOpen(false); }
  function goCat(slug) { navigate(`/categories/${slug}`); setSearchOpen(false); }
  function goUser(username) { navigate(`/profile/${username}`); setSearchOpen(false); }

  function handleKey(e) {
    const total = userResults.length + results.length + catResults.length;
    if (total === 0) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(a => (a + 1) % total); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive(a => (a - 1 + total) % total); }
    if (e.key === 'Enter') {
      if (active < userResults.length) {
        goUser(userResults[active].username);
      } else if (active < userResults.length + results.length) {
        go(results[active - userResults.length].slug);
      } else {
        goCat(catResults[active - userResults.length - results.length].slug);
      }
    }
  }

  if (!searchOpen) return null;

  return (
    <div className="search-overlay" onClick={() => setSearchOpen(false)}>
      <div className="search-modal" onClick={e => e.stopPropagation()}>
        <div className="search-modal-box">
          <Search size={18} />
          <input
            ref={inputRef}
            value={query}
            onChange={e => { setQuery(e.target.value); setActive(0); }}
            onKeyDown={handleKey}
            placeholder="Search websites, categories, or @username..."
          />
          <kbd style={{ font: '10px var(--mono)', background: 'var(--subtle)', border: '1px solid var(--line)', borderRadius: 4, padding: '2px 5px', color: 'var(--muted)', flexShrink: 0, marginRight: 4 }}>⌘K</kbd>
          <button className="search-close" onClick={() => setSearchOpen(false)}><X size={14}/></button>
        </div>
        <div className="search-modal-results">
          {userResults.length > 0 && <>
            <div className="result-head">USERS</div>
            {userResults.map((u, i) => (
              <button
                key={u.username}
                className={'result-row' + (i === active ? ' active' : '')}
                onClick={() => goUser(u.username)}
                onMouseEnter={() => setActive(i)}
              >
                <img
                  src={u.avatarUrl || getInitialAvatar(u.displayName || u.username)}
                  alt=""
                  style={{ width: 24, height: 24, borderRadius: '50%', objectFit: 'cover' }}
                />
                <span className="result-info">
                  <b>{u.displayName || u.username}</b>
                  <small>@{u.username}</small>
                </span>
                <Arrow size={13} />
              </button>
            ))}
          </>}

          {results.length > 0 && <>
            <div className="result-head" style={{ marginTop: userResults.length > 0 ? 8 : 0 }}>
              {query ? 'WEBSITES' : 'TRENDING'}
            </div>
            {results.map((s, i) => {
              const idx = i + userResults.length;
              return (
                <button
                  key={s.slug}
                  className={'result-row' + (idx === active ? ' active' : '')}
                  onClick={() => go(s.slug)}
                  onMouseEnter={() => setActive(idx)}
                >
                  <span className="site-mark mini">{s.mark || s.name.charAt(0)}</span>
                  <span className="result-info"><b>{s.name}</b><small>{s.tagline}</small></span>
                  <Arrow size={13} />
                </button>
              );
            })}
          </>}

          {catResults.length > 0 && <>
            <div className="result-head" style={{ marginTop: 8 }}>CATEGORIES</div>
            {catResults.map((c, i) => {
              const idx = i + userResults.length + results.length;
              return (
                <button
                  key={c.slug}
                  className={'result-row' + (idx === active ? ' active' : '')}
                  onClick={() => goCat(c.slug)}
                  onMouseEnter={() => setActive(idx)}
                >
                  <span className="site-mark mini" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><CategoryIcon category={c} size={13} /></span>
                  <span className="result-info"><b>{c.name}</b><small>{c.websiteCount} websites</small></span>
                  <Arrow size={13} />
                </button>
              );
            })}
          </>}

          {query && userResults.length === 0 && results.length === 0 && catResults.length === 0 && (
            <p className="empty">No results for "{query}" — try a different search.</p>
          )}
        </div>
        <div className="search-modal-foot">
          <span>↑↓ navigate</span><span>↵ open</span><span>esc close</span>
        </div>
      </div>
    </div>
  );
}
