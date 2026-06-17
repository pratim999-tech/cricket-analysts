import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import Script from 'next/script'
import { CookieConsent } from "@/components/cricket/cookie-consent"
import './globals.css'

const inter = Inter({ 
  subsets: ["latin"],
  variable: '--font-inter'
});

const jetbrainsMono = JetBrains_Mono({ 
  subsets: ["latin"],
  variable: '--font-jetbrains-mono'
});

export const metadata: Metadata = {
  title: 'CricketPulse - Live Scores, News & Videos',
  description: 'Your ultimate destination for live cricket scores, match schedules, trending news, and exclusive video analysis. Stay updated with IPL, international matches, and more.',
  keywords: ['cricket', 'live scores', 'IPL', 'cricket news', 'match schedule', 'cricket videos'],
}

export const viewport: Viewport = {
  themeColor: '#1a2744',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased bg-background" suppressHydrationWarning>
        {children}
        
        {/* Vercel Analytics */}
        {process.env.NODE_ENV === 'production' && <Analytics />}
        
        {/* Google Analytics Placeholder Hook */}
        {process.env.NODE_ENV === 'production' && (
          <>
            <Script
              strategy="afterInteractive"
              src={`https://www.googletagmanager.com/gtag/js?id=G-PLACEHOLDER`}
            />
            <Script
              id="google-analytics"
              strategy="afterInteractive"
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', 'G-PLACEHOLDER');
                `,
              }}
            />
          </>
        )}

        {/* Google AdSense Placeholder Hook */}
        {process.env.NODE_ENV === 'production' && (
          <Script
            id="google-adsense"
            strategy="afterInteractive"
            src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-PLACEHOLDER"
            crossOrigin="anonymous"
          />
        )}
        <CookieConsent />
      </body>
    </html>
  )
}
