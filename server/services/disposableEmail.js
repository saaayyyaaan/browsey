let cachedDomains = null;
let lastFetchTimestamp = 0;
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour cache TTL

// Common fallback disposable domains if external API is unreachable
const FALLBACK_DISPOSABLE_DOMAINS = new Set([
  '10minutemail.com', 'tempmail.org', 'tempmail.net', 'guerrillamail.com',
  'mailinator.com', 'throwawaymail.com', 'yopmail.com', 'trashmail.com',
  'getairmail.com', 'dispostable.com', 'sharklasers.com', 'maildrop.cc',
  'boun.cr', 'mytemp.email', 'temp-mail.org', 'fakeinbox.com', '10minutemail.net',
  'temp-mail.ru', 'generator.email', 'emailondeck.com', 'temp-mail.io'
]);

async function loadDisposableDomains() {
  const now = Date.now();
  if (cachedDomains && (now - lastFetchTimestamp) < CACHE_TTL_MS) {
    return cachedDomains;
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5s timeout

    const res = await fetch('https://disposable-emails-detector.vegastack.com/api/check.json', {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data && data.domains) {
        cachedDomains = data.domains;
        lastFetchTimestamp = now;
        console.log(`[DisposableEmail] Loaded ${data.count || Object.keys(data.domains).length} disposable email domains.`);
        return cachedDomains;
      }
    }
  } catch (err) {
    console.warn('[DisposableEmail] API fetch failed, using fallback blocklist:', err.message);
  }

  return cachedDomains;
}

/**
 * Check whether an email domain is disposable / temporary.
 * @param {string} email
 * @returns {Promise<boolean>} True if disposable email, false if legitimate
 */
export async function isDisposableEmail(email) {
  if (!email || typeof email !== 'string' || !email.includes('@')) {
    return false;
  }

  const parts = email.trim().toLowerCase().split('@');
  if (parts.length !== 2) return false;
  const domain = parts[1];

  const domains = await loadDisposableDomains();

  if (domains && typeof domains[domain] !== 'undefined') {
    return domains[domain] === 1;
  }

  return FALLBACK_DISPOSABLE_DOMAINS.has(domain);
}
