/**
 * Link Moderation & Threat Prevention Service
 * Validates URLs against SSRF, private IPs, malicious file extensions, phishing patterns, and harmful content.
 */

import { URL } from 'node:url';

// Private and restricted IP ranges & hostnames (SSRF prevention)
const RESTRICTED_HOSTNAMES = new Set([
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '169.254.169.254', // AWS/GCP Metadata Service
  'metadata.google.internal',
  'kubernetes.default.svc',
]);

const RESTRICTED_TLDS = ['.local', '.internal', '.test', '.invalid', '.example', '.onion', '.lan'];

// Dangerous file extensions (executables, scripts, disk images)
const DANGEROUS_EXTENSIONS = [
  /\.(exe|msi|bat|cmd|ps1|vbs|scr|pif|reg|cpl|jar|apk|dmg|pkg|iso|img|vhd)$/i,
];

// Phishing, scam & crypto drainer triggers
const PHISHING_TRIGGER_PHRASES = [
  /enter\s+(?:your\s+)?secret\s+recovery\s+phrase/i,
  /seed\s+phrase/i,
  /private\s+key\s+to\s+claim/i,
  /connect\s+wallet\s+to\s+claim\s+free/i,
  /your\s+(?:account|computer)\s+(?:has\s+been\s+)?(?:suspended|blocked|locked|infected)/i,
  /call\s+(?:microsoft|apple|support)\s+immediately/i,
  /urgent\s+security\s+alert.*call/i,
  /verify\s+your\s+passcode\s+now/i,
];

/**
 * Validate URL structure and host safety before fetching or saving
 * @param {string} inputUrl
 * @returns {{ safe: boolean, error?: string, cleanUrl?: string, hostname?: string }}
 */
export function validateUrlSafety(inputUrl) {
  if (!inputUrl || typeof inputUrl !== 'string') {
    return { safe: false, error: 'URL parameter is missing or invalid.' };
  }

  let fullUrl = inputUrl.trim();
  if (!/^https?:\/\//i.test(fullUrl)) {
    fullUrl = 'https://' + fullUrl;
  }

  let parsed;
  try {
    parsed = new URL(fullUrl);
  } catch {
    return { safe: false, error: 'The provided URL has an invalid format.' };
  }

  // 1. Protocol check
  if (!['http:', 'https:'].includes(parsed.protocol.toLowerCase())) {
    return { safe: false, error: `Invalid protocol (${parsed.protocol}). Only HTTP and HTTPS websites are permitted.` };
  }

  const hostname = parsed.hostname.toLowerCase();

  // 2. SSRF / Private IP / Restricted host check
  if (RESTRICTED_HOSTNAMES.has(hostname)) {
    return { safe: false, error: 'Security Alert: Access to localhost or internal network hosts is restricted.' };
  }

  for (const tld of RESTRICTED_TLDS) {
    if (hostname.endsWith(tld)) {
      return { safe: false, error: `Security Alert: Access to internal domain (${tld}) is restricted.` };
    }
  }

  // Private IPv4 ranges
  if (/^127\./.test(hostname) || /^10\./.test(hostname) || /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(hostname) || /^192\.168\./.test(hostname) || /^169\.254\./.test(hostname)) {
    return { safe: false, error: 'Security Alert: Access to private IP address space is restricted.' };
  }

  // 3. Executable / dangerous file extension check
  const pathname = parsed.pathname;
  for (const pattern of DANGEROUS_EXTENSIONS) {
    if (pattern.test(pathname)) {
      return { safe: false, error: 'Security Alert: Direct links to executable binaries or script files are not allowed.' };
    }
  }

  return { safe: true, cleanUrl: parsed.toString(), hostname };
}

/**
 * Inspect fetched website HTML content for phishing/scam/malware indicators
 * @param {string} htmlContent
 * @param {string} contentType
 * @returns {{ safe: boolean, error?: string }}
 */
export function inspectContentSafety(htmlContent = '', contentType = '') {
  if (contentType && !contentType.includes('text/html') && !contentType.includes('application/xhtml+xml') && !contentType.includes('text/plain')) {
    if (contentType.includes('application/x-msdownload') || contentType.includes('application/octet-stream') || contentType.includes('application/x-executable')) {
      return { safe: false, error: 'Security Alert: The target website returned an executable binary instead of web page content.' };
    }
  }

  for (const pattern of PHISHING_TRIGGER_PHRASES) {
    if (pattern.test(htmlContent)) {
      return { safe: false, error: 'Security Alert: This website content was flagged for potential phishing or credential harvesting patterns.' };
    }
  }

  return { safe: true };
}
