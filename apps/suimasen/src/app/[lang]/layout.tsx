import type { Metadata } from 'next';
import { setI18n } from '@lingui/react/server';
import { LinguiClientProvider, LOCALES, type Locale } from '@nihongo-gato/i18n';
import { getI18nInstance } from '@/i18n';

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

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const i18n = await getI18nInstance(lang);
  setI18n(i18n);

  return (
    <LinguiClientProvider
      initialLocale={lang}
      initialMessages={i18n.messages}
    >
      {children}
    </LinguiClientProvider>
  );
}
