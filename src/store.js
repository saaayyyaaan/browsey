import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import * as api from './api';

// Cross-Tab Broadcast Channel Helper for zero-delay synchronization across open tabs
let crossTabChannel = null;
if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
  try {
    crossTabChannel = new BroadcastChannel('browsey_cross_tab_channel');
  } catch (e) {}
}

function notifyCrossTab(actionType = 'SYNC_STATE') {
  if (crossTabChannel) {
    try {
      crossTabChannel.postMessage({ type: actionType, time: Date.now() });
    } catch (e) {}
  }
}

export const useStore = create(
  persist(
    (set, get) => ({
      // Theme
      theme: 'dark',
      toggleTheme() {
        set(s => ({ theme: s.theme === 'light' ? 'dark' : 'light' }));
        notifyCrossTab('THEME_CHANGE');
      },

      // Bookmarks
      bookmarks: [],
      async toggleBookmark(slugOrId) {
        if (!get().requireVerification('save bookmarks', () => get().toggleBookmark(slugOrId))) return;
        const isBookmarked = get().bookmarks.includes(slugOrId);
        set(s => ({
          bookmarks: isBookmarked
            ? s.bookmarks.filter(b => b !== slugOrId)
            : [...s.bookmarks, slugOrId],
        }));
        notifyCrossTab('BOOKMARK_CHANGE');

        const currentUser = get().user;
        if (currentUser) {
          try {
            await api.toggleBookmark(currentUser.id, slugOrId);
          } catch (err) {
            console.error('Failed to sync bookmark with backend:', err);
          }
        }
      },
      isBookmarked(slugOrId) { return get().bookmarks.includes(slugOrId); },

      // Likes
      likedWebsites: [],
      isLiked(slugOrId) { return get().likedWebsites.includes(slugOrId); },
      async toggleWebsiteLike(siteIdOrSlug) {
        if (!get().requireVerification('like this website', () => get().toggleWebsiteLike(siteIdOrSlug))) return null;
        const isCurrentlyLiked = get().likedWebsites.includes(siteIdOrSlug);
        set(s => ({
          likedWebsites: isCurrentlyLiked
            ? s.likedWebsites.filter(id => id !== siteIdOrSlug)
            : [...s.likedWebsites, siteIdOrSlug],
        }));
        notifyCrossTab('LIKE_CHANGE');

        try {
          const res = await api.toggleWebsiteLike(siteIdOrSlug);
          return res;
        } catch (err) {
          console.error('Failed to sync like with backend:', err);
          // Rollback on failure
          set(s => ({
            likedWebsites: isCurrentlyLiked
              ? [...s.likedWebsites, siteIdOrSlug]
              : s.likedWebsites.filter(id => id !== siteIdOrSlug),
          }));
          notifyCrossTab('LIKE_CHANGE');
          return null;
        }
      },

      // Search
      searchOpen: false,
      setSearchOpen(open) { set({ searchOpen: open }); },

      // Mobile menu
      menuOpen: false,
      setMenuOpen(open) { set({ menuOpen: open }); },

      // Toast (Disabled)
      toast: '',
      notify(msg) {},

      // Auth State
      user: null,
      setUser(user) {
        set({ user });
        if (user) {
          api.getUserBookmarks(user.id).then(userBookmarks => {
            if (Array.isArray(userBookmarks)) {
              const keys = [];
              userBookmarks.forEach(b => {
                if (b.slug) keys.push(b.slug);
                if (b.id) keys.push(b.id);
                if (b.websiteSlug) keys.push(b.websiteSlug);
                if (b.websiteId) keys.push(b.websiteId);
              });
              set(s => ({
                bookmarks: Array.from(new Set([...s.bookmarks, ...keys]))
              }));
            }
          }).catch(() => {});

          api.getUserLikedWebsiteIds().then(likedIds => {
            if (Array.isArray(likedIds)) {
              set({ likedWebsites: likedIds });
            }
          }).catch(() => {});
        } else {
          set({ likedWebsites: [] });
        }
        notifyCrossTab('AUTH_CHANGE');
      },
      
      authModalOpen: false,
      authModalTab: 'login', // 'login' | 'signup'
      openAuthModal(tab = 'login') { set({ authModalOpen: true, authModalTab: tab }); },
      closeAuthModal() { set({ authModalOpen: false }); },

      // Lazy Email Verification Modal State
      verifyModalOpen: false,
      verifyReason: '', // e.g. "publish a website" or "leave a review"
      pendingAction: null, // callback to run after verification
      openVerifyModal(reason, onVerified = null) {
        set({ verifyModalOpen: true, verifyReason: reason, pendingAction: () => onVerified });
      },
      closeVerifyModal() { set({ verifyModalOpen: false, verifyReason: '', pendingAction: null }); },

      /**
       * Check if user is verified before executing an important action.
       * If unverified, opens the Lazy Verification Modal.
       * Returns true if user is already verified and allowed to proceed.
       */
      requireVerification(actionName, onVerified) {
        const currentUser = get().user;
        if (!currentUser) {
          get().openAuthModal('login');
          get().notify('Please sign in to proceed');
          return false;
        }

        if (!currentUser.isVerified) {
          get().openVerifyModal(actionName, onVerified);
          return false;
        }

        return true;
      },

      // Newsletter Subscriptions
      subscribedEmails: [],
      addSubscribedEmail(email) {
        if (!email) return;
        const clean = email.trim().toLowerCase();
        set(s => ({
          subscribedEmails: Array.from(new Set([...(s.subscribedEmails || []), clean]))
        }));
        notifyCrossTab('NEWSLETTER_CHANGE');
      },
      isSubscribedEmail(email) {
        if (!email) return false;
        const clean = email.trim().toLowerCase();
        return (get().subscribedEmails || []).includes(clean);
      },

      logout() {
        api.logout();
        set({ user: null });
        notifyCrossTab('AUTH_CHANGE');
      },
    }),
    {
      name: 'browsey-store',
      partialize: s => ({ theme: s.theme, bookmarks: s.bookmarks, user: s.user, subscribedEmails: s.subscribedEmails }),
    }
  )
);
