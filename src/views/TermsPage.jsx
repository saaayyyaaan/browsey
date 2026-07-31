'use client';

import React from 'react';
import { Link } from '../compat/router';
import { Mail } from '../components/Icons';


export default function TermsPage() {
  return (
    <div className="page-shell" style={{ maxWidth: 800, margin: '0 auto', padding: '40px 20px 80px' }}>
      <div style={{ marginBottom: 40, borderBottom: '1px solid var(--border)', paddingBottom: 30 }}>
        <span className="section-kicker" style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)', display: 'block', marginBottom: 8 }}>
          02 / DIRECTORY RULES & TERMS
        </span>
        <h1 style={{ fontFamily: 'var(--serif)', fontSize: 42, fontWeight: 400, margin: '0 0 14px', color: 'var(--ink)' }}>
          Terms of <em>Service.</em>
        </h1>
        <p style={{ fontSize: 16, color: 'var(--muted)', lineHeight: 1.6, margin: 0 }}>
          Last updated: July 2026. Terms governing the use, directory submissions, and community interaction on Browsey.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 32, color: 'var(--ink)', lineHeight: 1.7, fontSize: 15 }}>
        <section>
          <h2 style={{ fontFamily: 'var(--serif)', fontSize: 24, margin: '0 0 12px' }}>1. Acceptance of Terms</h2>
          <p>
            By accessing Browsey, submitting website links, writing community reviews, or creating collections, you agree to comply with these Terms of Service. Browsey is owned and operated by Sayan, a 20-year-old solo developer.
          </p>
        </section>

        <section>
          <h2 style={{ fontFamily: 'var(--serif)', fontSize: 24, margin: '0 0 12px' }}>2. Submission Guidelines</h2>
          <p>
            Browsey maintains high editorial standards for indexed websites. Submitted websites must:
          </p>
          <ul style={{ paddingLeft: 20, margin: '10px 0' }}>
            <li>Be functional, original, and offer genuine value to visitors.</li>
            <li>Not contain malicious software, deceptive phishing, or illegal content.</li>
            <li>Include accurate titles, descriptions, and representative visual assets.</li>
          </ul>
        </section>

        <section>
          <h2 style={{ fontFamily: 'var(--serif)', fontSize: 24, margin: '0 0 12px' }}>3. User Reviews & Community Conduct</h2>
          <p>
            Users are encouraged to write authentic, constructive reviews. We do not tolerate spam, abusive language, fake reviews, or vote manipulation. We reserve the right to moderate or remove content violating community trust.
          </p>
        </section>

        <section>
          <h2 style={{ fontFamily: 'var(--serif)', fontSize: 24, margin: '0 0 12px' }}>4. Sponsored Listings</h2>
          <p>
            Promoted listings and sponsored cards are demarcated with a prominent <b>★ SPONSORED</b> badge to maintain transparency. Sponsored placements do not alter organic review ratings.
          </p>
        </section>

        <section style={{ background: 'var(--paper)', border: '1px solid var(--border)', borderRadius: 20, padding: 24 }}>
          <h2 style={{ fontFamily: 'var(--serif)', fontSize: 22, margin: '0 0 8px' }}>Legal & Inquiries</h2>
          <p style={{ margin: '0 0 14px', fontSize: 14, color: 'var(--muted)' }}>
            For inquiries regarding terms, moderation, or copyright, contact support:
          </p>
          <a href="mailto:support@browsey.space" className="dark-button" style={{ display: 'inline-flex', padding: '10px 20px', borderRadius: 20, fontSize: 13, textDecoration: 'none' }}>
            <Mail size={14} /> Contact support@browsey.space
          </a>
        </section>
      </div>
    </div>
  );
}
