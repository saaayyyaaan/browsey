import * as api from '../api';

export let reviews = [];

export async function getReviewsByWebsite(slug) {
  return api.getReviewsByWebsite(slug);
}

export async function getRecentReviews(limit = 5) {
  return api.getRecentReviews(limit);
}

export async function createReview(data) {
  return api.createReview(data);
}

export async function voteHelpful(reviewId, userId) {
  return api.voteHelpful(reviewId, userId);
}
