// API Client for Turso Database Backend

const API_BASE = '/api';

// In-memory API Cache for instant page loads & zero UI delay
const apiCache = new Map();
const CACHE_TTL_MS = 60 * 1000; // 60s cache TTL

export function clearApiCache() {
  apiCache.clear();
}

// User-specific / interaction endpoints must never be cached — likes and
// saves have to be accurate and instant, and cached responses could leak
// across login sessions.
const NO_CACHE_RE = /(\/likes|\/bookmarks|\/bookmark\b|\/auth\/|\/collections\?|\/collections\/)/;

/** Helper for fetch requests with optional Auth token & GET caching */
async function fetchApi(endpoint, options = {}) {
  const isGet = !options.method || options.method.toUpperCase() === 'GET';
  const cacheKey = endpoint;
  const cacheable = isGet && !options.noCache && !NO_CACHE_RE.test(endpoint);

  // 1. Serve from cache only while fresh (no stale-while-revalidate:
  //    stale like/save counts must never be shown)
  if (cacheable) {
    const cached = apiCache.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp) < CACHE_TTL_MS) {
      return cached.data;
    }
  }

  // 2. Invalidate cache on mutations (POST, PUT, PATCH, DELETE)
  if (!isGet) {
    clearApiCache();
  }

  const data = await fetchApiRaw(endpoint, options);
  if (cacheable) {
    apiCache.set(cacheKey, { data, timestamp: Date.now() });
  }
  return data;
}

async function fetchApiRaw(endpoint, options = {}, retried = false) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('browsey_auth_token') : null;
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  let response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
      cache: 'no-store',
    });
  } catch (netErr) {
    if (!retried) {
      await new Promise(r => setTimeout(r, 250));
      return fetchApiRaw(endpoint, options, true);
    }
    throw new Error('Unable to connect to server. Please check your connection or restart the API server.');
  }

  let data;
  const text = await response.text();
  try {
    data = text ? JSON.parse(text) : {};
  } catch (jsonErr) {
    if (!retried && response.status !== 404) {
      await new Promise(r => setTimeout(r, 250));
      return fetchApiRaw(endpoint, options, true);
    }
    throw new Error(`Server returned non-JSON response (${response.status})`);
  }

  if (!response.ok) {
    if (!retried && (response.status >= 500 || response.status === 301 || response.status === 302 || response.status === 307)) {
      await new Promise(r => setTimeout(r, 250));
      return fetchApiRaw(endpoint, options, true);
    }
    const error = new Error(data.error || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

// ── Auth APIs ────────────────────────────────────────────────────────────────
export async function signup(userData) {
  const res = await fetchApi('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(userData),
  });
  if (res.token) localStorage.setItem('browsey_auth_token', res.token);
  return res;
}

export async function login(credentials) {
  const res = await fetchApi('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
  if (res.token) localStorage.setItem('browsey_auth_token', res.token);
  return res;
}

export async function getMe() {
  return fetchApi('/auth/me');
}

export async function sendVerificationCode() {
  return fetchApi('/auth/send-verification', { method: 'POST' });
}

export async function verifyCode(code) {
  const res = await fetchApi('/auth/verify-code', {
    method: 'POST',
    body: JSON.stringify({ code }),
  });
  if (res.token) localStorage.setItem('browsey_auth_token', res.token);
  return res;
}

export async function updateProfile(data) {
  const res = await fetchApi('/auth/profile', {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
  if (res.token) localStorage.setItem('browsey_auth_token', res.token);
  return res;
}

export async function checkUsernameAvailability(username) {
  return fetchApi(`/auth/check-username?username=${encodeURIComponent(username)}`);
}

export async function deleteAccount(password) {
  return fetchApi('/auth/account', {
    method: 'DELETE',
    body: JSON.stringify({ password }),
  });
}

// ── TOTP Authenticator App APIs ─────────────────────────────────────────────
export async function setupTOTP() {
  return fetchApi('/auth/totp/setup', { method: 'POST' });
}

export async function verifyTOTP(code) {
  const res = await fetchApi('/auth/totp/verify', {
    method: 'POST',
    body: JSON.stringify({ code }),
  });
  if (res.token) localStorage.setItem('browsey_auth_token', res.token);
  return res;
}

export async function disableTOTP(password) {
  const res = await fetchApi('/auth/totp/disable', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
  if (res.token) localStorage.setItem('browsey_auth_token', res.token);
  return res;
}

export async function verifyTOTPLogin({ tempToken, code }) {
  const res = await fetchApi('/auth/login/verify-totp', {
    method: 'POST',
    body: JSON.stringify({ tempToken, code }),
  });
  if (res.token) localStorage.setItem('browsey_auth_token', res.token);
  return res;
}

// ── Passkeys (WebAuthn) APIs ────────────────────────────────────────────────
export async function getPasskeys() {
  const res = await fetchApi('/auth/passkeys');
  return res.passkeys || [];
}

export async function registerPasskeyOptions() {
  return fetchApi('/auth/passkeys/register/options', { method: 'POST' });
}

export async function registerPasskeyVerify(response, deviceName) {
  return fetchApi('/auth/passkeys/register/verify', {
    method: 'POST',
    body: JSON.stringify({ response, deviceName }),
  });
}

export async function deletePasskey(id) {
  return fetchApi(`/auth/passkeys/${id}`, { method: 'DELETE' });
}

export async function loginPasskeyOptions(emailOrUsername) {
  return fetchApi('/auth/passkeys/login/options', {
    method: 'POST',
    body: JSON.stringify({ emailOrUsername }),
  });
}

export async function loginPasskeyVerify(response, challengeId) {
  const res = await fetchApi('/auth/passkeys/login/verify', {
    method: 'POST',
    body: JSON.stringify({ response, challengeId }),
  });
  if (res.token) localStorage.setItem('browsey_auth_token', res.token);
  return res;
}

export async function uploadImage(file, folder = 'uploads') {
  const token = localStorage.getItem('browsey_auth_token');
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', folder);

  const response = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    headers: {
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    },
    body: formData,
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : {};

  if (!response.ok) {
    throw new Error(data.error || 'Failed to upload image');
  }

  return data.url;
}

export function logout() {
  localStorage.removeItem('browsey_auth_token');
  clearApiCache();
}

// ── Password Management APIs ─────────────────────────────────────────────────
export async function changePassword({ currentPassword, newPassword }) {
  return fetchApi('/auth/change-password', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

export async function forgotPassword(email) {
  return fetchApi('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function verifyResetToken(token) {
  return fetchApi(`/auth/verify-reset-token?token=${encodeURIComponent(token)}`);
}

export async function resetPassword({ token, newPassword }) {
  const res = await fetchApi('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, newPassword }),
  });
  if (res.token) localStorage.setItem('browsey_auth_token', res.token);
  return res;
}

// ── Websites APIs ────────────────────────────────────────────────────────────
export async function getWebsites(params = {}) {
  const query = new URLSearchParams();
  if (params.categories?.length) query.set('categories', params.categories.join(','));
  if (params.pricing?.length) query.set('pricing', params.pricing.join(','));
  if (params.minRating > 0) query.set('minRating', params.minRating);
  if (params.sort) query.set('sort', params.sort);
  if (params.query) query.set('query', params.query);
  if (params.limit) query.set('limit', params.limit);
  if (params.offset) query.set('offset', params.offset);

  const res = await fetchApi(`/websites?${query.toString()}`);
  return res.data;
}

export async function getWebsiteBySlug(slug) {
  try {
    const res = await fetchApi(`/websites/${slug}`);
    return res.data;
  } catch (err) {
    return null;
  }
}

export async function checkWebsiteSlug(slug, currentId = '') {
  try {
    const res = await fetchApi(`/websites/check-slug?slug=${encodeURIComponent(slug)}&currentId=${encodeURIComponent(currentId)}`);
    return res;
  } catch (err) {
    return { available: false, message: err.message };
  }
}

export async function getWebsiteStats() {
  const res = await fetchApi('/websites/stats');
  return res.data;
}

export async function getFeaturedWebsites(limit = 8) {
  const res = await fetchApi(`/websites/featured?limit=${limit}`);
  return res.data;
}

export async function getTrendingWebsites(limit = 8) {
  const res = await fetchApi(`/websites/trending?limit=${limit}`);
  return res.data;
}

export async function getSponsoredWebsites(limit = 4) {
  const res = await fetchApi(`/websites/sponsored?limit=${limit}`);
  return res.data;
}

export async function activateSponsorship(websiteId, packageData = {}) {
  const res = await fetchApi(`/websites/${websiteId}/sponsor`, {
    method: 'POST',
    body: JSON.stringify(packageData),
  });
  return res.data;
}

export async function getTopRatedWebsites(limit = 6) {
  const res = await fetchApi(`/websites/top-rated?limit=${limit}`);
  return res.data;
}

export async function getNewestWebsites(limit = 12) {
  const res = await fetchApi(`/websites/newest?limit=${limit}`);
  return res.data;
}

export async function searchWebsites(q, limit = 20) {
  const res = await fetchApi(`/websites/search?q=${encodeURIComponent(q)}&limit=${limit}`);
  return res.data;
}

export async function getRelatedWebsites(slug, limit = 4) {
  const site = await getWebsiteBySlug(slug);
  if (!site || !site.alternatives?.length) return [];
  const related = await Promise.all(
    site.alternatives.slice(0, limit).map(s => getWebsiteBySlug(s))
  );
  return related.filter(Boolean);
}

export async function getWebsitesByCategory(catSlug, limit = 20) {
  const res = await fetchApi(`/websites?categories=${catSlug}&limit=${limit}`);
  return res.data;
}

export async function createWebsite(websiteData) {
  const res = await fetchApi('/websites', {
    method: 'POST',
    body: JSON.stringify(websiteData),
  });
  return res.data;
}

export const submitWebsite = createWebsite;

// ── Waitlist APIs ────────────────────────────────────────────────────────────
export async function joinWaitlist(email) {
  return fetchApi('/waitlist', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function getWaitlistCount() {
  const res = await fetchApi('/waitlist/count');
  return res.count || 0;
}

export async function updateWebsite(id, websiteData) {
  const res = await fetchApi(`/websites/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(websiteData),
  });
  return res.data;
}

export async function incrementViewCount(id) {
  return fetchApi(`/websites/${id}/view`, { method: 'POST' });
}

// ── Categories APIs ──────────────────────────────────────────────────────────
export async function getAllCategories() {
  const res = await fetchApi('/categories');
  return res.data;
}

export async function getCategoryBySlug(slug) {
  try {
    const res = await fetchApi(`/categories/${slug}`);
    return res.data;
  } catch (err) {
    return null;
  }
}

export async function fetchSiteMetadata(url) {
  const res = await fetchApi(`/websites/fetch-meta?url=${encodeURIComponent(url)}`);
  return res.data;
}

export async function getCategories() {
  const res = await fetchApi('/categories');
  return res.data;
}

export async function claimWebsite(websiteId) {
  const res = await fetchApi(`/websites/${websiteId}/claim`, {
    method: 'POST',
  });
  return res.data;
}

export async function trackWebsiteView(idOrSlug) {
  const res = await fetchApi(`/websites/${idOrSlug}/view`, {
    method: 'POST',
  });
  return res;
}

export async function verifyWebsiteOwnership(websiteId, method) {
  if (!method) throw new Error('Verification method is required');
  return fetchApi(`/websites/${websiteId}/verify-ownership`, {
    method: 'POST',
    body: JSON.stringify({ method }),
  });
}

export async function getPublicCollections(params = {}) {
  let query = '';
  if (typeof params === 'number') {
    query = `limit=${params}`;
  } else if (typeof params === 'object' && params !== null) {
    const searchParams = new URLSearchParams();
    if (params.limit) searchParams.set('limit', params.limit);
    if (params.search || params.q) searchParams.set('search', params.search || params.q);
    if (params.tag) searchParams.set('tag', params.tag);
    if (params.sort) searchParams.set('sort', params.sort);
    query = searchParams.toString();
  }
  const res = await fetchApi(`/collections${query ? '?' + query : ''}`);
  return res.data;
}

export async function getCollectionById(id) {
  try {
    const res = await fetchApi(`/collections/${id}`);
    return res.data;
  } catch (err) {
    return null;
  }
}

export async function getFeaturedCollections(limit = 4) {
  const res = await fetchApi(`/collections?limit=${limit}`);
  return res.data;
}

export async function createCollection(collectionData) {
  const res = await fetchApi('/collections', {
    method: 'POST',
    body: JSON.stringify(collectionData),
  });
  return res.data;
}

export async function updateCollection(id, collectionData) {
  const res = await fetchApi(`/collections/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(collectionData),
  });
  return res.data;
}

export async function deleteCollection(id) {
  return fetchApi(`/collections/${id}`, {
    method: 'DELETE',
  });
}

export async function addToCollection(collectionId, websiteId) {
  return fetchApi(`/collections/${collectionId}/websites`, {
    method: 'POST',
    body: JSON.stringify({ websiteId }),
  });
}

export async function removeFromCollection(collectionId, websiteId) {
  return fetchApi(`/collections/${collectionId}/websites`, {
    method: 'DELETE',
    body: JSON.stringify({ websiteId }),
  });
}

export async function trackCollectionView(collectionId) {
  let visitorId = localStorage.getItem('browsey_visitor_id');
  if (!visitorId) {
    visitorId = crypto.randomUUID();
    localStorage.setItem('browsey_visitor_id', visitorId);
  }
  const res = await fetchApi(`/collections/${collectionId}/view`, {
    method: 'POST',
    body: JSON.stringify({ visitorId }),
  });
  return res.data;
}

export async function getCollectionBookmarkStatus(collectionId) {
  const res = await fetchApi(`/collections/${collectionId}/bookmark`);
  return res.data;
}

export async function toggleCollectionBookmark(collectionId) {
  const res = await fetchApi(`/collections/${collectionId}/bookmark`, {
    method: 'POST',
  });
  return res.data;
}

export async function getBookmarkedCollectionsByUser(userId) {
  const query = userId ? `?userId=${userId}` : '';
  const res = await fetchApi(`/collections/user/bookmarks${query}`);
  return res.data;
}

// ── Reviews APIs ─────────────────────────────────────────────────────────────
export async function getReviewsByWebsite(slug) {
  const res = await fetchApi(`/reviews?website=${slug}`);
  return res.data;
}

export async function getRecentReviews(limit = 5) {
  const res = await fetchApi(`/reviews?limit=${limit}`);
  return res.data;
}

export async function createReview(reviewData) {
  const res = await fetchApi('/reviews', {
    method: 'POST',
    body: JSON.stringify(reviewData),
  });
  return res.data;
}

export async function getReviewsByUser(userId) {
  try {
    const res = await fetchApi(`/users/${userId}/reviews`);
    return res.data || [];
  } catch (err) {
    return [];
  }
}

export async function voteHelpful(reviewId, userId) {
  return fetchApi(`/reviews/${reviewId}/vote`, {
    method: 'POST',
    body: JSON.stringify({ userId }),
  });
}

export async function removeHelpfulVote(reviewId, userId) {
  return fetchApi(`/reviews/${reviewId}/vote`, {
    method: 'DELETE',
    body: JSON.stringify({ userId }),
  });
}

export async function deleteReview(id) {
  return fetchApi(`/reviews/${id}`, {
    method: 'DELETE',
  });
}

// ── Users APIs ───────────────────────────────────────────────────────────────
export async function getUserByUsername(username) {
  try {
    const res = await fetchApi(`/users/${username}`);
    return res.data;
  } catch (err) {
    return null;
  }
}

export async function getUserWebsites(username) {
  const res = await fetchApi(`/users/${username}/websites`);
  return res.data || [];
}

export async function getUserOwnedWebsites(username) {
  const res = await fetchApi(`/users/${username}/owned-websites`);
  return res.data || [];
}

export async function getUserCollections(username) {
  const res = await fetchApi(`/users/${username}/collections`);
  return res.data || [];
}

export async function followUser(userId) {
  return fetchApi(`/users/${userId}/follow`, {
    method: 'POST',
  });
}

export async function unfollowUser(userId) {
  return fetchApi(`/users/${userId}/follow`, {
    method: 'DELETE',
  });
}

export async function getUserFollowers(userIdOrUsername) {
  const res = await fetchApi(`/users/${userIdOrUsername}/followers`);
  return res.data || [];
}

export async function getUserFollowing(userIdOrUsername) {
  const res = await fetchApi(`/users/${userIdOrUsername}/following`);
  return res.data || [];
}

export async function getUserBookmarks(userId) {
  const res = await fetchApi(`/bookmarks?userId=${userId}`);
  return res.data;
}

export async function toggleBookmark(userId, websiteId) {
  return fetchApi('/bookmarks/toggle', {
    method: 'POST',
    body: JSON.stringify({ userId, websiteId }),
  });
}

export async function searchUsers(query, limit = 8) {
  const res = await fetchApi(`/users/search?q=${encodeURIComponent(query)}&limit=${limit}`);
  return res.data || [];
}

export async function toggleWebsiteLike(websiteId) {
  const res = await fetchApi('/likes/toggle', {
    method: 'POST',
    body: JSON.stringify({ websiteId }),
  });
  return res.data;
}

export async function getUserLikedWebsiteIds() {
  const res = await fetchApi('/likes/user');
  return res.data || [];
}

// ── Collection Comments APIs ─────────────────────────────────────────────────
export async function getCollectionComments(collectionId) {
  const res = await fetchApi(`/collections/${collectionId}/comments`);
  return res.data;
}

export async function createCollectionComment(collectionId, commentData) {
  const res = await fetchApi(`/collections/${collectionId}/comments`, {
    method: 'POST',
    body: JSON.stringify(commentData),
  });
  return res.data;
}

export async function voteCollectionCommentHelpful(commentId) {
  return fetchApi(`/collections/comments/${commentId}/vote`, {
    method: 'POST',
  });
}

export async function deleteCollectionComment(commentId) {
  return fetchApi(`/collections/comments/${commentId}`, {
    method: 'DELETE',
  });
}

// ── Payments API (Dodo Payments) ─────────────────────────────────────────────
export async function createPaymentCheckout(paymentData) {
  return fetchApi('/payments/checkout', {
    method: 'POST',
    body: JSON.stringify(paymentData),
  });
}

export async function verifyPayment(websiteId, paymentId) {
  return fetchApi('/payments/verify', {
    method: 'POST',
    body: JSON.stringify({ websiteId, paymentId }),
  });
}

// ── Newsletter API ───────────────────────────────────────────────────────────
export async function subscribeNewsletter(email, source = 'website') {
  return fetchApi('/newsletter/subscribe', {
    method: 'POST',
    body: JSON.stringify({ email, source }),
  });
}

// ── Admin Portal API ────────────────────────────────────────────────────────
export async function adminLoginStep1(email, password) {
  return fetchApi('/admin/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function adminVerify2FA(tempToken, totpCode) {
  return fetchApi('/admin/verify-2fa', {
    method: 'POST',
    body: JSON.stringify({ tempToken, totpCode }),
  });
}

export async function getAdminSession() {
  return fetchApi('/admin/me');
}

export async function adminLogout() {
  return fetchApi('/admin/logout', { method: 'POST' });
}

export async function getAdminStats() {
  return fetchApi('/admin/stats');
}

export async function getAdminUsers(params = {}) {
  const query = new URLSearchParams(params).toString();
  return fetchApi(`/admin/users${query ? `?${query}` : ''}`);
}

export async function updateAdminUser(id, data) {
  return fetchApi(`/admin/users/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function deleteAdminUser(id) {
  return fetchApi(`/admin/users/${id}`, { method: 'DELETE' });
}

export async function getAdminWebsites(params = {}) {
  const query = new URLSearchParams(params).toString();
  return fetchApi(`/admin/websites${query ? `?${query}` : ''}`);
}

export async function updateAdminWebsite(id, data) {
  return fetchApi(`/admin/websites/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function deleteAdminWebsite(id) {
  return fetchApi(`/admin/websites/${id}`, { method: 'DELETE' });
}

export async function getAdminCollections(params = {}) {
  const query = new URLSearchParams(params).toString();
  return fetchApi(`/admin/collections${query ? `?${query}` : ''}`);
}

export async function updateAdminCollection(id, data) {
  return fetchApi(`/admin/collections/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function deleteAdminCollection(id) {
  return fetchApi(`/admin/collections/${id}`, { method: 'DELETE' });
}

export async function getAdminBlogs() {
  return fetchApi('/admin/blogs');
}

export async function createAdminBlog(data) {
  return fetchApi('/admin/blogs', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateAdminBlog(id, data) {
  return fetchApi(`/admin/blogs/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function deleteAdminBlog(id) {
  return fetchApi(`/admin/blogs/${id}`, { method: 'DELETE' });
}


