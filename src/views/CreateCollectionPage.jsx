'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useParams } from '../compat/router';
import { X, Search, Plus, Check, Globe, Bookmark } from '../components/Icons';

import { useStore } from '../store';
import * as api from '../api';
import ImageCropModal from '../components/ImageCropModal';
import UnsavedChangesModal from '../components/UnsavedChangesModal';
import { useUnsavedChanges } from '../hooks/useUnsavedChanges';

const DRAFT_KEY = 'browsey_collection_draft';

export default function CreateCollectionPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { user, openAuthModal, requireVerification, notify, openSubmitModal } = useStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [selectedWebsites, setSelectedWebsites] = useState([]);

  // Website Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const searchRef = useRef(null);

  // Status & Image Upload
  const [loading, setLoading] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [error, setError] = useState('');
  const [draftSaved, setDraftSaved] = useState(false);
  const [hasRestoredDraft, setHasRestoredDraft] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

  // Unsaved changes tracking
  const isDirty = Boolean(title.trim() || description.trim() || tagsInput.trim() || coverImageUrl || selectedWebsites.length > 0);
  const { showPromptModal, confirmNavigation, handleConfirmLeave, handleCancelStay } = useUnsavedChanges(isDirty);

  // Cropper Modal
  const [cropModal, setCropModal] = useState({ open: false, file: null });
  const coverInputRef = useRef(null);

  useEffect(() => {
    if (!user) {
      openAuthModal('login');
      notify('Please sign in to create a collection');
    }
  }, [user]);

  // Load existing collection if editing, or restore draft if creating new
  useEffect(() => {
    if (isEditing && id) {
      api.getCollectionById(id).then(col => {
        if (col) {
          setTitle(col.title || '');
          setDescription(col.description || '');
          setTagsInput(Array.isArray(col.tags) ? col.tags.join(', ') : (typeof col.tags === 'string' ? col.tags : ''));
          setCoverImageUrl(col.coverImageUrl || col.coverImage || '');
          setIsPublic(col.isPublic !== false);
          if (col.websiteSlugs && col.websiteSlugs.length > 0) {
            Promise.all(col.websiteSlugs.map(slug => api.getWebsiteBySlug(slug)))
              .then(sites => setSelectedWebsites(sites.filter(Boolean)));
          }
        }
      });
    } else {
      // Check for saved draft
      const savedDraftStr = localStorage.getItem(DRAFT_KEY);
      if (savedDraftStr) {
        try {
          const draft = JSON.parse(savedDraftStr);
          if (draft && (draft.title || draft.description || draft.selectedWebsites?.length || draft.coverImageUrl)) {
            setTitle(draft.title || '');
            setDescription(draft.description || '');
            setTagsInput(draft.tagsInput || '');
            setCoverImageUrl(draft.coverImageUrl || '');
            setIsPublic(draft.isPublic !== false);
            setSelectedWebsites(draft.selectedWebsites || []);
            setHasRestoredDraft(true);
          }
        } catch (e) {}
      }
    }
  }, [id, isEditing]);

  // Auto-save draft to localStorage immediately (when creating new)
  useEffect(() => {
    if (isEditing) return;
    if (title || description || coverImageUrl || selectedWebsites.length > 0) {
      const draft = {
        title,
        description,
        tagsInput,
        coverImageUrl,
        isPublic,
        selectedWebsites,
        updatedAt: Date.now(),
      };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      setDraftSaved(true);
      const timer = setTimeout(() => setDraftSaved(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [title, description, tagsInput, coverImageUrl, isPublic, selectedWebsites, isEditing]);

  // Website Search Effect
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setSearching(false);
      return;
    }

    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const res = await api.searchWebsites(searchQuery.trim(), 8);
        setSearchResults(res || []);
      } catch (err) {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Handle Cover Select & Crop
  function handleCoverSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setError('Cover image must be 10MB or smaller.');
      if (coverInputRef.current) coverInputRef.current.value = '';
      return;
    }
    setError('');
    setCropModal({ open: true, file });
    if (coverInputRef.current) coverInputRef.current.value = '';
  }

  async function handleCropComplete(croppedFile) {
    setCropModal({ open: false, file: null });
    setUploadingCover(true);
    setError('');
    try {
      const url = await api.uploadImage(croppedFile, 'collections');
      setCoverImageUrl(url);
      if (!isEditing) {
        const draft = {
          title,
          description,
          coverImageUrl: url,
          isPublic,
          selectedWebsites,
          updatedAt: Date.now(),
        };
        localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
        setDraftSaved(true);
        setTimeout(() => setDraftSaved(false), 2000);
      }
    } catch (err) {
      setError(err.message || 'Failed to upload cover image');
    } finally {
      setUploadingCover(false);
    }
  }

  function handleRemoveCover() {
    setCoverImageUrl('');
    if (!isEditing) {
      const draft = {
        title,
        description,
        coverImageUrl: '',
        isPublic,
        selectedWebsites,
        updatedAt: Date.now(),
      };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      setDraftSaved(true);
      setTimeout(() => setDraftSaved(false), 2000);
    }
  }

  function handleAddWebsite(site) {
    if (selectedWebsites.some(s => s.id === site.id || s.slug === site.slug)) {
      notify('Website already added to collection');
      return;
    }
    setSelectedWebsites(prev => [...prev, site]);
    if (validationErrors.websites) setValidationErrors(prev => ({ ...prev, websites: undefined }));
    setSearchQuery('');
    setSearchResults([]);
  }

  function handleRemoveWebsite(siteIdOrSlug) {
    setSelectedWebsites(prev => prev.filter(s => s.id !== siteIdOrSlug && s.slug !== siteIdOrSlug));
  }

  function handleClearDraft() {
    localStorage.removeItem(DRAFT_KEY);
    setTitle('');
    setDescription('');
    setCoverImageUrl('');
    setSelectedWebsites([]);
    setHasRestoredDraft(false);
    notify('Draft cleared');
  }

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  function handleDeleteCollection() {
    if (!isEditing || !id) return;
    setDeleteModalOpen(true);
  }

  async function confirmDeleteCollection() {
    try {
      await api.deleteCollection(id);
      navigate('/collections');
    } catch (err) {
      setError(err.message || 'Failed to delete collection');
    } finally {
      setDeleteModalOpen(false);
    }
  }

  function validateCollectionForm() {
    const errs = {};
    if (!title.trim()) errs.title = 'Collection Title is mandatory';
    if (!description.trim()) errs.description = 'Description is mandatory';
    if (selectedWebsites.length === 0) errs.websites = 'Add at least one website to collection';

    setValidationErrors(errs);
    if (Object.keys(errs).length > 0) {
      console.warn('[Browsey Validation] Mandatory fields missing in Collection form:', errs);
      return false;
    }
    return true;
  }

  async function handlePublish(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (!requireVerification('create a collection', handlePublish)) return;
    
    if (!validateCollectionForm()) {
      const msg = 'Please fill up all mandatory collection fields (* Required) before submitting!';
      setError(msg);
      notify(msg, 'error');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const websiteSlugs = selectedWebsites.map(s => s.slug || s.id);
      let res;
      if (isEditing) {
        res = await api.updateCollection(id, {
          title: title.trim(),
          description: description.trim(),
          tags: tagsInput,
          coverImageUrl,
          isPublic,
          websiteSlugs,
        });
        notify('Collection updated!');
        navigate(`/collections/${res?.id || id}`);
      } else {
        res = await api.createCollection({
          title: title.trim(),
          description: description.trim(),
          tags: tagsInput,
          coverImageUrl,
          isPublic,
          websiteSlugs,
        });
        localStorage.removeItem(DRAFT_KEY);
        notify('Collection published!');
        navigate(`/collections/${res?.id || id}`);
      }
    } catch (err) {
      setError(err.message || 'Failed to save collection');
      setLoading(false);
    }
  }

  return (
    <div className="ep-page create-collection-page">
      {/* Header */}
      <div className="ep-header">
        <Link
          to="/collections"
          className="ep-back-link"
          onClick={(e) => {
            if (isDirty) {
              e.preventDefault();
              confirmNavigation(() => navigate('/collections'));
            }
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
          Back to Collections
        </Link>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 className="ep-header-title">
            {isEditing ? 'Edit ' : 'Create '}<em>collection.</em>
          </h1>
          {draftSaved && <span className="ep-status-minimal is-ok">✓ Saved to draft</span>}
        </div>
        <p className="ep-header-subtitle">
          Curate a themed list of websites listed on Browsey.
        </p>
      </div>

      {hasRestoredDraft && !isEditing && (
        <div className="ep-error" style={{ borderColor: '#282828', background: '#0E0E0E', color: 'var(--ink)', marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderRadius: 0 }}>
          <span>Restored saved draft.</span>
          <button type="button" onClick={handleClearDraft} className="ep-cancel-minimal" style={{ fontSize: '12px', padding: '4px 10px', borderRadius: 0 }}>
            Clear Draft
          </button>
        </div>
      )}

      {error && (
        <div className="ep-error" style={{ borderRadius: 0 }}>
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handlePublish} className="ep-form-minimal" style={{ maxWidth: '100%', background: '#050505', border: '1px solid #181818', borderRadius: 0, padding: 32 }}>
        {/* Cover Image Upload (3:1 Aspect Ratio) */}
        <div className="ep-group-minimal">
          <label className="ep-label-minimal">
            Cover Image <span className="ep-label-hint-minimal">(3:1 ratio, Max 10MB)</span>
          </label>
          <div
            className={`cc-cover-box-minimal ${!coverImageUrl ? 'is-empty' : ''}`}
            style={coverImageUrl ? { backgroundImage: `url(${coverImageUrl})` } : {}}
            onClick={() => coverInputRef.current?.click()}
          >
            {!coverImageUrl ? (
              <div className="cc-cover-empty-prompt">
                <Plus size={20} />
                <span>Choose / Upload Cover Image</span>
              </div>
            ) : (
              <div className="ep-media-hover-overlay">
                <span className="ep-hover-action-text">{uploadingCover ? 'Uploading...' : 'Change Cover'}</span>
                <button
                  type="button"
                  className="ep-hover-remove-btn"
                  onClick={(e) => { e.stopPropagation(); handleRemoveCover(); }}
                >
                  Remove Cover
                </button>
              </div>
            )}
          </div>
          <input type="file" ref={coverInputRef} onChange={handleCoverSelect} accept="image/*" style={{ display: 'none' }} />
        </div>

        {/* Collection Title */}
        <div className="ep-group-minimal">
          <div className="ep-label-row">
            <label className="ep-label-minimal">Collection Title <span style={{ color: '#ef4444' }}>*</span></label>
            <span className="ep-counter-minimal">{title.length}/80</span>
          </div>
          <input
            type="text"
            className="ep-input-minimal"
            value={title}
            onChange={e => { setTitle(e.target.value); if (validationErrors.title) setValidationErrors(prev => ({...prev, title: undefined})); }}
            placeholder="e.g. Essential Developer Tools & Resources"
            maxLength={80}
            style={validationErrors.title ? { border: '1.5px solid #ef4444', boxShadow: '0 0 0 3px rgba(239, 68, 68, 0.15)' } : {}}
          />
        </div>

        {/* Collection Description */}
        <div className="ep-group-minimal">
          <div className="ep-label-row">
            <label className="ep-label-minimal">Description <span style={{ color: '#ef4444' }}>*</span></label>
            <span className="ep-counter-minimal">{description.length}/600</span>
          </div>
          <textarea
            className="ep-textarea-minimal"
            placeholder="What is this collection about? Explain the theme or purpose..."
            value={description}
            onChange={e => { setDescription(e.target.value); if (validationErrors.description) setValidationErrors(prev => ({...prev, description: undefined})); }}
            rows={4}
            maxLength={600}
            style={validationErrors.description ? { border: '1.5px solid #ef4444', boxShadow: '0 0 0 3px rgba(239, 68, 68, 0.15)' } : {}}
          />
        </div>

        {/* SEO Tags (Comma separated, max 5) */}
        <div className="ep-group-minimal">
          <div className="ep-label-row">
            <label className="ep-label-minimal">SEO Tags</label>
            <span className="ep-counter-minimal" style={{ fontSize: 11.5, color: 'var(--muted)' }}>
              Separated by commas, max 5 tags
            </span>
          </div>
          <input
            type="text"
            className="ep-input-minimal"
            value={tagsInput}
            onChange={e => setTagsInput(e.target.value)}
            placeholder="e.g. ai, design, developer-tools, productivity"
          />
          {tagsInput.trim() && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
              {tagsInput.split(',').map(t => t.trim().toLowerCase().replace(/^#/, '')).filter(Boolean).slice(0, 5).map((tag, idx) => (
                <span key={idx} style={{ fontSize: 11.5, padding: '3px 10px', borderRadius: 14, background: 'var(--card-bg)', border: '1px solid var(--border)', color: 'var(--ink)', fontWeight: 500 }}>
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Add Websites Section (Database Only) */}
        <div className="ep-group-minimal" style={{ marginTop: '8px' }}>
          <div className="ep-label-row">
            <label className="ep-label-minimal">
              Websites in Collection <span style={{ color: '#ef4444' }}>*</span> <span className="ep-label-hint-minimal">({selectedWebsites.length} selected)</span>
            </label>
            {validationErrors.websites && <span style={{ color: '#ef4444', fontSize: 11.5, fontWeight: 500 }}>Select at least 1 website</span>}
          </div>
          <p className="as-desc-minimal">
            Search and select websites already listed on Browsey database to add to your collection.
          </p>

          {/* Database Search Input */}
          <div className="cc-search-wrap" ref={searchRef}>
            <div className="cc-search-input-box" style={validationErrors.websites ? { border: '1.5px solid #ef4444', borderRadius: 12 } : {}}>
              <Search size={16} className="cc-search-icon" />
              <input
                type="text"
                className="ep-input-minimal cc-search-input"
                placeholder="Search listed websites by title or domain..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
              {searching && <span className="cc-search-loader">...</span>}
            </div>

            {/* Live Search Results Dropdown */}
            {searchQuery.trim() && (
              <div className="cc-search-results-menu">
                {searchResults.length > 0 ? (
                  searchResults.map(site => {
                    const isAdded = selectedWebsites.some(s => s.id === site.id || s.slug === site.slug);
                    const name = site.name || site.title || site.slug;
                    const domain = site.domain || site.url || '';
                    const favicon = site.logoUrl || site.faviconUrl || site.favicon || `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
                    return (
                      <div
                        key={site.slug || site.id}
                        className={`cc-search-result-item ${isAdded ? 'added' : ''}`}
                        onClick={() => !isAdded && handleAddWebsite(site)}
                      >
                        <img src={favicon} alt="" className="cc-result-logo" onError={(e) => { e.target.style.display = 'none'; }} />
                        <div className="cc-result-info">
                          <div className="cc-result-title">{name}</div>
                          <div className="cc-result-domain">{domain}</div>
                        </div>
                        <button type="button" className={`cc-result-add-btn ${isAdded ? 'is-added' : ''}`} disabled={isAdded}>
                          {isAdded ? '✓ Added' : '+ Add'}
                        </button>
                      </div>
                    );
                  })
                ) : !searching ? (
                  <div className="cc-no-results">
                    <p>No listed websites found matching "{searchQuery}".</p>
                    <div className="cc-unlisted-prompt">
                      <span>Not listed yet on Browsey?</span>
                      <button type="button" className="ep-add-link-minimal" onClick={() => openSubmitModal()}>
                        + Submit Website to Database
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            )}
          </div>

          {/* Selected Websites List */}
          {selectedWebsites.length > 0 ? (
            <div className="cc-selected-grid">
              {selectedWebsites.map(site => {
                const name = site.name || site.title || site.slug;
                const domain = site.domain || site.url || '';
                const favicon = site.logoUrl || site.faviconUrl || site.favicon || `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
                return (
                  <div key={site.slug || site.id} className="cc-selected-card">
                    <img src={favicon} alt="" className="cc-selected-logo" onError={(e) => { e.target.style.display = 'none'; }} />
                    <div className="cc-selected-info">
                      <span className="cc-selected-title">{name}</span>
                      <span className="cc-selected-domain">{domain}</span>
                    </div>
                    <button type="button" className="ep-social-remove-minimal" onClick={() => handleRemoveWebsite(site.id || site.slug)} title="Remove website">
                      <X size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="cc-empty-websites-box" style={validationErrors.websites ? { border: '1.5px solid #ef4444', boxShadow: '0 0 0 3px rgba(239, 68, 68, 0.15)' } : {}}>
              <Globe size={24} style={{ opacity: 0.4, marginBottom: 6, color: validationErrors.websites ? '#ef4444' : 'inherit' }} />
              <p style={validationErrors.websites ? { color: '#ef4444', fontWeight: 500 } : {}}>
                {validationErrors.websites ? 'At least 1 website is mandatory for a collection. Search above to add websites.' : 'No websites added yet. Use the search bar above to select listed websites.'}
              </p>
            </div>
          )}
        </div>

        {/* Visibility Settings */}
        <div className="ep-group-minimal" style={{ marginTop: '8px' }}>
          <div className="as-card-minimal">
            <div>
              <div className="as-card-title-minimal">Public Collection</div>
              <div className="as-desc-minimal" style={{ margin: 0 }}>
                {isPublic ? 'Anyone can view this collection on Browsey.' : 'Only you can view this collection.'}
              </div>
            </div>
            <input
              type="checkbox"
              checked={isPublic}
              onChange={e => setIsPublic(e.target.checked)}
              style={{ width: 18, height: 18, cursor: 'pointer' }}
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="ep-footer-minimal" style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <div>
            {isEditing && (
              <button type="button" onClick={handleDeleteCollection} className="as-btn-danger-link">
                Delete Collection
              </button>
            )}
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Link to="/collections" className="ep-cancel-minimal">
              Cancel
            </Link>
            <button type="submit" className="ep-save-minimal" disabled={loading}>
              {loading ? 'Saving...' : (isEditing ? 'Save Changes' : 'Publish Collection')}
            </button>
          </div>
        </div>
      </form>

      {/* Cropper Modal for 16:9 Cover */}
      {cropModal.open && (
        <ImageCropModal
          file={cropModal.file}
          type="cover"
          onCropComplete={handleCropComplete}
          onCancel={() => setCropModal({ open: false, file: null })}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div className="modal-backdrop" onClick={() => setDeleteModalOpen(false)}>
          <div
            className="modal-content claim-modal"
            onClick={e => e.stopPropagation()}
            style={{ maxWidth: 400, borderRadius: 20, padding: 24, background: 'var(--card-bg)', border: '1px solid var(--border)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>Delete Collection</h3>
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer' }}
              >
                <X size={16} />
              </button>
            </div>
            <p style={{ fontSize: 13.5, color: 'var(--muted)', margin: '0 0 24px', lineHeight: 1.5 }}>
              Are you sure you want to delete <b>"{title || 'this collection'}"</b>? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="outline-button"
                onClick={() => setDeleteModalOpen(false)}
                style={{ height: 36, padding: '0 18px', borderRadius: 18, fontSize: 12.5 }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteCollection}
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

      {/* Unsaved Changes Modal */}
      <UnsavedChangesModal
        open={showPromptModal}
        onConfirmLeave={handleConfirmLeave}
        onCancelStay={handleCancelStay}
        title="Unsaved Collection Edits"
        message="You have unsaved changes in your collection form. If you leave or close the browser, your edits will not be saved."
      />
    </div>
  );
}
