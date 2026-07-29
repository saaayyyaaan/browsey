import * as api from '../api';

export let categories = [];

export async function loadCategories() {
  categories = await api.getAllCategories();
  return categories;
}

export async function getCategoryBySlug(slug) {
  return api.getCategoryBySlug(slug);
}

export async function getCategoriesBySlugs(slugs) {
  const all = await api.getAllCategories();
  return all.filter(c => slugs.includes(c.slug));
}
