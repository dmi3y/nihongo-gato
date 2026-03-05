import type { Metadata } from 'next';
import { msg } from '@lingui/core/macro';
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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const i18n = await getI18nInstance(lang);
  setI18n(i18n);

  return {
    title: i18n._(msg`Hiragana Game`),
    description: i18n._(msg`Practice hiragana characters`),
  };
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
    <LinguiClientProvider initialLocale={lang} initialMessages={i18n.messages}>
      {children}
    </LinguiClientProvider>
  );
}
