import type {Metadata} from 'next';
import {Cinzel, Inter} from 'next/font/google';
import './globals.css'; // Global styles

const cinzel = Cinzel({
  subsets: ['latin'],
  variable: '--font-cinzel',
  weight: ['400', '500', '600', '700', '800'],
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
    <html lang="ru" className={`${cinzel.variable} ${inter.variable}`}>
      <body suppressHydrationWarning className="bg-[#050308] text-[#cfe0f5] font-sans antialiased overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
