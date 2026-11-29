import type { Metadata, Viewport } from 'next'
import './globals.css'
import { Analytics } from '@vercel/analytics/next'
import { GoogleAnalytics } from '@next/third-parties/google'
import { Geist, Permanent_Marker } from 'next/font/google'

import { cn } from '@/lib/utils'
import { getSiteSettings } from '@/lib/site-settings'
import { SITE_URL } from '@/lib/site-url'

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' })
// Hand-lettered display face — the no-avatar initials tag (and a candidate for
// display headings). One weight only, and it's a small surface, so cheap.
const permanentMarker = Permanent_Marker({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-permanent-marker',
})

/**
 * Tints the mobile browser chrome and the installed-app splash in the site's
 * near-black — so the frame around the page matches the page.
 */
export const viewport: Viewport = {
  themeColor: '#030303',
}

/**
 * Metadata is generated rather than static so the title and description come
 * from Sanity — AGENTS.md §2 counts SEO copy as editor-managed.
 *
 * `metadataBase` resolves the file-convention OG/icons to absolute ndriot.com
 * URLs (crawlers fetch them from their own servers, so relative paths break);
 * the Apple tags make an iOS home-screen launch behave like an app.
 */
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  const shortName = settings.siteTitle.split(':')[0].trim()

  return {
    metadataBase: new URL(SITE_URL),
    applicationName: shortName,
    title: settings.siteTitle,
    description: settings.siteDescription,
    appleWebApp: { capable: true, title: shortName, statusBarStyle: 'black' },
    openGraph: {
      title: settings.siteTitle,
      description: settings.siteDescription,
      siteName: shortName,
      url: SITE_URL,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: settings.siteTitle,
      description: settings.siteDescription,
    },
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // GA4 loads only when a measurement id is configured, so local/preview builds
  // without it never send. Set NEXT_PUBLIC_GA_ID in Vercel (and .env.local to
  // test). The privacy page gates its GA disclosure on the same var, so policy
  // and behavior turn on together. Keep Google Signals/ads features OFF in the
  // GA admin — the policy promises no advertising/cross-site cookies.
  const gaId = process.env.NEXT_PUBLIC_GA_ID

  return (
    <html lang="en" className={cn('font-sans', geist.variable, permanentMarker.variable)}>
      <body className="min-h-screen antialiased">
        {children}
        {/* Vercel Analytics — cookieless, aggregate traffic, no per-user tracking. */}
        <Analytics />
        {gaId ? <GoogleAnalytics gaId={gaId} /> : null}
      </body>
    </html>
  )
}
