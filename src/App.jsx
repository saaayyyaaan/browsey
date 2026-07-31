import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import SearchCommand from './components/SearchCommand';
import { useStore } from './store';
import * as api from './api';

import HomePage from './pages/HomePage';
import ExplorePage from './pages/ExplorePage';
import CategoriesPage from './pages/CategoriesPage';
import CategoryDetailPage from './pages/CategoryDetailPage';
import CollectionsPage from './pages/CollectionsPage';
import CollectionDetailPage from './pages/CollectionDetailPage';
import CreateCollectionPage from './pages/CreateCollectionPage';
import TrendingPage from './pages/TrendingPage';
import WebsiteProfilePage from './pages/WebsiteProfilePage';
import EditWebsitePage from './pages/EditWebsitePage';
import SubmitPage from './pages/SubmitPage';
import AdvertisePage from './pages/AdvertisePage';
import ProfilePage from './pages/ProfilePage';
import EditProfilePage from './pages/EditProfilePage';
import AccountSettingsPage from './pages/AccountSettingsPage';
import NotFoundPage from './pages/NotFoundPage';
import WaitlistPage from './pages/WaitlistPage';
import PrivacyPage from './pages/PrivacyPage';
import TermsPage from './pages/TermsPage';
import SupportPage from './pages/SupportPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import BlogsPage from './pages/BlogsPage';

import AuthModal from './components/AuthModal';
import VerifyEmailModal from './components/VerifyEmailModal';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  const { theme, setUser, user } = useStore();
  const [waitlistActive, setWaitlistActive] = useState(true);
  const [bypassed, setBypassed] = useState(() => {
    return localStorage.getItem('browsey_bypass_waitlist') === 'true' || window.location.search.includes('bypass=true');
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
  }, []);

  useEffect(() => {
    if (window.location.search.includes('bypass=true')) {
      localStorage.setItem('browsey_bypass_waitlist', 'true');
      setBypassed(true);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('browsey_auth_token');
    if (token) {
      api.getMe().then(res => {
        if (res.user) setUser(res.user);
      }).catch(() => { /* token expired or stale */ });
    }
  }, []);

  // ── REAL-TIME CROSS-TAB SYNCHRONIZATION ─────────────────────────────────────
  useEffect(() => {
    const syncFromStorage = () => {
      useStore.persist.rehydrate();
      const token = localStorage.getItem('browsey_auth_token');
      if (!token) {
        useStore.setState({ user: null, likedWebsites: [] });
      } else {
        api.getMe().then(res => {
          if (res.user) useStore.setState({ user: res.user });
        }).catch(() => {});
      }
    };

    // 1. Storage Event Listener (fires on other tabs when localStorage mutates)
    const handleStorage = (e) => {
      if (!e.key || e.key === 'browsey-store' || e.key === 'browsey_auth_token') {
        syncFromStorage();
      }
    };
    window.addEventListener('storage', handleStorage);

    // 2. BroadcastChannel Listener (instant zero-delay sync across tabs)
    let channel;
    if ('BroadcastChannel' in window) {
      try {
        channel = new BroadcastChannel('browsey_cross_tab_channel');
        channel.onmessage = (evt) => {
          if (evt.data?.type === 'THEME_CHANGE') return;
          syncFromStorage();
        };
      } catch (e) {}
    }

    return () => {
      window.removeEventListener('storage', handleStorage);
      if (channel) channel.close();
    };
  }, []);

  const handleBypass = () => {
    localStorage.setItem('browsey_bypass_waitlist', 'true');
    setBypassed(true);
  };

  const isWaitlistGated = waitlistActive && !bypassed && !user;

  if (isWaitlistGated) {
    return (
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/privacy" element={<><Navbar hideAuth={true} /><main><PrivacyPage /></main><Footer /></>} />
          <Route path="/terms" element={<><Navbar hideAuth={true} /><main><TermsPage /></main><Footer /></>} />
          <Route path="/support" element={<><Navbar hideAuth={true} /><main><SupportPage /></main><Footer /></>} />
          <Route path="*" element={<WaitlistPage onBypass={handleBypass} />} />
        </Routes>
      </BrowserRouter>
    );
  }

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Navbar />
      <SearchCommand />
      <AuthModal />
      <VerifyEmailModal />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/categories/:slug" element={<CategoryDetailPage />} />
          <Route path="/collections" element={<CollectionsPage />} />
          <Route path="/collections/new" element={<CreateCollectionPage />} />
          <Route path="/collections/:id" element={<CollectionDetailPage />} />
          <Route path="/collections/:id/edit" element={<CreateCollectionPage />} />
          <Route path="/trending" element={<TrendingPage />} />
          <Route path="/website/:slug" element={<WebsiteProfilePage />} />
          <Route path="/website/:slug/edit" element={<EditWebsitePage />} />
          <Route path="/edit-website/:id" element={<EditWebsitePage />} />
          <Route path="/submit" element={<SubmitPage />} />
          <Route path="/advertise" element={<AdvertisePage />} />
          <Route path="/profile/:username" element={<ProfilePage />} />
          <Route path="/settings/profile" element={<EditProfilePage />} />
          <Route path="/settings/account" element={<AccountSettingsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/support" element={<SupportPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/blog" element={<BlogsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </BrowserRouter>
  );
}
