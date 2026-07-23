import type { Metadata } from 'next';

import { AppProviders } from '#/components/providers/AppProviders';

import '#/index.css';

export const metadata: Metadata = {
  title: 'Cogent ATS – Candidate Portal',
  description: 'Cogent ATS career portal',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en' suppressHydrationWarning>
      <body className='min-h-screen antialiased' suppressHydrationWarning>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
