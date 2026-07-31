'use client';

import React, { useEffect, useState } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import SearchCommand from './SearchCommand';
import AuthModal from './AuthModal';
import VerifyEmailModal from './VerifyEmailModal';
import { useStore } from '../store';
import * as api from '../api';
import WaitlistPage from '../views/WaitlistPage';

import GlobalBackground from './GlobalBackground';

export default function ClientProviders({ children }) {
  const [mounted, setMounted] = useState(false);
  const { setUser, user } = useStore();
  const [waitlistActive, setWaitlistActive] = useState(true);
  const [bypassed, setBypassed] = useState(true);

  useEffect(() => {
    setMounted(true);
    const isBypassed = typeof window !== 'undefined' && (
      localStorage.getItem('browsey_bypass_waitlist') === 'true' || 
      window.location.search.includes('bypass=true')
    );
    if (typeof window !== 'undefined' && window.location.search.includes('bypass=true')) {
      localStorage.setItem('browsey_bypass_waitlist', 'true');
    }
    setBypassed(isBypassed);
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  }, []);

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('browsey_auth_token') : null;
    if (token) {
      api.getMe().then(res => {
        if (res.user) setUser(res.user);
      }).catch(() => {});
    }
  }, []);

  // 1. Initial hydration pass: Match server HTML 100% until hydration completes
  if (!mounted) {
    return (
      <main style={{ minHeight: '80vh' }} suppressHydrationWarning>
        {children}
      </main>
    );
  }

  // 2. Post-hydration pass: Render full interactive UI and check waitlist
  const showWaitlist = waitlistActive && !bypassed && !user;

  if (showWaitlist) {
    return <WaitlistPage onBypass={() => { localStorage.setItem('browsey_bypass_waitlist', 'true'); setBypassed(true); }} />;
  }

  return (
    <>
      <GlobalBackground />
      <Navbar />
      <SearchCommand />
      <AuthModal />
      <VerifyEmailModal />
      <main style={{ minHeight: '80vh' }} suppressHydrationWarning>
        {children}
      </main>
      <Footer />
    </>
  );
}
