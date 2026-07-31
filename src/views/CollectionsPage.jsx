'use client';

import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from '../compat/router';
import CollectionCard from '../components/CollectionCard';

import { Plus, Trash2, Edit3, Lock, Eye, Bookmark, Search, X, ChevronDown } from '../components/Icons';
import * as api from '../api';
import { useStore } from '../store';
import { formatNumber } from '../data/utils';

const DRAFT_KEY = 'browsey_collection_draft';

const sortOptions = [
  { value: 'saved', label: 'Most saved' },
  { value: 'newest', label: 'Newest' },
  { value: 'alphabetical', label: 'Title A–Z' },
  { value: 'sites', label: 'Most websites' },
];

export default function CollectionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryTag = searchParams.get('tag') || '';
  const querySearch = searchParams.get('search') || searchParams.get('q') || '';
  const querySort = searchParams.get('sort') || 'saved';

  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'my'
  const [publicCollections, setPublicCollections] = useState([]);
  const [myCollections, setMyCollections] = useState([]);
  const [bookmarkedCollections, setBookmarkedCollections] = useState([]);
  const [savedDraft, setSavedDraft] = useState(null);
  const [loading, setLoading] = useState(true);

  // Search, Tag & Sort State
  const [searchVal, setSearchVal] = useState(querySearch);
  const [selectedTag, setSelectedTag] = useState(queryTag);
  const [sortBy, setSortBy] = useState(querySort);
  const [sortOpen, setSortOpen] = useState(false);

  const navigate = useNavigate();
  const { user, requireVerification } = useStore();

  // Sync state when URL searchParams change
  useEffect(() => {
    setSearchVal(searchParams.get('search') || searchParams.get('q') || '');
    setSelectedTag(searchParams.get('tag') || '');
    setSortBy(searchParams.get('sort') || 'saved');
  }, [searchParams]);

  function loadData() {
    if (publicCollections.length === 0) setLoading(true);
    // Load public collections with filters
    api.getPublicCollections({ search: searchVal, tag: selectedTag, sort: sortBy, limit: 50 })
      .then(cols => setPublicCollections(cols || []))
      .finally(() => setLoading(false));

    // Load saved draft from localStorage
    try {
      const draftStr = localStorage.getItem(DRAFT_KEY);
      if (draftStr) {
        const draftObj = JSON.parse(draftStr);
        if (draftObj && (draftObj.title || draftObj.description || draftObj.selectedWebsites?.length || draftObj.coverImageUrl)) {
          setSavedDraft(draftObj);
        } else {
          setSavedDraft(null);
        }
      } else {
        setSavedDraft(null);
      }
    } catch (e) {
      setSavedDraft(null);
    }

    // Load user collections if logged in
    if (user && user.username) {
      api.getUserCollections(user.username)
        .then(userCols => setMyCollections(userCols || []))
        .catch(() => setMyCollections([]));

      api.getBookmarkedCollectionsByUser()
        .then(bCols => setBookmarkedCollections(bCols || []))
        .catch(() => setBookmarkedCollections([]));
    }
  }

  useEffect(() => {
    loadData();
  }, [user?.id, searchVal, selectedTag, sortBy]);

  const [deleteModal, setDeleteModal] = useState({ open: false, type: '', id: null, title: '' });

  function handleOpenCreate() {
    if (!requireVerification('create a collection', () => navigate('/collections/new'))) return;
    navigate('/collections/new');
  }

  function handleClearDraft(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (e && e.stopPropagation) e.stopPropagation();
    setDeleteModal({ open: true, type: 'draft', id: null, title: 'Draft' });
  }

  function handleDeleteUserCollection(e, col) {
    if (e && e.preventDefault) e.preventDefault();
    if (e && e.stopPropagation) e.stopPropagation();
    const colId = typeof col === 'object' ? col?.id : col;
    const colTitle = typeof col === 'object' ? col?.title : myCollections.find(c => c.id === col)?.title;
    setDeleteModal({ open: true, type: 'collection', id: colId, title: colTitle || 'Collection' });
  }

  async function handleConfirmDelete() {
    if (!deleteModal.open) return;
    if (deleteModal.type === 'draft') {
      localStorage.removeItem(DRAFT_KEY);
      setSavedDraft(null);
    } else if (deleteModal.type === 'collection' && deleteModal.id) {
      try {
        await api.deleteCollection(deleteModal.id);
        setMyCollections(prev => prev.filter(c => c.id !== deleteModal.id));
        setPublicCollections(prev => prev.filter(c => c.id !== deleteModal.id));
      } catch (err) {
        console.error('Failed to delete collection:', err);
      }
    }
    setDeleteModal({ open: false, type: '', id: null, title: '' });
  }

  return (
    <div className="page-shell">
      {/* Header */}
      <div className="page-header collections-page-header" style={{ marginBottom: 24 }}>
        <span className="section-kicker" style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)', display: 'block', marginBottom: 4 }}>
          05 / CURATED LISTS
        </span>
        <h1 style={{ fontFamily: 'var(--serif)', fontSize: 40, fontWeight: 400, color: 'var(--ink)', margin: 0, lineHeight: 1.1 }}>
          Community <em>collections.</em>
        </h1>
        <p style={{ fontSize: 15, color: 'var(--muted)', margin: '8px 0 0', maxWidth: 580, lineHeight: 1.5 }}>
          Themed lists of websites curated by the Browsey community — like playlists, but for the internet.
        </p>
      </div>

      {/* Tabs Switcher + Create Collection Row */}
      <div className="collections-tabs-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 24 }}>
        <div className="ep-tabs" style={{ display: 'inline-flex', width: 'fit-content', margin: 0, flexShrink: 0 }}>
          <button
            className={`ep-tab ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            All Collections
          </button>
          {user && (
            <button
              className={`ep-tab ${activeTab === 'my' ? 'active' : ''}`}
              onClick={() => setActiveTab('my')}
            >
              My Collections
            </button>
          )}
        </div>

        <button className="dark-button collections-create-btn" onClick={handleOpenCreate} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 38, padding: '0 18px', borderRadius: 20, fontSize: 13, flexShrink: 0, whiteSpace: 'nowrap' }}>
          <Plus size={16}/> <span className="btn-text-desktop">Create Collection</span><span className="btn-text-mobile">Create</span>
        </button>
      </div>

      {/* Search, Filter & Sort Controls */}
      {activeTab === 'all' && (
        <div style={{ marginBottom: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Row 1: Search Box (Full Width) */}
          <div className="collections-controls-row" style={{ width: '100%' }}>
            <div className="explore-search-box" style={{ width: '100%', minHeight: 44 }}>
              <Search size={17} style={{ color: 'var(--muted)', flexShrink: 0 }} />
              <input
                type="text"
                placeholder="Search collections by title, description, or #tag..."
                value={searchVal}
                onChange={e => setSearchVal(e.target.value)}
              />
              {searchVal ? (
                <button type="button" className="explore-search-clear" onClick={() => setSearchVal('')} aria-label="Clear search">
                  ×
                </button>
              ) : (
                <kbd>⌘K</kbd>
              )}
            </div>
          </div>

          {/* Row 2: Tag Chips (Left) + Sort Dropdown (Right) */}
          <div className="collections-filter-bar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, width: '100%' }}>
            {/* Tag Chips (Scrollable on small screens) */}
            <div className="collections-tags-scroll" style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 1, overflowX: 'auto' }}>
              {['ai', 'developer-tools', 'design', 'productivity', 'open-source'].map(t => {
                const isActive = selectedTag.toLowerCase() === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSelectedTag(isActive ? '' : t)}
                    style={{
                      height: 32,
                      padding: '0 13px',
                      fontSize: 12,
                      fontWeight: isActive ? 600 : 500,
                      borderRadius: 16,
                      border: isActive ? '1px solid var(--ink)' : '1px solid var(--border)',
                      background: isActive ? 'var(--ink)' : 'var(--card-bg)',
                      color: isActive ? 'var(--paper)' : 'var(--muted)',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      display: 'inline-flex',
                      alignItems: 'center',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                    }}
                  >
                    #{t}
                  </button>
                );
              })}

              {(selectedTag || searchVal) && (
                <button
                  type="button"
                  onClick={() => { setSelectedTag(''); setSearchVal(''); }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--muted)',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                    padding: '2px 8px',
                    textDecoration: 'underline',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>

            {/* ONE SINGLE Custom Popover Dropdown for Sorting (Positioned beside tags) */}
            <div className="custom-dropdown collections-sort-dropdown" style={{ flexShrink: 0 }}>
              <button
                type="button"
                className={'dropdown-trigger' + (sortOpen ? ' open' : '')}
                onClick={() => setSortOpen(!sortOpen)}
                aria-expanded={sortOpen}
                style={{
                  height: 32,
                  padding: '0 13px',
                  fontSize: 12,
                  fontWeight: 500,
                  borderRadius: 16,
                  border: '1px solid var(--border)',
                  background: 'var(--card-bg)',
                  color: 'var(--ink)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                <span className="sort-by-label" style={{ color: 'var(--muted)' }}>Sort by:</span>
                <span style={{ fontWeight: 600 }}>{sortOptions.find(o => o.value === sortBy)?.label || 'Most saved'}</span>
                <ChevronDown size={12} />
              </button>
              {sortOpen && (
                <>
                  <div className="dropdown-backdrop" onClick={() => setSortOpen(false)} />
                  <div className="dropdown-menu" style={{ width: 170, zIndex: 30, right: 0, left: 'auto' }}>
                    <p>SORT COLLECTIONS</p>
                    {sortOptions.map(o => (
                      <button
                        key={o.value}
                        type="button"
                        className={'dropdown-item' + (sortBy === o.value ? ' active' : '')}
                        onClick={() => {
                          setSortBy(o.value);
                          setSortOpen(false);
                        }}
                      >
                        <span>{o.label}</span>
                        {sortBy === o.value && <span>✓</span>}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab Content: ALL COLLECTIONS */}
      {activeTab === 'all' && (
        <>
          {loading && publicCollections.length === 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 14 }}>
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="skeleton-card" style={{ height: 260 }}>
                  <div className="skeleton-cover" style={{ height: 140 }} />
                  <div className="skeleton-body">
                    <div className="skeleton-title" style={{ width: '75%' }} />
                    <div className="skeleton-line" style={{ width: '90%' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 14 }}>
              {publicCollections.map(c => <CollectionCard key={c.id} collection={c} />)}
            </div>
          )}

          {publicCollections.length === 0 && !loading && (
            <div className="empty-state" style={{ padding: 48, textAlign: 'center', background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: 20, marginTop: 20 }}>
              <h3 style={{ fontFamily: 'var(--serif)', fontSize: 24, fontWeight: 400, margin: '0 0 8px', color: 'var(--ink)' }}>No public collections created yet</h3>
              <p style={{ color: 'var(--muted)', fontSize: 14, margin: '0 0 16px' }}>Be the first to curate a themed list of websites!</p>
              <button className="dark-button" onClick={handleOpenCreate}>
                <Plus size={14}/> Create Collection
              </button>
            </div>
          )}
        </>
      )}

      {/* Tab Content: MY COLLECTIONS */}
      {activeTab === 'my' && user && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
          {/* Draft Section */}
          {savedDraft && (
            <div className="ep-form-minimal" style={{ maxWidth: '100%', borderColor: 'rgba(234, 179, 8, 0.4)', background: 'var(--card-bg)', padding: 20, borderRadius: 20, border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <span className="ep-status-minimal" style={{ color: '#d97706', borderColor: 'rgba(217, 119, 6, 0.3)', background: 'rgba(217, 119, 6, 0.08)', fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 14 }}>
                  Unpublished Draft
                </span>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>Auto-saved in browser</span>
              </div>

              <div className="mc-draft-card" style={{ display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
                {savedDraft.coverImageUrl && (
                  <div
                    className="mc-draft-cover"
                    style={{ backgroundImage: `url(${savedDraft.coverImageUrl})`, width: 120, height: 80, borderRadius: 12, backgroundSize: 'cover', backgroundPosition: 'center', border: '1px solid var(--border)' }}
                  />
                )}
                <div className="mc-draft-info" style={{ flex: 1, minWidth: 200 }}>
                  <h3 style={{ fontFamily: 'var(--serif)', fontSize: 22, fontWeight: 400, margin: '0 0 4px', color: 'var(--ink)' }}>
                    {savedDraft.title || 'Untitled Collection Draft'}
                  </h3>
                  <p style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 8px', lineHeight: 1.4 }}>
                    {savedDraft.description || 'No description added yet.'}
                  </p>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink)' }}>
                    {savedDraft.selectedWebsites?.length || 0} websites selected
                  </div>
                </div>

                <div className="mc-draft-actions" style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <Link to="/collections/new" className="dark-button" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', height: 36, padding: '0 18px', fontSize: 13 }}>
                    Resume Draft
                  </Link>
                  <button type="button" onClick={handleClearDraft} className="outline-button" style={{ height: 36, padding: '0 14px', fontSize: 12.5, color: '#ef4444' }}>
                    Delete Draft
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Bookmarked Collections */}
          {bookmarkedCollections.length > 0 && (
            <div>
              <h3 style={{ fontFamily: 'var(--serif)', fontSize: 24, fontWeight: 400, margin: '0 0 18px', color: 'var(--ink)', display: 'flex', alignItems: 'center', gap: 10 }}>
                <Bookmark size={18} style={{ fill: 'currentColor' }} /> Saved Collections ({bookmarkedCollections.length})
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 14 }}>
                {bookmarkedCollections.map(c => (
                  <CollectionCard key={c.id} collection={c} />
                ))}
              </div>
            </div>
          )}

          {/* Published & Private Collections List */}
          <div>
            <h3 style={{ fontFamily: 'var(--serif)', fontSize: 24, fontWeight: 400, margin: '0 0 18px', color: 'var(--ink)' }}>
              My Created Collections ({myCollections.length})
            </h3>

            {myCollections.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 14 }}>
                {myCollections.map(c => (
                  <CollectionCard
                    key={c.id}
                    collection={c}
                    isMyCollection={true}
                    onEdit={id => navigate(`/collections/${id}/edit`)}
                    onDelete={handleDeleteUserCollection}
                  />
                ))}
              </div>
            ) : (
              <div style={{ padding: '44px 20px', textAlign: 'center', background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: 20 }}>
                <p style={{ margin: '0 0 14px', color: 'var(--muted)', fontSize: 14 }}>You haven't published any collections yet.</p>
                <button className="dark-button" onClick={handleOpenCreate}>
                  <Plus size={14}/> Create Collection
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Custom Delete Confirmation Modal */}
      {deleteModal.open && (
        <div className="modal-backdrop" onClick={() => setDeleteModal({ open: false, type: '', id: null, title: '' })}>
          <div
            className="modal-content claim-modal"
            onClick={e => e.stopPropagation()}
            style={{ maxWidth: 400, borderRadius: 20, padding: 24, background: 'var(--card-bg)', border: '1px solid var(--border)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>
                {deleteModal.type === 'draft' ? 'Delete Draft' : 'Delete Collection'}
              </h3>
              <button
                type="button"
                onClick={() => setDeleteModal({ open: false, type: '', id: null, title: '' })}
                style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer' }}
              >
                <X size={16} />
              </button>
            </div>
            <p style={{ fontSize: 13.5, color: 'var(--muted)', margin: '0 0 24px', lineHeight: 1.5 }}>
              {deleteModal.type === 'draft'
                ? 'Are you sure you want to delete this collection draft? This action cannot be undone.'
                : <>Are you sure you want to delete <b>"{deleteModal.title}"</b>? This action cannot be undone.</>}
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="outline-button"
                onClick={() => setDeleteModal({ open: false, type: '', id: null, title: '' })}
                style={{ height: 36, padding: '0 18px', borderRadius: 18, fontSize: 12.5 }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                style={{
                  height: 36,
                  padding: '0 20px',
                  borderRadius: 18,
                  fontSize: 12.5,
                  fontWeight: 600,
                  background: '#ef4444',
                  color: '#ffffff',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CreateCollectionModal({ onClose, onCreated, notify }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    const h = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  async function handleCoverUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const url = await api.uploadImage(file, 'collections');
      setCoverImageUrl(url);
      notify('Cover image uploaded!');
    } catch (err) {
      setError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) { setError('Title is required'); return; }
    setLoading(true);
    setError('');
    try {
      const res = await api.createCollection({
        title: title.trim(),
        description: description.trim(),
        coverImageUrl: coverImageUrl.trim(),
        isPublic,
      });
      onCreated(res);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to create collection');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 480 }}>
        <button className="modal-close" onClick={onClose} aria-label="Close">
          <X size={16} />
        </button>

        <div style={{ marginBottom: 20 }}>
          <h2 style={{ fontSize: 20, margin: '0 0 4px' }}>Create Collection</h2>
          <p style={{ fontSize: 13, color: 'var(--muted)', margin: 0 }}>Curate a list of websites around a topic or theme</p>
        </div>

        {error && (
          <div className="auth-error" style={{ marginBottom: 16 }}>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group">
            <label>Title</label>
            <input
              type="text"
              placeholder="e.g. Essential Developer Tools"
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              placeholder="What is this collection about?"
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          <div className="form-group">
            <label>Cover Image</label>
            <div className="upload-input-row">
              <input
                type="url"
                placeholder="https://cdn.browsey.space/..."
                value={coverImageUrl}
                onChange={e => setCoverImageUrl(e.target.value)}
                className="flex-1"
                style={{ height: 38, padding: '0 12px', borderRadius: 8, background: 'var(--card-bg)', border: '1px solid var(--border)' }}
              />
              <input type="file" ref={fileInputRef} onChange={handleCoverUpload} accept="image/*" style={{ display: 'none' }} />
              <button type="button" className="outline-button upload-btn" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
                {uploading ? 'Uploading...' : 'Upload Cover'}
              </button>
            </div>
          </div>

          <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', background: 'var(--card-bg)', padding: '12px 14px', borderRadius: 8, border: '1px solid var(--border)' }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 13 }}>Public Collection</div>
              <div style={{ fontSize: 11, color: 'var(--muted)' }}>Anyone can view this collection on Browsey</div>
            </div>
            <input
              type="checkbox"
              checked={isPublic}
              onChange={e => setIsPublic(e.target.checked)}
              style={{ width: 18, height: 18, cursor: 'pointer' }}
            />
          </div>

          <div className="edit-profile-actions" style={{ marginTop: 8 }}>
            <button type="button" className="outline-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="dark-button" disabled={loading}>
              <Spark size={14}/> {loading ? 'Creating...' : 'Create Collection'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
