'use client';

import React, { useState } from 'react';
import { Link } from '../compat/router';
import { Arrow } from '../components/Icons';


const BLOG_POSTS = [
  {
    slug: 'the-art-of-web-curation',
    title: 'The Art of Web Curation',
    subtitle: 'Why curating the internet matters more than ever in an age of infinite content.',
    date: 'July 28, 2026',
    readTime: '5 min read',
    category: 'EDITORIAL',
    content: `The internet has never been bigger, yet discovering quality has never been harder. Search engines optimize for ads, social feeds drown signal in noise, and algorithmic recommendations trap us in bubbles. Curation is the antidote. A human eye, a considered opinion, a simple "this is worth your time" — that's what cuts through. Browsey exists because we believe the best of the web deserves a stage, and real people deserve the tools to build it.`,
  },
  {
    slug: 'design-tools-shaping-2026',
    title: 'Design Tools Shaping 2026',
    subtitle: 'A deep look at the software, frameworks, and workflows redefining how we build for the web.',
    date: 'July 22, 2026',
    readTime: '7 min read',
    category: 'TOOLS',
    content: `From Figma's continued evolution to the rise of AI-assisted prototyping, design tooling is entering a new era. The gap between design and code is collapsing faster than anyone predicted. Tools like Framer and Webflow are enabling designers to ship production sites. Meanwhile, component libraries like Radix and Shadcn are standardizing UI primitives. We look at what's worth adopting now and what's still hype.`,
  },
  {
    slug: 'building-browsey-behind-the-scenes',
    title: 'Building Browsey: Behind the Scenes',
    subtitle: 'How we built a website directory from scratch — the tech stack, the design decisions, and the lessons learned.',
    date: 'July 15, 2026',
    readTime: '8 min read',
    category: 'ENGINEERING',
    content: `Browsey started as a side project and grew into something much larger. In this post, we pull back the curtain on our stack: React on the frontend, a custom Node.js API backend, Supabase for auth and storage, and a sharp editorial design system inspired by print magazines. We share the tradeoffs we made, the features we cut, and why we believe sharp corners say more than rounded ones.`,
  },
  {
    slug: 'why-every-creator-needs-a-portfolio',
    title: 'Why Every Creator Needs a Portfolio',
    subtitle: 'Your work deserves a home. Here is why a personal portfolio site still matters in 2026.',
    date: 'July 8, 2026',
    readTime: '4 min read',
    category: 'OPINION',
    content: `Social profiles come and go. Algorithms change overnight. But a portfolio you own is permanent. It's your proof of work, your creative resume, and your public identity rolled into one. Whether you're a developer, designer, writer, or maker — if you create things, you need a place to show them. We break down what makes a great portfolio in 2026 and highlight some of the best we've found on Browsey.`,
  },
  {
    slug: 'weekly-web-finds-vol-1',
    title: 'Weekly Web Finds Vol. 1',
    subtitle: 'Our first roundup of the most interesting websites, tools, and resources we discovered this week.',
    date: 'July 1, 2026',
    readTime: '3 min read',
    category: 'ROUNDUP',
    content: `Every week, we sift through hundreds of submissions and discoveries to surface the best of the web. This is Vol. 1 of our weekly roundup: a mix of beautifully designed portfolios, clever developer tools, niche communities, and delightful experiments. Expect surprises. Expect inspiration. Expect to open way too many tabs.`,
  },
  {
    slug: 'the-rise-of-indie-web',
    title: 'The Rise of the Indie Web',
    subtitle: 'Small teams, solo makers, and the new wave of independent internet culture.',
    date: 'June 24, 2026',
    readTime: '6 min read',
    category: 'CULTURE',
    content: `There's a quiet revolution happening online. Independent makers, solo developers, and small studios are building alternatives to Big Tech's walled gardens. From personal blogs to niche SaaS tools, the indie web is thriving. We explore the movement, profile some of its most interesting builders, and ask what it means for the future of the internet.`,
  },
];

export default function BlogsPage() {
  const [selectedPost, setSelectedPost] = useState(null);

  if (selectedPost) {
    const post = BLOG_POSTS.find(p => p.slug === selectedPost);
    return (
      <div className="page-shell blog-page">
        <button
          onClick={() => setSelectedPost(null)}
          style={{
            background: 'none', border: 'none', color: 'var(--muted)',
            fontSize: 12.5, cursor: 'pointer', padding: 0, marginBottom: 24,
            display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 500,
          }}
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M10 3L5 8l5 5"/></svg>
          Back to all posts
        </button>

        <article className="blog-article">
          <div className="blog-article-meta">
            <span className="blog-category-tag">{post.category}</span>
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>{post.date}</span>
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>{post.readTime}</span>
          </div>
          <h1 style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(28px, 5vw, 42px)', fontWeight: 400, color: 'var(--ink)', margin: '12px 0 10px', lineHeight: 1.15, letterSpacing: '-1px' }}>
            {post.title}
          </h1>
          <p style={{ fontSize: 15, color: 'var(--muted)', lineHeight: 1.55, margin: '0 0 28px', maxWidth: 620 }}>
            {post.subtitle}
          </p>
          <div style={{ width: '100%', height: 1, background: '#282828', marginBottom: 28 }} />
          <div style={{ fontSize: 15, color: 'var(--ink)', lineHeight: 1.75, maxWidth: 660 }}>
            {post.content}
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="page-shell blog-page">
      <div className="page-header centered">
        <div><span className="section-kicker">JOURNAL</span><h1>The Browsey <em>Blog.</em></h1></div>
        <p>Thoughts on curation, design, the indie web, and building for the internet.</p>
      </div>

      <div className="blog-grid">
        {/* FEATURED POST — first post gets a large card */}
        <div
          className="blog-card blog-card-featured"
          onClick={() => setSelectedPost(BLOG_POSTS[0].slug)}
        >
          <div className="blog-card-inner">
            <div className="blog-card-meta">
              <span className="blog-category-tag">{BLOG_POSTS[0].category}</span>
              <span>{BLOG_POSTS[0].date}</span>
            </div>
            <h2 className="blog-card-title">{BLOG_POSTS[0].title}</h2>
            <p className="blog-card-subtitle">{BLOG_POSTS[0].subtitle}</p>
            <div className="blog-card-readmore">
              Read article <Arrow size={13} />
            </div>
          </div>
        </div>

        {/* REST OF THE POSTS — compact cards */}
        {BLOG_POSTS.slice(1).map(post => (
          <div
            key={post.slug}
            className="blog-card"
            onClick={() => setSelectedPost(post.slug)}
          >
            <div className="blog-card-inner">
              <div className="blog-card-meta">
                <span className="blog-category-tag">{post.category}</span>
                <span>{post.readTime}</span>
              </div>
              <h3 className="blog-card-title">{post.title}</h3>
              <p className="blog-card-subtitle">{post.subtitle}</p>
              <div className="blog-card-footer">
                <span>{post.date}</span>
                <span className="blog-card-readmore">Read <Arrow size={12} /></span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
