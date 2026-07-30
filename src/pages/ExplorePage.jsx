import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import WebsiteCard from '../components/WebsiteCard';
import { Arrow, Filter, Grid, ListIcon, Search, ChevronDown, CategoryIcon } from '../components/Icons';
import * as api from '../api';

const sortOptions = [
  { value: 'trending', label: 'Trending' },
  { value: 'most-liked', label: 'Most liked' },
  { value: 'top-rated', label: 'Top rated' },
  { value: 'most-bookmarked', label: 'Most saved' },
  { value: 'newest', label: 'Newest' },
  { value: 'alphabetical', label: 'A–Z' },
];
const pricingOptions = ['free', 'freemium', 'paid', 'open-source'];

export default function ExplorePage() {
  const [params] = useSearchParams();
  const [sort, setSort] = useState(params.get('sort') || 'trending');
  const [selCat, setSelCat] = useState(params.get('category') || '');
  const [selPricing, setSelPricing] = useState(() => {
    const p = params.get('pricing');
    return p ? [p.toLowerCase()] : [];
  });
  const [minRating, setMinRating] = useState(0);
  const [view, setView] = useState('grid');
  const [query, setQuery] = useState(params.get('tag') || params.get('search') || params.get('q') || '');
  const [showFilter, setShowFilter] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [catDropOpen, setCatDropOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(12);

  const [categories, setCategories] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  // Sync state when URL params change (e.g. clicking tag link)
  useEffect(() => {
    const q = params.get('tag') || params.get('search') || params.get('q');
    setQuery(q || '');

    const pr = params.get('pricing');
    setSelPricing(pr ? [pr.toLowerCase()] : []);

    const cat = params.get('category');
    setSelCat(cat || '');

    const s = params.get('sort');
    if (s) setSort(s);
  }, [params]);

  // Load categories once
  useEffect(() => {
    api.getAllCategories().then(cats => setCategories(cats || []));
  }, []);

  // Fetch websites whenever filters/sort/query change
  useEffect(() => {
    let isMounted = true;
    async function loadResults() {
      if (results.length === 0) setLoading(true);
      try {
        const data = await api.getWebsites({
          categories: selCat ? [selCat] : [],
          pricing: selPricing,
          minRating,
          sort,
          query,
          limit: 100,
        });
        if (isMounted) setResults(data || []);
      } catch (err) {
        console.error('Failed to load explore results:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadResults();
    return () => { isMounted = false; };
  }, [selCat, selPricing, minRating, sort, query]);

  const selectedCategoryObj = categories.find(c => c.slug === selCat);
  const activeFilterCount = selPricing.length + (minRating > 0 ? 1 : 0);
  const toggleArr = (arr, val) => arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val];
  const chooseCategory = slug => { setSelCat(slug); setVisibleCount(12); };

  /* ---- infinite scroll ---- */
  const sentinelRef = useRef(null);
  const hasMore = visibleCount < results.length;

  const loadMore = useCallback(() => {
    setVisibleCount(c => c + 12);
  }, []);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore) return;
    const io = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) loadMore(); },
      { rootMargin: '200px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, loadMore]);

  return (
    <div className="page-shell explore-page-shell">
      <div className="page-header explore-page-header">
        <div><span className="section-kicker">EXPLORE</span><h1>Discover <em>everything.</em></h1></div>
        <p>Browse our directory of {results.length > 0 ? `${results.length} ` : ''}remarkable websites across every category.</p>
      </div>

      <div className="explore-layout">
        <aside className="explore-sidebar">
          {/* Controls Surface matching left Categories panel width */}
          <div className="explore-control-surface">
            <div className="explore-search-wrap">
              <div className="explore-search-box">
                <Search size={15}/>
                <input type="text" value={query} onChange={e => { setQuery(e.target.value); setVisibleCount(12); }} placeholder="Search websites..." />
                {query ? (
                  <button className="explore-search-clear" onClick={() => setQuery('')} aria-label="Clear search">×</button>
                ) : (
                  <kbd>⌘K</kbd>
                )}
              </div>
            </div>

            <div className="filter-bar">
              <div className="filter-left">
                <button className={'filter-toggle' + (showFilter ? ' active' : '')} onClick={() => setShowFilter(!showFilter)}>
                  <Filter size={13}/><span>Filters</span>{activeFilterCount > 0 && <span className="filter-badge">{activeFilterCount}</span>}
                </button>
                <div className={`custom-dropdown${sortOpen ? ' active-dropdown' : ''}`}>
                  <button className={'dropdown-trigger' + (sortOpen ? ' open' : '')} onClick={() => { setSortOpen(!sortOpen); setCatDropOpen(false); }} aria-expanded={sortOpen}>
                    <span>{sortOptions.find(o => o.value === sort)?.label}</span><ChevronDown size={12}/>
                  </button>
                  {sortOpen && <>
                    <div className="dropdown-backdrop" onClick={() => setSortOpen(false)}></div>
                    <div className="dropdown-menu">
                      <p>Sort websites</p>
                      {sortOptions.map(o => <button key={o.value} className={'dropdown-item' + (sort === o.value ? ' active' : '')} onClick={() => { setSort(o.value); setSortOpen(false); setVisibleCount(12); }}>
                        {o.label}{sort === o.value && <span>✓</span>}
                      </button>)}
                    </div>
                  </>}
                </div>
                {/* Mobile-only category dropdown */}
                <div className={`custom-dropdown mobile-cat-dropdown${catDropOpen ? ' active-dropdown' : ''}`}>
                  <button className={'dropdown-trigger' + (catDropOpen ? ' open' : '')} onClick={() => { setCatDropOpen(!catDropOpen); setSortOpen(false); }} aria-expanded={catDropOpen}>
                    <span>{selCat ? (categories.find(c => c.slug === selCat)?.name || 'Category') : 'All Categories'}</span><ChevronDown size={12}/>
                  </button>
                  {catDropOpen && <>
                    <div className="dropdown-backdrop" onClick={() => setCatDropOpen(false)}></div>
                    <div className="dropdown-menu">
                      <p>Filter by category</p>
                      <button className={'dropdown-item' + (!selCat ? ' active' : '')} onClick={() => { chooseCategory(''); setCatDropOpen(false); }}>
                        All Categories{!selCat && <span>✓</span>}
                      </button>
                      {categories.map(c => <button key={c.slug} className={'dropdown-item' + (selCat === c.slug ? ' active' : '')} onClick={() => { chooseCategory(c.slug); setCatDropOpen(false); }}>
                        {c.name}{selCat === c.slug && <span>✓</span>}
                      </button>)}
                    </div>
                  </>}
                </div>
              </div>
              <div className="view-toggle" aria-label="View layout">
                <button className={view === 'grid' ? 'active' : ''} onClick={() => setView('grid')} aria-label="Grid view"><Grid size={13}/></button>
                <button className={view === 'list' ? 'active' : ''} onClick={() => setView('list')} aria-label="List view"><ListIcon size={13}/></button>
              </div>
            </div>

            {showFilter && <div className="filter-panel">
              <div className="filter-group"><label>PRICING</label><div className="filter-chips">
                {pricingOptions.map(p => <button key={p} className={selPricing.includes(p) ? 'chip active' : 'chip'} onClick={() => setSelPricing(toggleArr(selPricing, p))}>{p.replace(/-/g, ' ')}</button>)}
              </div></div>
              <div className="filter-group rating-filter"><label>MINIMUM RATING <b>{minRating > 0 ? `${minRating.toFixed(1)}+` : 'Any'}</b></label><input type="range" min="0" max="5" step="0.5" value={minRating} onChange={e => setMinRating(+e.target.value)} /></div>
              {activeFilterCount > 0 && <button className="clear-filters" onClick={() => { setSelPricing([]); setMinRating(0); }}>Clear filters</button>}
            </div>}
          </div>

          <div className="explore-sidebar-section">
            <h3>Categories</h3>
            <button className={!selCat ? 'explore-cat-btn active' : 'explore-cat-btn'} onClick={() => chooseCategory('')}>
              <span className="cat-icon-sm">✳</span> All Categories
            </button>
            {categories.map(c => <button key={c.slug} className={selCat === c.slug ? 'explore-cat-btn active' : 'explore-cat-btn'} onClick={() => chooseCategory(c.slug)}>
              <span className="cat-icon-sm" style={{ display: 'inline-flex', alignItems: 'center' }}><CategoryIcon category={c} size={15} /></span>
              <span>{c.name}</span>
              <span className="explore-cat-count">{c.websiteCount}</span>
            </button>)}
          </div>
        </aside>

        <div className="explore-main">
          {loading && results.length === 0 ? (
            <div className={view === 'grid' ? 'site-grid' : 'site-list'}>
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
            <div className={view === 'grid' ? 'site-grid' : 'site-list'}>
              {results.slice(0, visibleCount).map((s, idx) => <WebsiteCard key={s.id || s.slug || idx} site={s} />)}
            </div>
          )}
          {results.length === 0 && !loading && <p className="empty-state">No websites match your search or filters. Try adjusting them.</p>}
          {hasMore && <div ref={sentinelRef} style={{ height: 1 }} />}
        </div>
      </div>
    </div>
  );
}
