export function getFaviconUrl(websiteUrl) {
  try {
    const domain = new URL(websiteUrl).hostname;
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
  } catch { return ''; }
}

export function getOutboundUrl(url, source = 'browsey') {
  if (!url) return '#';
  try {
    let raw = String(url).trim();
    if (!/^https?:\/\//i.test(raw)) {
      raw = 'https://' + raw;
    }
    const parsed = new URL(raw);
    parsed.searchParams.set('utm_source', source);
    parsed.searchParams.set('utm_medium', 'directory');
    parsed.searchParams.set('utm_campaign', 'browsey');
    parsed.searchParams.set('ref', source);
    return parsed.toString();
  } catch {
    return url;
  }
}

export function getWebsiteLogo(site) {
  if (!site) return '';
  if (site.favicon && site.favicon !== 'null' && site.favicon !== 'undefined') return site.favicon;
  if (site.logoUrl && site.logoUrl !== 'null' && site.logoUrl !== 'undefined') return site.logoUrl;
  if (site.logo && site.logo !== 'null' && site.logo !== 'undefined') return site.logo;

  if (site.url) {
    try {
      let raw = String(site.url).trim().toLowerCase();
      if (!/^https?:\/\//i.test(raw)) raw = 'https://' + raw;
      const host = new URL(raw).hostname.replace(/^www\./, '');
      if (host) return `https://www.google.com/s2/favicons?domain=${host}&sz=128`;
    } catch (e) {}
  }
  if (site.slug) {
    return `https://www.google.com/s2/favicons?domain=${site.slug}.com&sz=128`;
  }
  return '';
}

export function getInitialAvatar(name) {
  const letter = name.charAt(0).toUpperCase();
  return `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="%23e5e5e0"/><text x="32" y="40" font-family="system-ui" font-size="28" font-weight="600" text-anchor="middle" fill="%2375756e">${letter}</text></svg>`;
}

export function formatNumber(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
  return String(n);
}

export function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });
}

export function timeAgo(dateStr) {
  const now = new Date();
  const d = new Date(dateStr);
  const diff = Math.floor((now - d) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
  if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
  if (diff < 2592000) return Math.floor(diff / 86400) + 'd ago';
  if (diff < 31536000) return Math.floor(diff / 2592000) + 'mo ago';
  return Math.floor(diff / 31536000) + 'y ago';
}

export const pricingLabels = {
  free:'Free', freemium:'Freemium', paid:'Paid', 'open-source':'Open Source', contact:'Contact',
};
