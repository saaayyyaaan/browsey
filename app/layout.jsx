import React, { Suspense } from 'react';
import './globals.css';
import ClientProviders from '../src/components/ClientProviders';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';

export const metadata = {
  metadataBase: new URL('https://browsey.space'),
  title: {
    default: 'Browsey — Discover & Curate the Best Websites',
    template: '%s — Browsey',
  },
  description: 'The minimalist platform for discovering, organizing, and showcasing hand-picked websites and design inspiration.',
  keywords: ['website directory', 'design inspiration', 'curated tools', 'web apps', 'curation', 'browsey'],
  authors: [{ name: 'Sayan Maitra' }],
  creator: 'Sayan Maitra',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://browsey.space',
    title: 'Browsey — Discover & Curate the Best Websites',
    description: 'The minimalist platform for discovering, organizing, and showcasing hand-picked websites and design inspiration.',
    siteName: 'Browsey',
    images: [
      {
        url: 'https://browsey.space/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Browsey — Discover & Curate the Best Websites',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Browsey — Discover & Curate the Best Websites',
    description: 'The minimalist platform for discovering, organizing, and showcasing hand-picked websites and design inspiration.',
    images: ['https://browsey.space/og-image.png'],
    creator: '@saaayyyaaan',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
    apple: '/icon.svg',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital,wght@0,400;1,400&family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body suppressHydrationWarning>
        <Suspense fallback={null}>
          <ClientProviders>
            {children}
          </ClientProviders>
        </Suspense>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
