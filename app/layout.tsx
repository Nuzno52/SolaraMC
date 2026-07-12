import type {Metadata} from 'next';
import {Space_Grotesk, JetBrains_Mono, Inter} from 'next/font/google';
import './globals.css';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space',
  weight: ['300', '400', '500', '600', '700'],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['400', '500', '700'],
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['300', '400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'Solara — Космический Minecraft-Сервер',
  description: 'Покорите неизведанный космос на Minecraft-сервере Solara с гравитационными аномалиями, уникальными космическими кораблями и пролётом сквозь чёрные дыры.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="ru" className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} ${inter.variable}`}>
      <body suppressHydrationWarning className="bg-[#050308] text-[#cfe0f5] font-sans antialiased overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
