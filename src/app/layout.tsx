import React from 'react';
import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import '@/styles/index.css';
import { AuthProvider } from '@/contexts/AuthContext';

const inter = Inter({ subsets: ['latin'] });

export const viewport: Viewport = {
  themeColor: '#10b981',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  title: 'PestGuard Compliance AI',
  description: 'AI-powered pest control compliance and treatment record management',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'PestGuard',
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: '/64x64.png', sizes: '64x64', type: 'image/png' },
      { url: '/96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/128x128.png', sizes: '128x128', type: 'image/png' },
      { url: '/192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/256x256.png', sizes: '256x256', type: 'image/png' },
      { url: '/384x384.png', sizes: '384x384', type: 'image/png' },
      { url: '/512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/192x192.png', sizes: '192x192', type: 'image/png' },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
</body>
    </html>
  );
}
