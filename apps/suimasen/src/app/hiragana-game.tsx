'use client';

import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import {
  Container,
  Title,
  Text,
  Button,
  Group,
  Stack,
  Paper,
  Progress,
  Badge,
  Chip,
} from '@mantine/core';

type CharGroup = {
  id: string;
  label: string;
  chars: [string, string][];
};

const CHAR_GROUPS: CharGroup[] = [
  {
    id: 'basic',
    label: '基本 Basic',
    chars: [
      ['あ', 'a'],
      ['い', 'i'],
      ['う', 'u'],
      ['え', 'e'],
      ['お', 'o'],
      ['か', 'ka'],
      ['き', 'ki'],
      ['く', 'ku'],
      ['け', 'ke'],
      ['こ', 'ko'],
      ['さ', 'sa'],
      ['し', 'shi'],
      ['す', 'su'],
      ['せ', 'se'],
      ['そ', 'so'],
      ['た', 'ta'],
      ['ち', 'chi'],
      ['つ', 'tsu'],
      ['て', 'te'],
      ['と', 'to'],
      ['な', 'na'],
      ['に', 'ni'],
      ['ぬ', 'nu'],
      ['ね', 'ne'],
      ['の', 'no'],
      ['は', 'ha'],
      ['ひ', 'hi'],
      ['ふ', 'fu'],
      ['へ', 'he'],
      ['ほ', 'ho'],
      ['ま', 'ma'],
      ['み', 'mi'],
      ['む', 'mu'],
      ['め', 'me'],
      ['も', 'mo'],
      ['や', 'ya'],
      ['ゆ', 'yu'],
      ['よ', 'yo'],
      ['ら', 'ra'],
      ['り', 'ri'],
      ['る', 'ru'],
      ['れ', 're'],
      ['ろ', 'ro'],
      ['わ', 'wa'],
      ['を', 'wo'],
      ['ん', 'n'],
    ],
  },
  {
    id: 'dakuten',
    label: '濁点 Dakuten',
    chars: [
      ['が', 'ga'],
      ['ぎ', 'gi'],
      ['ぐ', 'gu'],
      ['げ', 'ge'],
      ['ご', 'go'],
      ['ざ', 'za'],
      ['じ', 'ji'],
      ['ず', 'zu'],
      ['ぜ', 'ze'],
      ['ぞ', 'zo'],
      ['だ', 'da'],
      ['ぢ', 'di'],
      ['づ', 'du'],
      ['で', 'de'],
      ['ど', 'do'],
      ['ば', 'ba'],
      ['び', 'bi'],
      ['ぶ', 'bu'],
      ['べ', 'be'],
      ['ぼ', 'bo'],
    ],
  },
  {
    id: 'handakuten',
    label: '半濁点 Handakuten',
    chars: [
      ['ぱ', 'pa'],
      ['ぴ', 'pi'],
      ['ぷ', 'pu'],
      ['ぺ', 'pe'],
      ['ぽ', 'po'],
    ],
  },
  {
    id: 'yoon',
    label: '拗音 Yōon',
    chars: [
      ['きゃ', 'kya'],
      ['きゅ', 'kyu'],
      ['きょ', 'kyo'],
      ['しゃ', 'sha'],
      ['しゅ', 'shu'],
      ['しょ', 'sho'],
      ['ちゃ', 'cha'],
      ['ちゅ', 'chu'],
      ['ちょ', 'cho'],
      ['にゃ', 'nya'],
      ['にゅ', 'nyu'],
      ['にょ', 'nyo'],
      ['ひゃ', 'hya'],
      ['ひゅ', 'hyu'],
      ['ひょ', 'hyo'],
      ['みゃ', 'mya'],
      ['みゅ', 'myu'],
      ['みょ', 'myo'],
      ['りゃ', 'rya'],
      ['りゅ', 'ryu'],
      ['りょ', 'ryo'],
      ['ぎゃ', 'gya'],
      ['ぎゅ', 'gyu'],
      ['ぎょ', 'gyo'],
      ['じゃ', 'ja'],
      ['じゅ', 'ju'],
      ['じょ', 'jo'],
      ['びゃ', 'bya'],
      ['びゅ', 'byu'],
      ['びょ', 'byo'],
      ['ぴゃ', 'pya'],
      ['ぴゅ', 'pyu'],
      ['ぴょ', 'pyo'],
    ],
  },
];

const TOTAL_QUESTIONS = 10;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function generateQuestion(pool: [string, string][]): {
  char: string;
  correct: string;
  options: string[];
} {
  const idx = Math.floor(Math.random() * pool.length);
  const [char, correct] = pool[idx];

  const wrong = shuffle(
    pool.filter(([, r]) => r !== correct).map(([, r]) => r),
  ).slice(0, 3);

  const options = shuffle([correct, ...wrong]);
  return { char, correct, options };
}

function getPool(groupIds: string[]): [string, string][] {
  return CHAR_GROUPS.filter((g) => groupIds.includes(g.id)).flatMap(
    (g) => g.chars,
  );
}

type GameState = 'setup' | 'playing' | 'answered' | 'finished';

export default function HiraganaGame() {
  const [activeGroups, setActiveGroups] = useState<string[]>(['basic']);
  const [question, setQuestion] = useState<ReturnType<
    typeof generateQuestion
  > | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [state, setState] = useState<GameState>('setup');

  const pool = useMemo(() => getPool(activeGroups), [activeGroups]);

  const jaVoice = useRef<SpeechSynthesisVoice | null>(null);

  useEffect(() => {
    if (!window.speechSynthesis) return;
    function pickVoice() {
      const voices = speechSynthesis.getVoices();
      jaVoice.current =
        voices.find((v) => v.lang === 'ja-JP') ??
        voices.find((v) => v.lang.startsWith('ja')) ??
        null;
    }
    pickVoice();
    speechSynthesis.addEventListener('voiceschanged', pickVoice);
    return () =>
      speechSynthesis.removeEventListener('voiceschanged', pickVoice);
  }, []);

  const speak = useCallback((text: string) => {
    if (!window.speechSynthesis) return;
    speechSynthesis.cancel();
    speechSynthesis.resume();
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = 'ja-JP';
    if (jaVoice.current) utt.voice = jaVoice.current;
    speechSynthesis.speak(utt);
  }, []);

  const toggleGroup = useCallback((id: string) => {
    setActiveGroups((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev;
        return prev.filter((g) => g !== id);
      }
      return [...prev, id];
    });
  }, []);

  const handleStart = useCallback(() => {
    const q = generateQuestion(pool);
    setQuestion(q);
    setSelected(null);
    setScore(0);
    setRound(1);
    setState('playing');
  }, [pool]);

  const handleSelect = useCallback(
    (option: string) => {
      if (state !== 'playing' || !question) return;
      setSelected(option);
      if (option === question.correct) {
        setScore((s) => s + 1);
      }
      speak(question.char);
      setState('answered');
    },
    [state, question, speak],
  );

  const handleNext = useCallback(() => {
    if (round >= TOTAL_QUESTIONS) {
      setState('finished');
      return;
    }
    setRound((r) => r + 1);
    setQuestion(generateQuestion(pool));
    setSelected(null);
    setState('playing');
  }, [round, pool]);

  const handleRestart = useCallback(() => {
    setState('setup');
    setQuestion(null);
    setSelected(null);
    setScore(0);
    setRound(1);
  }, []);

  const getButtonColor = (option: string) => {
    if (state !== 'answered') return 'blue';
    if (option === question?.correct) return 'green';
    if (option === selected) return 'red';
    return 'gray';
  };

  const getButtonVariant = (option: string) => {
    if (state !== 'answered') return option === selected ? 'filled' : 'outline';
    if (option === question?.correct || option === selected) return 'filled';
    return 'outline';
  };

  if (state === 'setup') {
    return (
      <Container size="xs" py="xl">
        <Stack gap="lg">
          <Title order={3}>ひらがなゲーム</Title>
          <Paper withBorder p="lg" radius="md">
            <Stack gap="md">
              <Text fw={500}>Choose character sets:</Text>
              <Group gap="sm" wrap="wrap">
                {CHAR_GROUPS.map((group) => (
                  <Chip
                    key={group.id}
                    checked={activeGroups.includes(group.id)}
                    onChange={() => toggleGroup(group.id)}
                    size="md"
                  >
                    {group.label} ({group.chars.length})
                  </Chip>
                ))}
              </Group>
              <Text size="sm" c="dimmed">
                {pool.length} characters selected
              </Text>
            </Stack>
          </Paper>
          <Button onClick={handleStart} size="lg" disabled={pool.length < 4}>
            Start
          </Button>
        </Stack>
      </Container>
    );
  }

  if (state === 'finished') {
    return (
      <Container size="xs" py="xl">
        <Stack align="center" gap="lg">
          <Title order={2}>Game Over!</Title>
          <Paper withBorder p="xl" radius="md" w="100%">
            <Stack align="center" gap="md">
              <Text size="xl" fw={700}>
                {score} / {TOTAL_QUESTIONS}
              </Text>
              <Text c="dimmed">
                {score === TOTAL_QUESTIONS
                  ? 'Perfect! すごい!'
                  : score >= 7
                    ? 'Great job! いいね!'
                    : score >= 5
                      ? 'Not bad! がんばって!'
                      : 'Keep practicing! もっとがんばろう!'}
              </Text>
            </Stack>
          </Paper>
          <Button onClick={handleRestart} size="lg">
            Play Again
          </Button>
        </Stack>
      </Container>
    );
  }

  return (
    <Container size="xs" py="xl">
      <Stack gap="lg">
        <Group justify="space-between">
          <Title order={3}>ひらがなゲーム</Title>
          <Badge size="lg" variant="light">
            {score} / {round - (state === 'playing' ? 1 : 0)}
          </Badge>
        </Group>

        <Progress value={(round / TOTAL_QUESTIONS) * 100} size="sm" />

        <Paper withBorder p="xl" radius="md">
          <Stack align="center" gap="xl">
            <Text fz={100} fw={700} lh={1}>
              {question?.char}
            </Text>

            <Text c="dimmed" size="sm">
              Question {round} of {TOTAL_QUESTIONS}
            </Text>

            <Group gap="sm" justify="center" wrap="wrap">
              {question?.options.map((option) => (
                <Button
                  key={option}
                  size="lg"
                  w={120}
                  color={getButtonColor(option)}
                  variant={getButtonVariant(option)}
                  onClick={() => handleSelect(option)}
                  disabled={
                    state === 'answered' &&
                    option !== question.correct &&
                    option !== selected
                  }
                >
                  {option}
                </Button>
              ))}
            </Group>

            <Button
              onClick={handleNext}
              variant="light"
              size="md"
              disabled={state !== 'answered'}
              fullWidth
            >
              {round >= TOTAL_QUESTIONS ? 'See Results' : 'Next'}
            </Button>
          </Stack>
        </Paper>
      </Stack>
    </Container>
  );
}
