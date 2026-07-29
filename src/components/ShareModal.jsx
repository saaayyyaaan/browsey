import React, { useState } from 'react';
import { X, Copy, Check, SocialIcon } from './Icons';

export default function ShareModal({ isOpen, onClose, title, subtitle, url, text }) {
  const [copied, setCopied] = useState(false);
  if (!isOpen) return null;

  const targetUrl = url || window.location.href;
  const shareTitle = title || 'Share';
  const shareSubtitle = subtitle || 'Spread the word about this on Browsey.';
  const shareText = text || `Check this out on Browsey: ${targetUrl}`;

  function handleCopy() {
    try {
      navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  }

  const socialPlatforms = [
    {
      name: 'X / Twitter',
      platform: 'x',
      url: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(targetUrl)}`
    },
    {
      name: 'LinkedIn',
      platform: 'linkedin',
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(targetUrl)}`
    },
    {
      name: 'WhatsApp',
      platform: 'whatsapp',
      url: `https://api.whatsapp.com/send?text=${encodeURIComponent(`${shareText} ${targetUrl}`)}`
    },
    {
      name: 'Reddit',
      platform: 'reddit',
      url: `https://reddit.com/submit?url=${encodeURIComponent(targetUrl)}&title=${encodeURIComponent(shareTitle)}`
    },
    {
      name: 'Facebook',
      platform: 'facebook',
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(targetUrl)}`
    },
    {
      name: 'Email',
      platform: 'email',
      url: `mailto:?subject=${encodeURIComponent(shareTitle)}&body=${encodeURIComponent(`${shareText}\n\n${targetUrl}`)}`
    }
  ];

  return (
    <div className="modal-backdrop centered-modal-backdrop" onClick={onClose}>
      <div
        className="modal-content share-modal-content"
        onClick={e => e.stopPropagation()}
        style={{ maxWidth: 420, borderRadius: 18, background: 'var(--card-bg)', border: '1px solid var(--border)' }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, fontFamily: 'var(--serif)', color: 'var(--ink)' }}>
            {shareTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', padding: 4 }}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <p style={{ fontSize: 12.5, color: 'var(--muted)', margin: '0 0 14px', lineHeight: 1.4 }}>
          {shareSubtitle}
        </p>

        {/* Direct Social Share Buttons */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 8 }}>
            SHARE ON SOCIAL MEDIA
          </div>
          <div className="wp-share-social-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
            {socialPlatforms.map(s => (
              <a
                key={s.name}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justify: 'center',
                  gap: 5,
                  padding: '7px 6px',
                  borderRadius: 10,
                  background: 'var(--subtle)',
                  border: '1px solid var(--border)',
                  color: 'var(--ink)',
                  fontSize: 11.5,
                  fontWeight: 500,
                  textDecoration: 'none',
                  transition: 'all 0.15s ease',
                  whiteSpace: 'nowrap',
                  minWidth: 0
                }}
                className="share-social-btn"
              >
                <SocialIcon platform={s.platform} size={13} />
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.name}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Copy Link */}
        <div>
          <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 6 }}>
            PAGE LINK
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <input
              type="text"
              readOnly
              value={targetUrl}
              style={{
                flex: 1,
                height: 38,
                padding: '0 12px',
                borderRadius: 10,
                border: '1px solid var(--border)',
                background: 'var(--paper)',
                color: 'var(--ink)',
                fontSize: 12.5,
                outline: 'none',
                minWidth: 0
              }}
            />
            <button
              type="button"
              onClick={handleCopy}
              className="dark-button"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justify: 'center',
                gap: 5,
                height: 38,
                padding: '0 14px',
                borderRadius: 10,
                fontSize: 12.5,
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                flexShrink: 0
              }}
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
