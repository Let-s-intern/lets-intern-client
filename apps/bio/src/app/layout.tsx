import type { Metadata, Viewport } from 'next';
import { SERVICE_NAME } from '@/common/brand/Logo';
import './globals.css';

export const metadata: Metadata = {
  title: SERVICE_NAME,
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
