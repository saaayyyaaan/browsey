import React from 'react';
const s = { fill:'none', stroke:'currentColor', strokeWidth:1.7, strokeLinecap:'round', strokeLinejoin:'round' };

export const Arrow = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><path d="M5 12h13M13 6l6 6-6 6"/></svg>;
export const ChevronLeft = ({size=18,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><path d="m15 18-6-6 6-6"/></svg>;
export const ChevronRight = ({size=18,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><path d="m9 18 6-6-6-6"/></svg>;
export const ArrowUp = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><path d="M7 17 17 7M7 7h10v10"/></svg>;
export const Search = ({size=18,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><circle cx="10.8" cy="10.8" r="6.2"/><path d="m16 16 4 4"/></svg>;
export const Spark = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><path d="M12 2.8 14 10l7.2 2-7.2 2-2 7.2-2-7.2-7.2-2 7.2-2z"/></svg>;
export const Bookmark = ({size=15, filled,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} fill={filled?'currentColor':'none'} stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-3.6L6 21z"/></svg>;
export const StarIcon = ({size=14, filled,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} fill={filled?'currentColor':'none'} stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" {...p}><path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/></svg>;
export const Globe = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>;
export const Users = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
export const Chat = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>;
export const Folder = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>;
export const Eye = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>;
export const Calendar = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>;
export const Share = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/></svg>;
export const TrendUp = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>;
export const Filter = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>;
export const Grid = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>;
export const ListIcon = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>;
export const Plus = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
export const X = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
export const Menu = ({size=22,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>;
export const Heart = ({size=15, filled,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} fill={filled?'currentColor':'none'} stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>;
export const Code = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>;
export const Tag = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>;
export const Moon = ({size=16,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>;
export const Sun = ({size=16,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>;
export const Building = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/></svg>;
export const User = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
export const Check = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><polyline points="20 6 9 17 4 12"/></svg>;
export const ChevronDown = ({size=14,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><polyline points="6 9 12 15 18 9"/></svg>;
export const Edit3 = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>;
export const Trash2 = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>;
export const Lock = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>;
export const Upload = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>;
export const ImageIcon = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>;
export const Image = ImageIcon;
export const Copy = ({size=14,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>;
export const ExternalLink = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>;
export const Mail = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>;
export const Zap = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>;
export const Shield = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>;
export const Video = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>;
export const AlertTriangle = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} {...s} {...p}><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>;
export const XIcon = ({size=15,...p}) => <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" {...p}><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>;


// Dynamic Monochrome Category Icon Mapper (1-to-1 Unique Vector Icons)
export function CategoryIcon({ category, size = 20, className = '', style = {}, verticalAlign, ...props }) {
  const cat = typeof category === 'string' ? { slug: category, name: category } : (category || {});
  const slug = (cat.slug || '').toLowerCase();
  const name = (cat.name || '').toLowerCase();

  const icStyle = {
    width: size,
    height: size,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className,
    style: { display: 'inline-block', verticalAlign: verticalAlign || 'middle', ...style },
    ...props
  };

  // 1. AI Tools
  if (slug === 'ai' || slug === 'ai-tools' || name === 'ai' || name === 'ai tools' || name.startsWith('ai ') || name.endsWith(' ai') || name.includes('artificial intelligence')) {
    return <Spark size={size} className={className} style={{ display: 'inline-block', verticalAlign: verticalAlign || 'middle', ...style }} {...props} />;
  }

  // 2. Audio & Music (Music Notes)
  if (slug === 'audio-music' || slug.includes('audio') || name.includes('audio') || name.includes('music') || name.includes('sound')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <path d="M9 18V5l12-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="18" cy="16" r="3" />
      </svg>
    );
  }

  // 3. Video & Animation (Video Player Camera)
  if (slug === 'video-creation' || slug.includes('video') || name.includes('video') || name.includes('animat')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <path d="M23 7l-7 5 7 5V7z" fill="currentColor" />
        <rect x="1" y="5" width="15" height="14" rx="2.5" />
      </svg>
    );
  }

  // 4. Entertainment (Movie Clapperboard)
  if (slug === 'entertainment' || slug.includes('entertain') || name.includes('entertain') || name.includes('movie') || name.includes('film') || name.includes('cinema')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <rect x="2" y="4" width="20" height="16" rx="2.5" />
        <line x1="2" y1="8.5" x2="22" y2="8.5" />
        <line x1="7" y1="4" x2="7" y2="8.5" />
        <line x1="12" y1="4" x2="12" y2="8.5" />
        <line x1="17" y1="4" x2="17" y2="8.5" />
        <polygon points="10 11.5 16 14.5 10 17.5 10 11.5" fill="currentColor" />
      </svg>
    );
  }

  // 5. Developer Tools (Code Brackets)
  if (slug === 'developer-tools' || slug.includes('dev-tool') || name === 'developer tools' || name.includes('code editor')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    );
  }

  // 6. Developer Utilities (Wrench & Screwdriver)
  if (slug === 'developer-utilities' || slug.includes('util') || name.includes('developer util') || name.includes('tooling')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
      </svg>
    );
  }

  // 7. Design (Artist Palette)
  if (slug === 'design' || name === 'design' || name.includes('ui/ux')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 2a4.5 4.5 0 0 0 0 9c.9 0 1.6.7 1.6 1.6 0 .4-.1.8-.4 1.1l-.8.9c-.8.8-1.4 1.9-1.4 3.4v1.5" />
      </svg>
    );
  }

  // 8. Design Systems & UI Kits (Layers Stack)
  if (slug === 'design-systems' || name.includes('design system') || name.includes('ui kit')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <polygon points="12 2 2 7 12 12 22 7 12 2" />
        <polyline points="2 17 12 22 22 17" />
        <polyline points="2 12 12 17 22 12" />
      </svg>
    );
  }

  // 9. Graphics & Visual Assets (Image Frame)
  if (slug === 'graphics-assets' || name.includes('graphic') || name.includes('visual asset') || name.includes('stock photo')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <polyline points="21 15 16 10 5 21" />
      </svg>
    );
  }

  // 10. Productivity (Check Square Todo)
  if (slug === 'productivity' || name.includes('productiv') || name.includes('workflow') || name.includes('task management')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <path d="M21 10.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12.5" />
        <polyline points="9 11 12 14 22 4" />
      </svg>
    );
  }

  // 11. Marketing (Megaphone)
  if (slug === 'marketing' || name.includes('market') || name.includes('advertising')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <path d="M22 8a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8z" />
        <path d="M6 16v4" />
      </svg>
    );
  }

  // 12. SEO & Site Growth (Trending Chart)
  if (slug === 'seo-growth' || slug.includes('seo') || name.includes('seo') || name.includes('site growth')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
        <polyline points="17 6 23 6 23 12" />
      </svg>
    );
  }

  // 13. Analytics (Bar Chart)
  if (slug === 'analytics' || name.includes('analytic') || name.includes('metrics')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
      </svg>
    );
  }

  // 14. Finance (Credit Card)
  if (slug === 'finance' || name.includes('finan') || name.includes('banking') || name.includes('money')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <line x1="2" y1="10" x2="22" y2="10" />
      </svg>
    );
  }

  // 15. E-Commerce (Shopping Bag)
  if (slug === 'e-commerce' || name.includes('commerce') || name.includes('shopping') || name.includes('retail')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
        <line x1="3" y1="6" x2="21" y2="6" />
        <path d="M16 10a4 4 0 0 1-8 0" />
      </svg>
    );
  }

  // 16. Education (Graduation Cap)
  if (slug === 'education' || name.includes('educat') || name.includes('learning') || name.includes('course')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
        <path d="M6 12v5c3 3 9 3 12 0v-5" />
      </svg>
    );
  }

  // 17. Health (Heartbeat Pulse)
  if (slug === 'health' || name.includes('health') || name.includes('fit') || name.includes('well')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
      </svg>
    );
  }

  // 18. Social (Users Group)
  if (slug === 'social' || name === 'social' || name.includes('community')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    );
  }

  // 19. Social Media Management (Share Network)
  if (slug === 'social-media-management' || name.includes('social media')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <circle cx="18" cy="5" r="3" />
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="19" r="3" />
        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
      </svg>
    );
  }

  // 20. Communication (Chat Message Bubble)
  if (slug === 'communication' || name.includes('commun') || name.includes('chat') || name.includes('messag')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    );
  }

  // 21. Gaming (Gamepad Controller)
  if (slug === 'gaming' || name.includes('gam') || name.includes('play')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <rect x="2" y="6" width="20" height="12" rx="6" />
        <line x1="6" y1="12" x2="10" y2="12" />
        <line x1="8" y1="10" x2="8" y2="14" />
        <circle cx="15" cy="13" r="1" />
        <circle cx="18" cy="11" r="1" />
      </svg>
    );
  }

  // 22. Web3 & Crypto (Prism Cube)
  if (slug === 'web3-crypto' || slug.includes('crypto') || name.includes('web3') || name.includes('block') || name.includes('coin')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <polygon points="12 2 2 7 12 12 22 7 12 2" />
        <polyline points="2 17 12 22 22 17" />
        <polyline points="2 12 12 17 22 12" />
      </svg>
    );
  }

  // 23. Security & Privacy (Shield Lock)
  if (slug === 'privacy-security' || slug === 'security' || name.includes('secur') || name.includes('privac')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    );
  }

  // 24. Hosting (Server Stack)
  if (slug === 'hosting' || name === 'hosting' || name.includes('server')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <rect x="2" y="2" width="20" height="8" rx="2" />
        <rect x="2" y="14" width="20" height="8" rx="2" />
        <line x1="6" y1="6" x2="6.01" y2="6" />
        <line x1="6" y1="18" x2="6.01" y2="18" />
      </svg>
    );
  }

  // 25. Cloud Infrastructure & DevOps (Cloud)
  if (slug === 'cloud-devops' || name.includes('cloud infra') || name.includes('devops')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
      </svg>
    );
  }

  // 26. CMS (Layout Grid)
  if (slug === 'cms' || name.includes('cms') || name.includes('content management')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <line x1="3" y1="9" x2="21" y2="9" />
        <line x1="9" y1="21" x2="9" y2="9" />
      </svg>
    );
  }

  // 27. News (Newspaper)
  if (slug === 'news' || name.includes('news') || name.includes('journalism')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Z" />
        <path d="M18 14h-8M18 18h-8M18 10h-8" />
      </svg>
    );
  }

  // 28. 3D & AR/VR (3D Cube Box)
  if (slug === '3d-ar' || name.includes('3d') || name.includes('ar/vr')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
        <line x1="12" y1="22.08" x2="12" y2="12" />
      </svg>
    );
  }

  // 29. Blogging & Publishing (Quill Feather Pen)
  if (slug === 'blogging-publishing' || name.includes('blogging') || name.includes('publishing')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L3 12.5V21h8.5z" />
        <line x1="16" y1="8" x2="2" y2="22" />
      </svg>
    );
  }

  // 30. Browser Extensions (Jigsaw Puzzle Piece)
  if (slug === 'browser-extensions' || name.includes('extension') || name.includes('plugin')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <path d="M19.43 12.98A2.5 2.5 0 0 0 21 11a2.5 2.5 0 0 0-4.33-1.73l-.1.1A2.5 2.5 0 0 0 15 11v-1a2 2 0 0 0-2-2h-1a2.5 2.5 0 0 0-1.73-4.33A2.5 2.5 0 0 0 8.54 4.57L8.44 4.47A2.5 2.5 0 0 0 7 4H5a2 2 0 0 0-2 2v2a2.5 2.5 0 0 0 4.33 1.73l.1-.1A2.5 2.5 0 0 0 11 11v1a2 2 0 0 0 2 2h1a2.5 2.5 0 0 0 1.73 4.33 2.5 2.5 0 0 0 1.73-1.73l.1-.1A2.5 2.5 0 0 0 17 17h2a2 2 0 0 0 2-2v-2z" />
      </svg>
    );
  }

  // 31. Business & Operations (Briefcase)
  if (slug === 'business-operations' || name.includes('business') || name.includes('operations')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <rect x="2" y="7" width="20" height="14" rx="2" />
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      </svg>
    );
  }

  // 32. Career & Jobs (Bullseye Target)
  if (slug === 'career-jobs' || name.includes('career') || name.includes('job')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <circle cx="12" cy="12" r="10" />
        <circle cx="12" cy="12" r="6" />
        <circle cx="12" cy="12" r="2" />
      </svg>
    );
  }

  // 33. Collaboration (Users Link)
  if (slug === 'collaboration' || name.includes('collaborat')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    );
  }

  // 34. Creator Economy (Diamond Gem)
  if (slug === 'creator-economy' || name.includes('creator')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <polygon points="12 2 22 8.5 12 22 2 8.5 12 2" />
      </svg>
    );
  }

  // 35. CRM & Customer Support (Headphones)
  if (slug === 'crm-support' || name.includes('crm') || name.includes('support')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
        <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
      </svg>
    );
  }

  // 36. Data & Machine Learning (CPU Microchip)
  if (slug === 'data-ml' || name.includes('machine learning')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <rect x="9" y="9" width="6" height="6" />
        <line x1="9" y1="1" x2="9" y2="4" />
        <line x1="15" y1="1" x2="15" y2="4" />
        <line x1="9" y1="20" x2="9" y2="23" />
        <line x1="15" y1="20" x2="15" y2="23" />
        <line x1="20" y1="9" x2="23" y2="9" />
        <line x1="20" y1="15" x2="23" y2="15" />
        <line x1="1" y1="9" x2="4" y2="9" />
        <line x1="1" y1="15" x2="4" y2="15" />
      </svg>
    );
  }

  // 37. Database & Storage (Database Disks)
  if (slug === 'database-storage' || name.includes('database')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <ellipse cx="12" cy="5" rx="9" ry="3" />
        <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
        <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
      </svg>
    );
  }

  // 38. Documentation (Book Open)
  if (slug === 'documentation' || name.includes('documentation') || name.includes('wiki')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      </svg>
    );
  }

  // 39. Email & Messaging (Envelope)
  if (slug === 'email-tools' || name.includes('email')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m22 7-10 7L2 7" />
      </svg>
    );
  }

  // 40. Mobile Apps (Smartphone)
  if (slug === 'mobile-apps' || name.includes('mobile app')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <rect x="5" y="2" width="14" height="20" rx="2" />
        <line x1="12" y1="18" x2="12.01" y2="18" />
      </svg>
    );
  }

  // 41. Personal Growth & Habits (Sprout Plant Leaf)
  if (slug === 'personal-growth' || slug.includes('personal') || slug.includes('habit') || name.includes('personal') || name.includes('habit')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <path d="M12 22v-9" />
        <path d="M12 13a7 7 0 0 0 7-7h-3a7 7 0 0 0-4 14z" />
        <path d="M12 13a7 7 0 0 1-7-7h3a7 7 0 0 1 4 14z" />
      </svg>
    );
  }

  // 42. Search & Discovery (Magnifying Glass)
  if (slug === 'search-discovery' || name.includes('search')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    );
  }

  // 43. Startup Tools (Rocket Launch)
  if (slug === 'startup-tools' || name.includes('startup')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.71 1.26-1.55 1.6-2.5l2.4 2.4c-.95.34-1.79.89-2.5 1.6zm8.5-12C8.5 4.5 4 9 4 14.5c0 1.5 1.5 3 3 3s10-4.5 10-9-4.5-4-4-4z" />
      </svg>
    );
  }

  // 44. Testing & QA (Test Tube Flask)
  if (slug === 'testing-qa' || name.includes('testing') || name.includes('qa')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2" />
        <line x1="8.5" y1="2" x2="15.5" y2="2" />
      </svg>
    );
  }

  // 45. Writing & AI Copywriting (Edit Pencil)
  if (slug === 'writing-copywriting' || name.includes('writing') || name.includes('copywriting')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
      </svg>
    );
  }

  // 46. Open Source (Git Branch)
  if (slug === 'open-source' || name.includes('open source')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <line x1="6" y1="3" x2="6" y2="15" />
        <circle cx="18" cy="6" r="3" />
        <circle cx="6" cy="18" r="3" />
        <path d="M18 9a9 9 0 0 1-9 9" />
      </svg>
    );
  }

  // 47. No-Code (Grid Blocks)
  if (slug === 'no-code' || name.includes('no-code')) {
    return (
      <svg viewBox="0 0 24 24" {...icStyle}>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
      </svg>
    );
  }

  // Default fallback icon
  return (
    <svg viewBox="0 0 24 24" {...icStyle}>
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </svg>
  );
}

export function SocialIcon({ platform, size = 15, monochrome = false }) {
  const p = (platform || '').toLowerCase();
  const strokeCol = monochrome ? 'currentColor' : undefined;
  const fillCol = monochrome ? 'currentColor' : undefined;

  if (p === 'github') {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>;
  }
  if (p === 'instagram') {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={strokeCol || "#E4405F"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>;
  }
  if (p === 'x' || p === 'twitter') {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill={fillCol || "currentColor"}><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>;
  }
  if (p === 'linkedin') {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={strokeCol || "#0A66C2"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>;
  }
  if (p === 'youtube') {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={strokeCol || "#FF0000"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/></svg>;
  }
  if (p === 'discord') {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill={fillCol || "#5865F2"}><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>;
  }
  if (p === 'whatsapp') {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill={fillCol || "#25D366"}><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.99c-.002 5.45-4.437 9.884-9.885 9.884"/></svg>;
  }
  if (p === 'reddit') {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill={fillCol || "#FF4500"}><path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.562-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.688-.562-1.249-1.25-1.249zm-4.566 3.61a.34.34 0 0 0-.047.48.34.34 0 0 0 .48.047c.787-.624 1.838-.624 2.625 0a.34.34 0 0 0 .48-.047.34.34 0 0 0-.047-.48c-1.077-.852-2.414-.852-3.491 0z"/></svg>;
  }
  if (p === 'facebook') {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill={fillCol || "#1877F2"}><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>;
  }
  if (p === 'email') {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={strokeCol || "#EA4335"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>;
  }
  return <Globe size={size} />;
}

export const Logo = ({ size = 26, small = false, className = '' }) => {
  const s = small ? 20 : size;
  return (
    <svg
      width={s}
      height={s}
      viewBox="0 0 500 500"
      fill="currentColor"
      className={`brand-mark-svg ${className}`}
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
    >
      <g transform="rotate(-24 250 250)">
        <rect x="110" y="80" width="115" height="340" rx="57.5" />
        <path d="M 245 80 H 315 A 70 70 0 0 1 385 150 V 165 A 70 70 0 0 1 315 235 H 245 Z" />
        <path d="M 245 250 H 315 A 70 70 0 0 1 385 320 V 350 A 70 70 0 0 1 315 420 H 245 Z" />
      </g>
    </svg>
  );
};
