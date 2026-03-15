'use client';

import { Fragment, useState, useMemo } from 'react';
import {
  Container,
  Title,
  Stack,
  Paper,
  Text,
  Select,
  Box,
} from '@mantine/core';
import { useLingui } from '@lingui/react';
import { msg } from '@lingui/core/macro';
import { HIRAGANA_GOJUON, KATAKANA_GOJUON } from '../kana/data';
import type { KanaRow } from '../kana/data';
import { KitsuneSprite } from '../../../ui/kitsune';

const VOWELS = ['a', 'i', 'u', 'e', 'o'] as const;

function toGridRows(rows: KanaRow[]) {
  return rows.map((row) => ({
    label: row.consonant,
    chars: VOWELS.filter((v) => v in row.chars).map((v) => {
      const entry = row.chars[v];
      return [v, entry] as [string, [string, string]];
    }),
  }));
}

const GOJUON_MAP = {
  hiragana: toGridRows(HIRAGANA_GOJUON),
  katakana: toGridRows(KATAKANA_GOJUON),
};

export default function Index() {
  const { i18n } = useLingui();
  const [script, setScript] = useState<'hiragana' | 'katakana'>('hiragana');
  const gojuon = useMemo(() => GOJUON_MAP[script], [script]);
  return (
    <Container size="xs" py="xl">
      <Stack gap="lg">
        <Title order={2}>すいません</Title>
        <Box mx="auto">
          <KitsuneSprite state="nod" size={160} />
        </Box>
        <Select
          placeholder={i18n._(msg`Select a script`)}
          data={[
            { value: 'hiragana', label: i18n._(msg`Hiragana`) },
            { value: 'katakana', label: i18n._(msg`Katakana`) },
          ]}
          value={script}
          onChange={(v) => v && setScript(v as 'hiragana' | 'katakana')}
          allowDeselect={false}
        />
        <Box
          display="grid"
          style={{
            gridTemplateColumns: '[a] 1fr [i] 1fr [u] 1fr [e] 1fr [o] 1fr',
            gap: '0.5rem',
            textAlign: 'center',
          }}
        >
          {gojuon.map((row, i) => (
            <Fragment key={i}>
              {VOWELS.map((v) => {
                const entry = row.chars.find(([col]) => col === v);
                if (!entry) {
                  return (
                    <Paper
                      key={`${i}-${v}`}
                      p="md"
                      style={{ gridColumn: v }}
                      withBorder
                    />
                  );
                }
                const [col, [char, romaji]] = entry;
                return (
                  <Paper
                    key={char}
                    withBorder
                    p="md"
                    style={{ gridColumn: col }}
                  >
                    <Text size="xl" fw={800}>
                      {char}
                    </Text>
                    <Text size="sm" c="dimmed">
                      {romaji}
                    </Text>
                  </Paper>
                );
              })}
            </Fragment>
          ))}
        </Box>
      </Stack>
    </Container>
  );
}
