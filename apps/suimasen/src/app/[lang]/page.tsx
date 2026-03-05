'use client';

import Link from 'next/link';
import { Container, Title, Stack, Paper, Text, Group } from '@mantine/core';
import { Trans } from '@lingui/react/macro';

export default function Index() {
  return (
    <Container size="xs" py="xl">
      <Stack gap="lg">
        <Title order={2}>すいません</Title>
        <Paper
          component={Link}
          href="hiragana"
          withBorder
          p="lg"
          radius="md"
          style={{ cursor: 'pointer', color: 'inherit' }}
        >
          <Group>
            <Text fz={40} fw={700} lh={1} c="dark">
              あ
            </Text>
            <div>
              <Text fw={500}><Trans>Hiragana</Trans></Text>
              <Text size="sm" c="dimmed">
                <Trans>Practice hiragana characters</Trans>
              </Text>
            </div>
          </Group>
        </Paper>
        <Paper
          component={Link}
          href="katakana"
          withBorder
          p="lg"
          radius="md"
          style={{ cursor: 'pointer', color: 'inherit' }}
        >
          <Group>
            <Text fz={40} fw={700} lh={1} c="dark">
              ア
            </Text>
            <div>
              <Text fw={500}><Trans>Katakana</Trans></Text>
              <Text size="sm" c="dimmed">
                <Trans>Practice katakana characters</Trans>
              </Text>
            </div>
          </Group>
        </Paper>
      </Stack>
    </Container>
  );
}
