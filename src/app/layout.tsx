import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/context/AppContext';
import { LayoutShell } from '@/components/layout/LayoutShell';
import { Toaster } from 'sonner';
import { GroceryAssistantWidget } from '@/components/ai/GroceryAssistantWidget';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Pantrypop – Smart Grocery Marketplace',
  description: 'Fresh groceries, local orchards, and multi-store delivery.',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-white text-slate-900">
        <AppProvider>
          <LayoutShell>{children}
            <GroceryAssistantWidget />
          </LayoutShell>
        </AppProvider>
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}