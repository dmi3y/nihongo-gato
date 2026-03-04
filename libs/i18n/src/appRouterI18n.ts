import { type I18n, type Messages, setupI18n } from '@lingui/core';

export const LOCALES = ['en', 'ja', 'ru'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

export type MessageLoader = (locale: Locale) => Promise<Messages>;

const i18nInstances: Record<string, I18n> = {};

export function createGetI18nInstance(loadMessages: MessageLoader) {
  return async function getI18nInstance(locale: Locale): Promise<I18n> {
    if (!i18nInstances[locale]) {
      const messages = await loadMessages(locale);
      const i18n = setupI18n({
        locale,
        messages: { [locale]: messages },
      });
      i18nInstances[locale] = i18n;
    }
    return i18nInstances[locale];
  };
}
