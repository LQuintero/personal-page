import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { Inter, Oswald } from "next/font/google";
import siteConfig from '@/client/site.config';
import ThemeToggle from '@/client/components/ThemeToggle';
import { THEME_INIT_SCRIPT } from '@/client/lib/theme';
import '@/client/styles/globals.css';

// Oswald is condensed, so it is kept for headings; running text uses Inter.
const oswald = Oswald({ subsets: ["latin"], variable: "--font-oswald" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL('https://www.lauraq.co'),
  title: siteConfig.metadata.title,
  description: siteConfig.metadata.description,
  manifest: '/site.webmanifest',
  openGraph: {
    images: ['/og-image.png'],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/og-image.png'],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${oswald.variable} ${inter.variable} h-full`} suppressHydrationWarning>
      <body className="font-sans h-full flex flex-col">
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <div className="flex flex-col flex-1 h-full min-h-0 relative">
          <div className="flex-1 relative flex flex-col min-h-0">
            {children}
          </div>
        </div>
        <ThemeToggle />
        <Analytics/>
        <SpeedInsights/>
      </body>
    </html>
  );
}
