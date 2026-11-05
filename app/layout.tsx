import type { Metadata } from 'next';
import { Big_Shoulders_Display, DM_Sans } from 'next/font/google';
import './globals.css';
import AnimatedBackground from '@/components/AnimatedBackground';

const bigShoulders = Big_Shoulders_Display({
  subsets: ['latin'],
  weight: ['700', '800', '900'],
  variable: '--font-big-shoulders',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'DRAVON WEAR | Own Every Moment',
  description: 'Premium oversized streetwear crafted for the new generation. Heavyweight 240 GSM pure combed cotton. Explore DRAVON WEAR collections.',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bigShoulders.variable} ${dmSans.variable}`}>
      <body className="bg-[#0c0d10] text-[#f2f1ed]">
        <AnimatedBackground />
        {children}
      </body>
    </html>
  );
}
