import React from 'react';
import { X } from './Icons';

export default function UnsavedChangesModal({ open, onConfirmLeave, onCancelStay, title, message }) {
  if (!open) return null;

  return (
    <div
      className="modal-backdrop unsaved-modal-backdrop"
      onClick={onCancelStay}
    >
      <div
        className="modal-content unsaved-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close"
          onClick={onCancelStay}
          aria-label="Close"
        >
          <X size={16} />
        </button>

        <div className="unsaved-modal-header">
          <span className="unsaved-modal-kicker">UNSAVED EDITS</span>
          <h2 className="unsaved-modal-title">
            {title ? (
              title
            ) : (
              <>Unsaved <em>changes.</em></>
            )}
          </h2>
          <p className="unsaved-modal-desc">
            {message || 'You have unsaved changes in your form. If you leave or close the browser now, your edits will not be saved.'}
          </p>
        </div>

        <div className="unsaved-modal-actions">
          <button
            type="button"
            className="unsaved-discard-btn"
            onClick={onConfirmLeave}
          >
            Discard Changes & Leave
          </button>
          <button
            type="button"
            className="unsaved-stay-btn"
            onClick={onCancelStay}
          >
            Stay & Keep Editing
          </button>
        </div>
      </div>
    </div>
  );
}
