import { createGetI18nInstance, type Locale } from '@nihongo-gato/i18n';

export const getI18nInstance = createGetI18nInstance(async (locale: Locale) => {
  const { messages } = await import(`./locales/${locale}/messages.ts`);
  return messages;
});
