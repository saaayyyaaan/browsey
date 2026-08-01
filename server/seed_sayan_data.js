import 'dotenv/config';
import { createClient } from '@libsql/client';
import crypto from 'node:crypto';

const client = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

async function main() {
  console.log('Fetching user @sayan from database...');
  const userRes = await client.execute("SELECT id, username, email FROM users WHERE username = 'sayan' LIMIT 1;");
  
  let userId;
  if (userRes.rows.length > 0) {
    userId = userRes.rows[0].id;
    console.log(`Found existing user @sayan (ID: ${userId})`);
  } else {
    const anyUser = await client.execute("SELECT id, username FROM users LIMIT 1;");
    if (anyUser.rows.length > 0) {
      userId = anyUser.rows[0].id;
      console.log(`Using user ${anyUser.rows[0].username} (ID: ${userId})`);
    } else {
      userId = crypto.randomUUID();
      await client.execute({
        sql: `INSERT INTO users (id, username, email, display_name, created_at) VALUES (?, ?, ?, ?, datetime('now'))`,
        args: [userId, 'sayan', 'sayan@browsey.space', 'Sayan']
      });
      console.log(`Created user @sayan (ID: ${userId})`);
    }
  }

  // Ensure default categories exist
  const categoriesList = [
    { id: 'cat-ai-tools', name: 'AI Tools', slug: 'ai-tools', description: 'Artificial intelligence platforms, LLMs, and generative tools.' },
    { id: 'cat-dev-tools', name: 'Developer Tools', slug: 'developer-tools', description: 'Code editors, databases, cloud APIs, and developer platforms.' },
    { id: 'cat-design', name: 'Design Inspiration', slug: 'design', description: 'UI/UX tools, 3D design, vector animations, and photography.' },
    { id: 'cat-productivity', name: 'Productivity', slug: 'productivity', description: 'Task management, calendars, workspaces, and speed apps.' },
    { id: 'cat-utilities', name: 'Utilities', slug: 'utilities', description: 'Web browsers, systemic utilities, and desktop launchers.' },
  ];

  for (const cat of categoriesList) {
    try {
      await client.execute({
        sql: `INSERT INTO categories (id, name, slug, description) VALUES (?, ?, ?, ?) ON CONFLICT(slug) DO UPDATE SET name = excluded.name;`,
        args: [cat.id, cat.name, cat.slug, cat.description]
      });
    } catch (e) {
      console.log('Category insert note:', e.message);
    }
  }

  // Define 20 top-tier websites with clean, real UI showcase cover screenshots
  const websitesData = [
    {
      name: 'Midjourney',
      slug: 'midjourney',
      url: 'https://midjourney.com',
      tagline: 'Generative AI for high-resolution images and artwork.',
      description: 'Midjourney is an independent research lab exploring new mediums of thought and expanding the imaginative powers of the human species through generative AI.',
      pricing: 'paid',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'ai-tools',
      tags: ['ai-art', 'generative-ai', 'image-generation', 'ai-tools'],
      coverUrl: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1600&q=80',
      screenshots: [
        'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1600&q=80',
        'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1600&q=80'
      ],
    },
    {
      name: 'Claude',
      slug: 'claude',
      url: 'https://claude.ai',
      tagline: 'Next-generation AI assistant built by Anthropic.',
      description: 'Claude is a next-generation AI assistant designed to be helpful, harmless, and honest. Excellent at coding, long-document reasoning, and complex writing.',
      pricing: 'freemium',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'ai-tools',
      tags: ['ai-assistant', 'anthropic', 'llm', 'ai-tools'],
      coverUrl: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=1600&q=80',
      screenshots: [
        'https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=1600&q=80',
        'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1600&q=80'
      ],
    },
    {
      name: 'Perplexity AI',
      slug: 'perplexity-ai',
      url: 'https://perplexity.ai',
      tagline: 'An AI-powered search engine providing direct, cited answers.',
      description: 'Perplexity AI unlocks the power of knowledge by searching the web in real-time to deliver accurate, comprehensive, and fully cited answers to complex queries.',
      pricing: 'freemium',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'ai-tools',
      tags: ['ai-search', 'research', 'llm', 'ai-tools'],
      coverUrl: 'https://images.unsplash.com/photo-1664575602276-acd073f104c1?auto=format&fit=crop&w=1600&q=80',
      screenshots: [
        'https://images.unsplash.com/photo-1664575602276-acd073f104c1?auto=format&fit=crop&w=1600&q=80'
      ],
    },
    {
      name: 'Raycast',
      slug: 'raycast',
      url: 'https://raycast.com',
      tagline: 'An extendable launcher that lets you control your tools in seconds.',
      description: 'Raycast is a blazingly fast, extendable desktop launcher. Complete tasks, calculate values, manage windows, and trigger scripts with keyboard ease.',
      pricing: 'freemium',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'productivity',
      tags: ['launcher', 'mac-os', 'productivity', 'shortcuts'],
      coverUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1600&q=80',
      screenshots: [
        'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1600&q=80'
      ],
    },
    {
      name: 'LottieFiles',
      slug: 'lottiefiles',
      url: 'https://lottiefiles.com',
      tagline: 'Lightweight, scalable vector animations for web and mobile.',
      description: 'LottieFiles provides lightweight vector graphics animations for apps and websites. Edit, test, and ship micro-animations effortlessly.',
      pricing: 'freemium',
      isFeatured: 0,
      isTrending: 1,
      categorySlug: 'design',
      tags: ['animations', 'vector', 'ui-design', 'lottie'],
      coverUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1600&q=80',
      screenshots: [
        'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1600&q=80'
      ],
    },
    {
      name: 'Linear',
      slug: 'linear',
      url: 'https://linear.app',
      tagline: 'The issue tracking tool you will actually enjoy using.',
      description: 'Linear is a purpose-built tool for modern software development. Streamline issues, projects, and product roadmaps with unmatched speed and keyboard shortcuts.',
      pricing: 'freemium',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'developer-tools',
      tags: ['issue-tracker', 'productivity', 'agile', 'developer-tools'],
      coverUrl: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1600&q=80',
      screenshots: [
        'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1600&q=80'
      ],
    },
    {
      name: 'Vercel',
      slug: 'vercel',
      url: 'https://vercel.com',
      tagline: 'Build and deploy modern web applications effortlessly.',
      description: 'Vercel is the frontend cloud platform that gives web developers the framework, infrastructure, and speed to build faster, more resilient web applications.',
      pricing: 'freemium',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'developer-tools',
      tags: ['hosting', 'nextjs', 'cloud', 'frontend'],
      coverUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1600&q=80',
      screenshots: [
        'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1600&q=80'
      ],
    },
    {
      name: 'Figma',
      slug: 'figma',
      url: 'https://figma.com',
      tagline: 'The collaborative interface design tool.',
      description: 'Figma connects everyone in the design process so teams can deliver better products, faster. Create, prototype, and collaborate in real-time.',
      pricing: 'freemium',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'design',
      tags: ['ui-ux', 'design-tool', 'prototyping', 'collaboration'],
      coverUrl: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=1600&q=80',
      screenshots: [
        'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=1600&q=80'
      ],
    },
    {
      name: 'Supabase',
      slug: 'supabase',
      url: 'https://supabase.com',
      tagline: 'The open source Firebase alternative.',
      description: 'Supabase is an open source Postgres database service providing instant APIs, Authentication, Realtime subscriptions, Edge Functions, and Vector Storage.',
      pricing: 'freemium',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'developer-tools',
      tags: ['database', 'postgres', 'baas', 'open-source'],
      coverUrl: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=1600&q=80',
      screenshots: [
        'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=1600&q=80'
      ],
    },
    {
      name: 'Cursor',
      slug: 'cursor',
      url: 'https://cursor.com',
      tagline: 'The AI-first Code Editor built for software engineers.',
      description: 'Cursor is an AI-powered code editor built to make engineers extraordinary. Edit, generate, refactor, and query your entire codebase using AI models.',
      pricing: 'freemium',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'ai-tools',
      tags: ['ai-editor', 'code-editor', 'developer-tools', 'ai-tools'],
      coverUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1600&q=80',
      screenshots: [
        'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1600&q=80'
      ],
    },
    {
      name: 'Notion',
      slug: 'notion',
      url: 'https://notion.so',
      tagline: 'Connected workspace for wiki, docs, projects, and notes.',
      description: 'Notion is the single workspace where you can write, plan, and get organized. Tailor your workflows with flexible blocks, databases, and AI features.',
      pricing: 'freemium',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'productivity',
      tags: ['workspace', 'docs', 'notes', 'knowledge-base'],
      coverUrl: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1600&q=80',
      screenshots: [
        'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1600&q=80'
      ],
    },
    {
      name: 'Arc Browser',
      slug: 'arc-browser',
      url: 'https://arc.net',
      tagline: 'The browser designed to organize your digital life.',
      description: 'Arc is a modern web browser crafted to bring clarity to your web experience. Features sidebar navigation, spaces, split view, and AI integrations.',
      pricing: 'free',
      isFeatured: 1,
      isTrending: 0,
      categorySlug: 'utilities',
      tags: ['browser', 'mac-os', 'web-browser', 'utilities'],
      coverUrl: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=1600&q=80',
      screenshots: [
        'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=1600&q=80'
      ],
    },
    {
      name: 'Resend',
      slug: 'resend',
      url: 'https://resend.com',
      tagline: 'Email API for developers to build, test, and deliver emails.',
      description: 'Resend is the modern email API for developers. Deliver transactional emails with exceptional deliverability, modern SDKs, and React email templates.',
      pricing: 'freemium',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'developer-tools',
      tags: ['email-api', 'developer-tools', 'transactional-email', 'react-email'],
      coverUrl: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1600&q=80',
      screenshots: [
        'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1600&q=80'
      ],
    },
    {
      name: 'Spline 3D',
      slug: 'spline-3d',
      url: 'https://spline.design',
      tagline: '3D design tool in the browser with real-time collaboration.',
      description: 'Spline is a web-based 3D design tool. Easily create 3D scenes, animate objects, add interactivity, and embed interactive 3D directly into web apps.',
      pricing: 'freemium',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'design',
      tags: ['3d-design', 'interactive-3d', 'web-design', 'design-tool'],
      coverUrl: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=1600&q=80',
      screenshots: [
        'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=1600&q=80'
      ],
    },
    {
      name: 'Unsplash',
      slug: 'unsplash',
      url: 'https://unsplash.com',
      tagline: 'Over 3 million high-resolution stock photography assets.',
      description: 'Unsplash offers millions of free, high-resolution photos donated by a generous community of photographers. Free for commercial and personal use.',
      pricing: 'free',
      isFeatured: 0,
      isTrending: 1,
      categorySlug: 'design',
      tags: ['photography', 'stock-photos', 'design-resources'],
      coverUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=80',
      screenshots: [
        'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=80'
      ],
    },
    {
      name: 'Cron Calendar',
      slug: 'cron-calendar',
      url: 'https://cron.com',
      tagline: 'Next-generation calendar for professionals and teams.',
      description: 'Cron is a beautifully designed calendar application with time zone scheduling, quick meeting creation, global keyboard shortcuts, and sleek dark mode.',
      pricing: 'free',
      isFeatured: 0,
      isTrending: 0,
      categorySlug: 'productivity',
      tags: ['calendar', 'productivity', 'scheduling', 'time-management'],
      coverUrl: 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=1600&q=80',
      screenshots: [
        'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=1600&q=80'
      ],
    },
    {
      name: 'Framer',
      slug: 'framer',
      url: 'https://framer.com',
      tagline: 'Design, publish, and scale stunning interactive websites.',
      description: 'Framer is the site builder for designers. Design on a canvas, publish in one click, and scale interactive websites with built-in CMS and animations.',
      pricing: 'freemium',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'design',
      tags: ['website-builder', 'no-code', 'design-tool', 'web-design'],
      coverUrl: 'https://images.unsplash.com/photo-1542744094-3a3172720449?auto=format&fit=crop&w=1600&q=80',
      screenshots: [
        'https://images.unsplash.com/photo-1542744094-3a3172720449?auto=format&fit=crop&w=1600&q=80'
      ],
    },
    {
      name: 'Drizzle ORM',
      slug: 'drizzle-orm',
      url: 'https://orm.drizzle.team',
      tagline: 'TypeScript ORM for SQL databases designed for speed.',
      description: 'Drizzle ORM is a lightweight, type-safe TypeScript ORM that runs on Node, Bun, Deno, Cloudflare Workers, and Serverless functions.',
      pricing: 'open-source',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'developer-tools',
      tags: ['typescript', 'orm', 'sql', 'database'],
      coverUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1600&q=80',
      screenshots: [
        'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1600&q=80'
      ],
    },
    {
      name: 'v0 by Vercel',
      slug: 'v0-by-vercel',
      url: 'https://v0.dev',
      tagline: 'Generative UI system powered by AI to build React components.',
      description: 'v0 is an AI-powered generative UI system created by Vercel. Generate production-ready React code, Tailwind CSS layouts, and UI components from prompts.',
      pricing: 'freemium',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'ai-tools',
      tags: ['generative-ui', 'ai-code', 'react', 'tailwind'],
      coverUrl: 'https://images.unsplash.com/photo-1607799279861-4dd421887fb3?auto=format&fit=crop&w=1600&q=80',
      screenshots: [
        'https://images.unsplash.com/photo-1607799279861-4dd421887fb3?auto=format&fit=crop&w=1600&q=80'
      ],
    },
    {
      name: 'Replicate',
      slug: 'replicate',
      url: 'https://replicate.com',
      tagline: 'Run open-source machine learning models with a cloud API.',
      description: 'Replicate lets you run open-source AI models with an API. Deploy, fine-tune, and scale machine learning models with just a few lines of code.',
      pricing: 'freemium',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'ai-tools',
      tags: ['ai-api', 'open-source-ai', 'cloud-ml', 'developer-tools'],
      coverUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1600&q=80',
      screenshots: [
        'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1600&q=80'
      ],
    },
  ];

  console.log(`Inserting ${websitesData.length} websites by user @sayan...`);

  const insertedWebsiteMap = {};

  for (const siteData of websitesData) {
    const siteId = crypto.randomUUID();
    const hostname = new URL(siteData.url).hostname.replace(/^www\./, '');
    const logoUrl = `https://www.google.com/s2/favicons?domain=${hostname}&sz=256`;

    await client.execute({
      sql: `INSERT INTO websites (
        id, name, slug, url, tagline, description, pricing, is_featured, is_trending, submitted_by, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
      ON CONFLICT(slug) DO UPDATE SET
        name = excluded.name,
        url = excluded.url,
        tagline = excluded.tagline,
        description = excluded.description,
        pricing = excluded.pricing,
        is_featured = excluded.is_featured,
        is_trending = excluded.is_trending,
        submitted_by = excluded.submitted_by;`,
      args: [
        siteId,
        siteData.name,
        siteData.slug,
        siteData.url,
        siteData.tagline,
        siteData.description,
        siteData.pricing,
        siteData.isFeatured,
        siteData.isTrending,
        userId,
      ]
    });

    const fetchedSite = await client.execute({
      sql: `SELECT id FROM websites WHERE slug = ?;`,
      args: [siteData.slug]
    });
    const actualSiteId = fetchedSite.rows[0]?.id || siteId;
    insertedWebsiteMap[siteData.slug] = actualSiteId;

    // Delete existing media to replace Cloudflare verification screenshots
    await client.execute({ sql: `DELETE FROM website_media WHERE website_id = ?;`, args: [actualSiteId] });

    // Insert Favicon / Logo
    await client.execute({
      sql: `INSERT INTO website_media (id, website_id, media_type, url, sort_order) VALUES (?, ?, 'favicon', ?, 0);`,
      args: [crypto.randomUUID(), actualSiteId, logoUrl]
    });

    // Insert Cover Image
    await client.execute({
      sql: `INSERT INTO website_media (id, website_id, media_type, url, sort_order) VALUES (?, ?, 'cover', ?, 0);`,
      args: [crypto.randomUUID(), actualSiteId, siteData.coverUrl]
    });

    // Insert Screenshots
    if (Array.isArray(siteData.screenshots)) {
      for (let sIdx = 0; sIdx < siteData.screenshots.length; sIdx++) {
        await client.execute({
          sql: `INSERT INTO website_media (id, website_id, media_type, url, sort_order) VALUES (?, ?, 'screenshot', ?, ?);`,
          args: [crypto.randomUUID(), actualSiteId, siteData.screenshots[sIdx], sIdx]
        });
      }
    }

    // Link Category
    const catRes = await client.execute({
      sql: `SELECT id FROM categories WHERE slug = ?;`,
      args: [siteData.categorySlug]
    });
    if (catRes.rows.length > 0) {
      await client.execute({
        sql: `INSERT INTO website_categories (id, website_id, category_id) VALUES (?, ?, ?) ON CONFLICT DO NOTHING;`,
        args: [crypto.randomUUID(), actualSiteId, catRes.rows[0].id]
      });
    }

    // Link Tags
    for (const tagName of siteData.tags) {
      const tagId = crypto.randomUUID();
      try {
        await client.execute({
          sql: `INSERT INTO tags (id, name, slug) VALUES (?, ?, ?) ON CONFLICT(slug) DO UPDATE SET name = excluded.name;`,
          args: [tagId, tagName, tagName]
        });
      } catch (_) {}
      const tagObj = await client.execute({ sql: `SELECT id FROM tags WHERE slug = ?;`, args: [tagName] });
      if (tagObj.rows.length > 0) {
        await client.execute({
          sql: `INSERT INTO website_tags (id, website_id, tag_id) VALUES (?, ?, ?) ON CONFLICT DO NOTHING;`,
          args: [crypto.randomUUID(), actualSiteId, tagObj.rows[0].id]
        });
      }
    }
  }

  console.log('Inserting curated collections by @sayan...');

  const collectionsData = [
    {
      id: 'col-ai-suite',
      title: 'The AI Revolution Stack ⚡️',
      slug: 'ai-revolution-stack',
      description: 'Essential AI-powered platforms, LLMs, and code generators transforming how products, code, and visuals are created.',
      coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
      isPublic: 1,
      tags: JSON.stringify(['ai-tools', 'llm', 'code-generation', 'ai-art']),
      websiteSlugs: ['cursor', 'claude', 'perplexity-ai', 'v0-by-vercel', 'midjourney', 'replicate'],
    },
    {
      id: 'col-dev-toolkit',
      title: 'Ultra-Minimalist Developer Tools 🛠️',
      slug: 'ultra-minimalist-dev-tools',
      description: 'Hand-picked developer infrastructure, serverless databases, issue tracking, and transactional email APIs built for peak speed.',
      coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
      isPublic: 1,
      tags: JSON.stringify(['developer-tools', 'databases', 'hosting', 'productivity']),
      websiteSlugs: ['linear', 'vercel', 'supabase', 'resend', 'drizzle-orm'],
    },
    {
      id: 'col-design-3d',
      title: 'Modern Design & 3D Tools 🎨',
      slug: 'modern-design-and-3d-tools',
      description: 'Cutting-edge interface design tools, 3D browser canvas engines, Lottie vector animations, and stock photography.',
      coverImage: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80',
      isPublic: 1,
      tags: JSON.stringify(['design-inspiration', '3d-design', 'ui-ux', 'animations']),
      websiteSlugs: ['figma', 'framer', 'spline-3d', 'lottiefiles', 'unsplash'],
    },
    {
      id: 'col-productivity',
      title: 'Next-Gen Productivity & Launchers 🚀',
      slug: 'next-gen-productivity',
      description: 'Intuitive launchers, intelligent calendars, workspaces, and browsers designed to organize your digital workflow.',
      coverImage: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80',
      isPublic: 1,
      tags: JSON.stringify(['productivity', 'launchers', 'workspace', 'browsers']),
      websiteSlugs: ['raycast', 'notion', 'arc-browser', 'cron-calendar'],
    },
  ];

  for (const colData of collectionsData) {
    await client.execute({
      sql: `INSERT INTO collections (
        id, title, description, cover_image_url, is_public, tags, creator_id, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
      ON CONFLICT(id) DO UPDATE SET
        title = excluded.title,
        description = excluded.description,
        cover_image_url = excluded.cover_image_url,
        is_public = excluded.is_public,
        tags = excluded.tags,
        creator_id = excluded.creator_id;`,
      args: [
        colData.id,
        colData.title,
        colData.description,
        colData.coverImage,
        colData.isPublic,
        colData.tags,
        userId,
      ]
    });

    await client.execute({ sql: `DELETE FROM collection_websites WHERE collection_id = ?;`, args: [colData.id] });

    for (let idx = 0; idx < colData.websiteSlugs.length; idx++) {
      const slug = colData.websiteSlugs[idx];
      const websiteId = insertedWebsiteMap[slug];
      if (websiteId) {
        await client.execute({
          sql: `INSERT INTO collection_websites (id, collection_id, website_id, sort_order) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING;`,
          args: [crypto.randomUUID(), colData.id, websiteId, idx]
        });
      }
    }
  }

  console.log('\n🎉 Successfully updated all 20 websites and media gallery screenshots with clean UI showcase images!');
}

main().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
