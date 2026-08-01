'use client';

import React, { useEffect, useState } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import SearchCommand from './SearchCommand';
import AuthModal from './AuthModal';
import VerifyEmailModal from './VerifyEmailModal';
import { useStore } from '../store';
import * as api from '../api';
import GlobalBackground from './GlobalBackground';

export default function ClientProviders({ children }) {
  const [mounted, setMounted] = useState(false);
  const { setUser } = useStore();

  useEffect(() => {
    setMounted(true);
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

  if (!mounted) {
    return (
      <main style={{ minHeight: '80vh' }} suppressHydrationWarning>
        {children}
      </main>
    );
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
