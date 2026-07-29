import { validateUrlSafety, inspectContentSafety } from './linkModeration.js';

/**
 * Fetch metadata from a URL
 * @param {string} url
 * @returns {Promise<{title, description, favicon, ogImage, domain}>}
 */
export async function fetchSiteMetadata(url) {
  // ── Moderation Step 1: Pre-flight URL Safety Check (SSRF, Private IP, Dangerous Ext) ──
  const safetyCheck = validateUrlSafety(url);
  if (!safetyCheck.safe) {
    throw new Error(safetyCheck.error);
  }

  let fullUrl = safetyCheck.cleanUrl;
  let cleanDomain = safetyCheck.hostname.replace(/^www\./, '');

  // High-res live screenshot captured after site load (1200x600 widescreen 3:1 ratio)
  const liveScreenshotUrl = `https://s0.wp.com/mshots/v1/${encodeURIComponent(fullUrl)}?w=1200&h=600`;
  const defaultFaviconUrl = `https://www.google.com/s2/favicons?domain=${cleanDomain}&sz=256`;

  const result = {
    title: '',
    siteName: '',
    tagline: '',
    description: '',
    favicon: defaultFaviconUrl,
    ogImage: liveScreenshotUrl,
    domain: cleanDomain,
    url: fullUrl,
  };

  // ── Strategy 1: Microlink External Rendering Service (Headless Chrome Scraper) ──
  try {
    const microRes = await fetch(`https://api.microlink.io/?url=${encodeURIComponent(fullUrl)}&screenshot=true`, {
      headers: { 'Accept': 'application/json' },
    });
    if (microRes.ok) {
      const json = await microRes.json();
      if (json.status === 'success' && json.data) {
        const d = json.data;
        if (d.title) result.title = d.title;
        if (d.publisher) result.siteName = d.publisher;
        if (d.description) {
          result.tagline = d.description;
          result.description = d.description;
        }
        if (d.logo?.url) result.favicon = d.logo.url;
        else if (d.icon?.url) result.favicon = d.icon.url;
        if (d.screenshot?.url) result.ogImage = d.screenshot.url;
        else if (d.image?.url) result.ogImage = d.image.url;
      }
    }
  } catch (e) {
    console.log('Microlink API note:', e.message);
  }

  // ── Strategy 2: Direct Web Scrape with Timeout ──
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);

    const response = await fetch(fullUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      redirect: 'follow',
    });
    clearTimeout(timeout);

    if (response.ok) {
      const contentType = response.headers.get('content-type') || '';
      const html = await response.text();

      // ── Moderation Step 2: Content Safety Inspection ──
      const contentCheck = inspectContentSafety(html, contentType);
      if (!contentCheck.safe) {
        throw new Error(contentCheck.error);
      }

      // Extract site name & title
      const ogSiteName = html.match(/<meta[^>]+property=["']og:site_name["'][^>]+content=["']([^"']+)["']/i)
        || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:site_name["']/i);
      if (ogSiteName) result.siteName = decodeHtmlEntities(ogSiteName[1].trim());

      const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
      if (titleMatch && (!result.title || result.title.length < 3)) {
        let rawTitle = decodeHtmlEntities(titleMatch[1].trim());
        result.title = rawTitle.split(/\s+[-|–—:]\s+/)[0] || rawTitle;
      }

      // Extract OG image or Twitter image if available
      const ogMatch = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)
        || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i)
        || html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i);
      
      if (ogMatch && ogMatch[1]) {
        let ogUrl = ogMatch[1].trim();
        if (ogUrl.startsWith('//')) ogUrl = 'https:' + ogUrl;
        else if (ogUrl.startsWith('/')) ogUrl = `https://${cleanDomain}${ogUrl}`;
        if (ogUrl.startsWith('http')) result.ogImage = ogUrl;
      }

      // Extract icon
      const appleTouch = html.match(/<link[^>]+rel=["']apple-touch-icon["'][^>]+href=["']([^"']+)["']/i);
      const iconMatch = html.match(/<link[^>]+rel=["'](?:icon|shortcut icon)["'][^>]+href=["']([^"']+)["']/i);

      let foundIcon = (appleTouch && appleTouch[1]) || (iconMatch && iconMatch[1]);
      if (foundIcon) {
        let favUrl = foundIcon.trim();
        if (favUrl.startsWith('//')) favUrl = 'https:' + favUrl;
        else if (favUrl.startsWith('/')) favUrl = `https://${cleanDomain}${favUrl}`;
        if (favUrl.startsWith('http')) result.favicon = favUrl;
      }

      // Extract descriptions (tagline & long description)
      const descMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i)
        || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i)
        || html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i);
      
      let rawDesc = descMatch ? decodeHtmlEntities(descMatch[1].trim()) : '';

      // Extract body paragraphs for extended description
      const paragraphMatches = [...html.matchAll(/<p[^>]*>([^<]{40,300})<\/p>/gi)].map(m => decodeHtmlEntities(m[1].trim())).filter(Boolean);
      
      if (rawDesc) {
        if (!result.tagline) result.tagline = rawDesc;
        if (paragraphMatches.length > 0) {
          result.description = `${rawDesc}\n\n${paragraphMatches.slice(0, 3).join(' ')}`;
        } else {
          result.description = rawDesc;
        }
      } else if (paragraphMatches.length > 0 && !result.tagline) {
        result.tagline = paragraphMatches[0];
        result.description = paragraphMatches.slice(0, 3).join(' ');
      }
    }
  } catch (err) {
    console.warn('Direct scraper note for', url, ':', err.message);
  }

  // ── Strategy 3: Internet Resource Fallback (DuckDuckGo / Wikipedia Search API) ──
  if (!result.tagline || result.tagline.length < 15 || !result.description || result.description.length < 30) {
    try {
      const ddgRes = await fetch(`https://api.duckduckgo.com/?q=${encodeURIComponent(cleanDomain)}&format=json&no_html=1&no_redirect=1`);
      if (ddgRes.ok) {
        const ddgData = await ddgRes.json();
        if (ddgData.AbstractText) {
          result.tagline = result.tagline || ddgData.AbstractText;
          result.description = ddgData.AbstractText;
        } else if (ddgData.Heading) {
          result.tagline = result.tagline || `${ddgData.Heading} is a popular web service and platform.`;
        }
      }
    } catch (e) {
      console.log('DuckDuckGo API note:', e.message);
    }
  }

  // ── Final Fallbacks & Normalization ──
  const displayName = result.siteName || result.title || (cleanDomain.split('.')[0].charAt(0).toUpperCase() + cleanDomain.split('.')[0].slice(1));
  result.name = displayName;

  if (!result.tagline || result.tagline.length < 10) {
    result.tagline = `${displayName} is an innovative online platform and digital tool.`;
  }
  if (!result.description || result.description.length < 20) {
    result.description = `${displayName} (${result.url}) provides online services, tools, and digital solutions. Discover capabilities, features, and resources available at ${cleanDomain}.`;
  }

  if (!result.favicon) {
    result.favicon = `https://www.google.com/s2/favicons?domain=${cleanDomain}&sz=256`;
  }

  if (!result.ogImage) {
    result.ogImage = liveScreenshotUrl;
  }

  return result;
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, '/')
    .replace(/&apos;/g, "'");
}
