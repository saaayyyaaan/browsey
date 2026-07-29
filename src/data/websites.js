import * as api from '../api';

export let websites = [];

export async function loadWebsites(params = {}) {
  websites = await api.getWebsites(params);
  return websites;
}

export async function getWebsiteBySlug(slug) {
  return api.getWebsiteBySlug(slug);
}

export async function getFeaturedWebsites(limit = 8) {
  return api.getFeaturedWebsites(limit);
}

export async function getTrendingWebsites(limit = 8) {
  return api.getTrendingWebsites(limit);
}

export async function getTopRatedWebsites(limit = 6) {
  return api.getTopRatedWebsites(limit);
}

export async function getNewestWebsites(limit = 12) {
  return api.getNewestWebsites(limit);
}

export async function getRelatedWebsites(slug, limit = 4) {
  return api.getRelatedWebsites(slug, limit);
}

export async function getWebsitesByCategory(catSlug, limit = 20) {
  return api.getWebsitesByCategory(catSlug, limit);
}

export async function searchWebsites(query) {
  return api.searchWebsites(query);
}

export async function filterWebsites(filters) {
  return api.getWebsites(filters);
}
