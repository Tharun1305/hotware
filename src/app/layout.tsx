import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { Header } from '@/components/navigation/Header';
import { ComparisonProvider } from '@/context/ComparisonContext';
import { ComparisonTray } from '@/components/compare/ComparisonTray';
import { FloatingBackToTop } from '@/components/navigation/FloatingBackToTop';
import { HotwareOpeningAnimation } from '@/components/ui/HotwareOpeningAnimation';
import { ToastProvider } from '@/components/ui/loading/Toast';
import { CinematicBackground, PageTransition, ScrollProgressBar } from '@/components/animation';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#070709' },
    { media: '(prefers-color-scheme: light)', color: '#f5f5f7' },
  ],
};


const spaceGrotesk = localFont({
  src: './fonts/space-grotesk.woff2',
  variable: '--font-display',
  weight: '500 700',
  display: 'swap',
});

const inter = localFont({
  src: './fonts/inter.woff2',
  variable: '--font-sans',
  weight: '400 700',
  display: 'swap',
});

const jetbrainsMono = localFont({
  src: './fonts/jetbrains-mono.woff2',
  variable: '--font-mono',
  weight: '400 700',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'HOTWARE — Silicon Intelligence & Hardware Discovery Platform',
  description: 'Understand the hardware. Compare the performance. Analyse historical prices. Make the right purchase without guesswork.',
  keywords: ['hotware', 'hardware comparison', 'cpu benchmark', 'gpu tgp comparison', 'laptop specs', 'hardware price history india', 'ai hardware advisor', 'hardware discovery'],
  authors: [{ name: 'HOTWARE Engineering' }],
  metadataBase: new URL('https://hotware.in'),
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
    apple: '/icon.svg',
  },
  manifest: '/manifest.webmanifest',
  openGraph: {
    title: 'HOTWARE — Silicon Intelligence & Hardware Discovery Platform',
    description: 'Hardware decisions, without the guesswork. Grounded specifications, exact laptop TGP, and historical price intelligence.',
    siteName: 'HOTWARE',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" data-theme="dark" suppressHydrationWarning>
      <body className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} font-sans text-base antialiased bg-page text-ink-primary min-h-screen flex flex-col selection:bg-signal-green-dim relative`}>
        <CinematicBackground />
        <ScrollProgressBar />
        <ComparisonProvider>
          <ToastProvider>
            <HotwareOpeningAnimation />
            <Header />
            <main className="flex-1 w-full max-w-full overflow-x-clip pt-[76px] sm:pt-24 pb-24">
              <PageTransition>
                {children}
              </PageTransition>
            </main>
            <ComparisonTray />
            <FloatingBackToTop />
          </ToastProvider>
        </ComparisonProvider>
      </body>
    </html>
  );
}
