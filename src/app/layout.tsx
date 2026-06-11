import type { Metadata, Viewport } from 'next';
import './globals.css';

const TITLE = 'MyCupWinner — FIFA World Cup 26 Predictor';
const DESCRIPTION =
  'MyCupWinner: predict the entire FIFA World Cup 2026 — 48 teams, 12 groups, all the way from the group stage to the Final. Pick winners and share your bracket.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  applicationName: TITLE,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: 'website',
    siteName: TITLE,
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
