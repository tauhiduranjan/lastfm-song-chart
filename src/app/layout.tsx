import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SongChart — Build your personal song chart',
  description: 'Create a Topster-style chart for your favourite songs. Search any track or import from your Last.fm history.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
