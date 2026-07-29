import * as api from '../api';

export let collections = [];

export async function getCollectionById(id) {
  return api.getCollectionById(id);
}

export async function getPublicCollections(limit = 20) {
  return api.getPublicCollections(limit);
}

export async function getFeaturedCollections(limit = 4) {
  return api.getFeaturedCollections(limit);
}
