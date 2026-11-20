import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'राष्ट्र मीडिया ERP - सरकारी विज्ञापन ऑटोमेशन एवं RO प्रबंधन',
  description: 'Single-Tenant Advertising Agency ERP for Government & Commercial Work Orders, DAVP Rates, and Release Orders',
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="hi">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
