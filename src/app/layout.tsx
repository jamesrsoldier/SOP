import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { ThemeScript } from '@/components/providers/ThemeScript';
import { ThemeProvider } from '@/hooks/useTheme';
import { AppToastProvider } from '@/components/providers/ToastProvider';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'SOPForge — AI-Powered SOP Generator',
  description:
    'Transform brain dumps, recordings, and rough notes into professional Standard Operating Procedures with AI. SOPForge helps teams create, manage, and share SOPs effortlessly.',
  keywords: [
    'SOP',
    'Standard Operating Procedures',
    'AI',
    'documentation',
    'process automation',
    'onboarding',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider>
          <AppToastProvider>{children}</AppToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
