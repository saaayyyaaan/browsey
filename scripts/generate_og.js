import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

async function renderOgImage() {
  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@700;800&display=swap');
    
    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      width: 1200px;
      height: 630px;
      background-color: #050505;
      color: #ffffff;
      font-family: 'Inter', -apple-system, sans-serif;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 80px;
      position: relative;
      overflow: hidden;
    }

    /* Ambient Background Glow */
    .glow {
      position: absolute;
      top: -150px;
      right: -150px;
      width: 600px;
      height: 600px;
      background: radial-gradient(circle, rgba(255, 255, 255, 0.05) 0%, rgba(0, 0, 0, 0) 70%);
      border-radius: 50%;
      pointer-events: none;
    }

    .grid-pattern {
      position: absolute;
      inset: 0;
      background-image: radial-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px);
      background-size: 32px 32px;
      opacity: 0.25;
      mask-image: radial-gradient(ellipse at center, black 40%, transparent 80%);
    }

    .header-row {
      display: flex;
      align-items: center;
      gap: 20px;
      z-index: 2;
    }

    .logo-box {
      width: 72px;
      height: 72px;
      background: #ffffff;
      border-radius: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 12px 32px rgba(255, 255, 255, 0.15);
    }

    .logo-box svg {
      width: 48px;
      height: 48px;
    }

    .brand-name {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 42px;
      font-weight: 800;
      letter-spacing: -0.03em;
      color: #ffffff;
    }

    .content-box {
      z-index: 2;
      max-width: 960px;
      margin-top: 40px;
    }

    .headline {
      font-family: 'Instrument Serif', Georgia, serif;
      font-size: 76px;
      font-weight: 400;
      line-height: 1.05;
      color: #f3f3f3;
      margin-bottom: 20px;
    }

    .headline em {
      font-style: italic;
      color: #a1a1aa;
    }

    .subline {
      font-size: 24px;
      color: #a1a1aa;
      font-weight: 400;
      line-height: 1.45;
      max-width: 820px;
    }

    .footer-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      z-index: 2;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      padding-top: 28px;
    }

    .domain-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.15);
      padding: 8px 18px;
      border-radius: 30px;
      font-size: 16px;
      font-weight: 600;
      color: #ffffff;
      letter-spacing: 0.02em;
    }

    .badge-dot {
      width: 8px;
      height: 8px;
      background-color: #10b981;
      border-radius: 50%;
    }

    .curation-tag {
      font-size: 16px;
      color: #71717a;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      font-weight: 600;
    }
  </style>
</head>
<body>
  <div class="glow"></div>
  <div class="grid-pattern"></div>

  <div class="header-row">
    <div class="logo-box">
      <!-- Official Browsey SVG Logo Asset -->
      <svg viewBox="0 0 500 500" fill="#050505">
        <g transform="rotate(-24 250 250)">
          <rect x="110" y="80" width="115" height="340" rx="57.5" />
          <path d="M 245 80 H 315 A 70 70 0 0 1 385 150 V 165 A 70 70 0 0 1 315 235 H 245 Z" />
          <path d="M 245 250 H 315 A 70 70 0 0 1 385 320 V 350 A 70 70 0 0 1 315 420 H 245 Z" />
        </g>
      </svg>
    </div>
    <div class="brand-name">browsey</div>
  </div>

  <div class="content-box">
    <h1 class="headline">Discover &amp; curate the <em>best websites.</em></h1>
    <p class="subline">The minimalist platform for discovering, organizing, and showcasing hand-picked web tools, apps, and design inspiration.</p>
  </div>

  <div class="footer-row">
    <div class="domain-badge">
      <span class="badge-dot"></span>
      browsey.space
    </div>
    <div class="curation-tag">Hand-Curated Directory</div>
  </div>
</body>
</html>
  `;

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(htmlContent, { waitUntil: 'networkidle' });
  
  const publicDir = path.resolve('public');
  const ogPath = path.join(publicDir, 'og-image.png');
  const twitterPath = path.join(publicDir, 'twitter-image.png');

  await page.screenshot({ path: ogPath, type: 'png' });
  await page.screenshot({ path: twitterPath, type: 'png' });

  await browser.close();
  console.log('Successfully generated official Browsey OG images!');
}

renderOgImage().catch(console.error);
