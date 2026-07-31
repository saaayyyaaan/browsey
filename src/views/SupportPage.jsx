'use client';

import React from 'react';
import { Mail, Globe, Spark, Shield, Heart } from '../components/Icons';


export default function SupportPage() {
  return (
    <div className="page-shell" style={{ maxWidth: 840, margin: '0 auto', padding: '40px 20px 80px' }}>
      <div style={{ marginBottom: 40, borderBottom: '1px solid var(--border)', paddingBottom: 30 }}>
        <span className="section-kicker" style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)', display: 'block', marginBottom: 8 }}>
          03 / HELP & SOLO DEVELOPER STORY
        </span>
        <h1 style={{ fontFamily: 'var(--serif)', fontSize: 42, fontWeight: 400, margin: '0 0 14px', color: 'var(--ink)' }}>
          Support & <em>Contact.</em>
        </h1>
        <p style={{ fontSize: 16, color: 'var(--muted)', lineHeight: 1.6, margin: 0 }}>
          Got questions, feature requests, or need help with a website listing? We're here to help.
        </p>
      </div>

      {/* SOLO DEVELOPER STORY CARD */}
      <div
        style={{
          background: 'var(--paper)',
          border: '1px solid var(--border)',
          borderRadius: 24,
          padding: 32,
          marginBottom: 44,
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
          <img
            src="/sayan.png"
            alt="Sayan"
            style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', border: '1.5px solid var(--border)' }}
          />
          <div>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>Meet the Creator</h3>
            <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 500 }}>Sayan</span>
          </div>
        </div>

        <p style={{ fontSize: 14.5, color: 'var(--ink)', lineHeight: 1.6, margin: '0 0 16px' }}>
          Hi! I'm Sayan, building Browsey out of a passion for great web design, independence, and serendipitous discovery. Browsey was created because the web deserved a warm, editorial space dedicated to showcasing remarkable tools without algorithmic bias.
        </p>
        
        <p style={{ fontSize: 13.5, color: 'var(--muted)', margin: 0, fontStyle: 'italic' }}>
          "Made for the curious."
        </p>
      </div>

      {/* FREQUENTLY ASKED QUESTIONS */}
      <h2 style={{ fontFamily: 'var(--serif)', fontSize: 28, margin: '0 0 20px', color: 'var(--ink)' }}>
        Frequently Asked Questions
      </h2>

      <div className="support-faq-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 20, marginBottom: 48 }}>
        <div style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: 18, padding: 22 }}>
          <h4 style={{ margin: '0 0 8px', fontSize: 15, fontWeight: 700, color: 'var(--ink)' }}>How do I list my website on Browsey?</h4>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)', lineHeight: 1.5 }}>
            Click "Submit a site" in the header to submit your website URL, name, tagline, screenshots, and category. Once submitted, our editorial queue indexes your listing.
          </p>
        </div>

        <div style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: 18, padding: 22 }}>
          <h4 style={{ margin: '0 0 8px', fontSize: 15, fontWeight: 700, color: 'var(--ink)' }}>How do advertising & sponsored cards work?</h4>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)', lineHeight: 1.5 }}>
            Visit our <a href="/advertise" style={{ color: 'var(--ink)', fontWeight: 600 }}>Advertise page</a> or contact Sayan directly at <b>sayan@browsey.space</b> or via Twitter/X (<a href="https://x.com/saaayyyaaan" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--ink)', fontWeight: 600 }}>@saaayyyaaan</a>).
          </p>
        </div>

        <div style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: 18, padding: 22 }}>
          <h4 style={{ margin: '0 0 8px', fontSize: 15, fontWeight: 700, color: 'var(--ink)' }}>How do I update or remove my listing?</h4>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)', lineHeight: 1.5 }}>
            If you own a listed website, click "Edit Website" on your website's profile page, or email us directly at support@browsey.space.
          </p>
        </div>

        <div style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', borderRadius: 18, padding: 22 }}>
          <h4 style={{ margin: '0 0 8px', fontSize: 15, fontWeight: 700, color: 'var(--ink)' }}>How can I contact support?</h4>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)', lineHeight: 1.5 }}>
            Email Sayan directly at <b>support@browsey.space</b>. All emails are typically answered within 24 hours.
          </p>
        </div>
      </div>

      {/* DIRECT CONTACT BANNER */}
      <div style={{ background: 'var(--ink)', color: 'var(--paper)', borderRadius: 20, padding: 32, textAlign: 'center' }}>
        <h3 style={{ fontFamily: 'var(--serif)', fontSize: 26, margin: '0 0 10px', color: 'var(--paper)' }}>
          Direct Support Email
        </h3>
        <p style={{ margin: '0 0 20px', fontSize: 14, color: 'var(--muted)' }}>
          Have a question or feedback? Drop an email anytime:
        </p>
        <a href="mailto:support@browsey.space" className="outline-button" style={{ display: 'inline-flex', padding: '10px 24px', borderRadius: 24, fontSize: 14, textDecoration: 'none', background: 'var(--paper)', color: 'var(--ink)' }}>
          <Mail size={15} /> support@browsey.space
        </a>
      </div>
    </div>
  );
}
