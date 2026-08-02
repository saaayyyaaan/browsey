// Re-export all schema tables from a single entry point
export { users, userSocialLinks, userPasskeys, verificationCodes, authAccounts, badges, userBadges } from './users.js';
export { categories, tags, technologies } from './taxonomies.js';
export {
  websites, websiteCategories, websiteTags, websiteTechnologies,
  websiteSocialLinks, websiteMedia, websiteAlternatives, websiteOwnership
} from './websites.js';
export { reviews, reviewVotes, bookmarks, follows, websiteViews, websiteLikes } from './interactions.js';
export { collections, collectionWebsites, collectionBookmarks, collectionViews, collectionComments, collectionCommentVotes } from './collections.js';
export { notifications } from './notifications.js';
export { reports, moderationActions } from './moderation.js';
export { newsletterSubscribers } from './newsletter.js';
export { blogPosts } from './blogs.js';

