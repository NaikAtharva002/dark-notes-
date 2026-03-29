import type { Metadata } from 'next';
import { JetBrains_Mono } from 'next/font/google';
import './globals.css';

const jetbrainsMono = JetBrains_Mono({ 
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
});

export const metadata: Metadata = {
  title: '> DarkNotes_',
  description: 'A terminal-style hacker lecture notes organizer.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${jetbrainsMono.variable} font-mono bg-background text-foreground min-h-screen selection:bg-neon-green selection:text-black`}>
        {/* CRT Scanline Overlay */}
        <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.03] 
            bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] 
            bg-[length:100%_4px,3px_100%] mix-blend-screen" />
            
        {children}
      </body>
    </html>
  );
}
