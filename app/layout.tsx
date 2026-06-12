import type { Metadata } from 'next';
import './globals.css';
import AnimatedBackground from '@/components/AnimatedBackground';
import SplashScreen from '@/components/SplashScreen';

export const metadata: Metadata = {
  title: 'DRAVON WEAR | Luxury Streetwear',
  description: 'Premium oversized streetwear crafted for the new generation. Explore DRAVON WEAR collections and place orders via WhatsApp.',
  icons: {
    icon: '/favicon.ico'
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AnimatedBackground />
        {children}
        <SplashScreen />
      </body>
    </html>
  );
}
