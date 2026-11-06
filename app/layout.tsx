import type { Metadata, Viewport } from 'next';
import { Big_Shoulders_Display, DM_Sans } from 'next/font/google';
import './globals.css';
import AnimatedBackground from '@/components/AnimatedBackground';
import PwaRegister from '@/components/PwaRegister';

const bigShoulders = Big_Shoulders_Display({
  subsets: ['latin'],
  variable: '--font-big-shoulders',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#050505',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: 'DRAVON WEAR | Own Every Moment',
  description:
    'DRAVON WEAR is an independent fashion label offering premium streetwear and contemporary fashion collections. Heavyweight 240 GSM pure combed cotton.',
  applicationName: 'Dravon',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '32x32' },
      { url: '/favicon.png', sizes: '32x32', type: 'image/png' },
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
      { url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Dravon',
  },
  formatDetection: {
    telephone: false,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bigShoulders.variable} ${dmSans.variable}`}>
      <body className="bg-[#0c0d10] text-[#f2f1ed]">
        <AnimatedBackground />
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
