import '@mantine/core/styles.css';
import './global.css';
import {
  ColorSchemeScript,
  MantineProvider,
  mantineHtmlProps,
} from '@mantine/core';

import type { Metadata, Viewport } from 'next';

export const metadata: Metadata = {
  title: 'Welcome to すいません',
  description: 'Hiragana be my friend',
  applicationName: 'すいません',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'すいません',
  },
};

export const viewport: Viewport = {
  themeColor: '#ffffff',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html {...mantineHtmlProps}>
      <head>
        <ColorSchemeScript />
      </head>
      <body>
        <MantineProvider>{children}</MantineProvider>
      </body>
    </html>
  );
}
