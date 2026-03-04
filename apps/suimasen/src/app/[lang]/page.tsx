import { Title, Text, Container } from '@mantine/core';
import { Trans } from '@lingui/react/macro';
import { setI18n } from '@lingui/react/server';
import { type Locale } from '@nihongo-gato/i18n';
import { getI18nInstance } from '@/i18n';

export default async function Index({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const i18n = await getI18nInstance(lang);
  setI18n(i18n);

  return (
    <Container size="sm" py="xl">
      <Title order={1}>
        <Trans>Welcome to すいません</Trans>
      </Title>
      <Text mt="md" c="dimmed">
        <Trans>Get started by editing this page.</Trans>
      </Text>
    </Container>
  );
}
