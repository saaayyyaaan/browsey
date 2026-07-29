import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Mail, Arrow } from '../components/Icons';

export default function PrivacyPage() {
  return (
    <div className="page-shell" style={{ maxWidth: 800, margin: '0 auto', padding: '40px 20px 80px' }}>
      <div style={{ marginBottom: 40, borderBottom: '1px solid var(--border)', paddingBottom: 30 }}>
        <span className="section-kicker" style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)', display: 'block', marginBottom: 8 }}>
          01 / LEGAL & DATA TRANSPARENCY
        </span>
        <h1 style={{ fontFamily: 'var(--serif)', fontSize: 42, fontWeight: 400, margin: '0 0 14px', color: 'var(--ink)' }}>
          Privacy <em>Policy.</em>
        </h1>
        <p style={{ fontSize: 16, color: 'var(--muted)', lineHeight: 1.6, margin: 0 }}>
          Last updated: July 2026. Browsey is built on a foundation of trust, minimalism, and absolute data privacy.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 32, color: 'var(--ink)', lineHeight: 1.7, fontSize: 15 }}>
        <section>
          <h2 style={{ fontFamily: 'var(--serif)', fontSize: 24, margin: '0 0 12px' }}>1. Our Privacy Ethos</h2>
          <p>
            Browsey ("we", "our", "us") is an independent web directory built by Sayan, a 20-year-old solo developer. We believe in high-craft web experiences that respect user autonomy. We do not sell user data, run invasive tracking scripts, or build behavioral ad profiles.
          </p>
        </section>

        <section>
          <h2 style={{ fontFamily: 'var(--serif)', fontSize: 24, margin: '0 0 12px' }}>2. Information We Collect</h2>
          <p>We collect minimal information necessary to deliver our services:</p>
          <ul style={{ paddingLeft: 20, margin: '10px 0' }}>
            <li><b>Account Data:</b> When you register, we store your username, email address, password hash, and optional profile details.</li>
            <li><b>Waitlist Email:</b> When you subscribe to our launch waitlist, we store your email address purely for launch notifications and zero spam.</li>
            <li><b>User Contributions:</b> Publicly submitted websites, reviews, ratings, and curated collections.</li>
          </ul>
        </section>

        <section>
          <h2 style={{ fontFamily: 'var(--serif)', fontSize: 24, margin: '0 0 12px' }}>3. How Data Is Used</h2>
          <p>
            Your information is strictly used to operate the Browsey directory, manage user authentication, verify email ownership, and send requested notifications.
          </p>
        </section>

        <section>
          <h2 style={{ fontFamily: 'var(--serif)', fontSize: 24, margin: '0 0 12px' }}>4. Data Protection & Security</h2>
          <p>
            All user credentials are stored using industry-standard salted hashing and encrypted database connections powered by Turso. You can delete your account and all associated data at any time from your account settings.
          </p>
        </section>

        <section style={{ background: 'var(--paper)', border: '1px solid var(--border)', borderRadius: 20, padding: 24 }}>
          <h2 style={{ fontFamily: 'var(--serif)', fontSize: 22, margin: '0 0 8px' }}>Have Questions?</h2>
          <p style={{ margin: '0 0 14px', fontSize: 14, color: 'var(--muted)' }}>
            If you have questions regarding data privacy or account deletion requests, reach out directly to Sayan:
          </p>
          <a href="mailto:support@browsey.space" className="dark-button" style={{ display: 'inline-flex', padding: '10px 20px', borderRadius: 20, fontSize: 13, textDecoration: 'none' }}>
            <Mail size={14} /> Contact support@browsey.space
          </a>
        </section>
      </div>
    </div>
  );
}
