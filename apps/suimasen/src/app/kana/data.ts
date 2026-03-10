import type { MessageDescriptor } from '@lingui/core';
import { msg } from '@lingui/core/macro';

type Vowel = 'a' | 'i' | 'u' | 'e' | 'o';

export type KanaRow = {
  consonant: string;
  chars: Partial<Record<Vowel, [string, string]>>;
};

export type CharGroup = {
  id: string;
  label: MessageDescriptor;
  chars: [string, string][];
};

const VOWELS: Vowel[] = ['a', 'i', 'u', 'e', 'o'];

function flattenRows(rows: KanaRow[]): [string, string][] {
  return rows.flatMap((row) =>
    VOWELS.filter((v) => v in row.chars).map((v) => row.chars[v]!),
  );
}

export const HIRAGANA_GOJUON: KanaRow[] = [
  {
    consonant: '',
    chars: {
      a: ['あ', 'a'],
      i: ['い', 'i'],
      u: ['う', 'u'],
      e: ['え', 'e'],
      o: ['お', 'o'],
    },
  },
  {
    consonant: 'k',
    chars: {
      a: ['か', 'ka'],
      i: ['き', 'ki'],
      u: ['く', 'ku'],
      e: ['け', 'ke'],
      o: ['こ', 'ko'],
    },
  },
  {
    consonant: 's',
    chars: {
      a: ['さ', 'sa'],
      i: ['し', 'shi'],
      u: ['す', 'su'],
      e: ['せ', 'se'],
      o: ['そ', 'so'],
    },
  },
  {
    consonant: 't',
    chars: {
      a: ['た', 'ta'],
      i: ['ち', 'chi'],
      u: ['つ', 'tsu'],
      e: ['て', 'te'],
      o: ['と', 'to'],
    },
  },
  {
    consonant: 'n',
    chars: {
      a: ['な', 'na'],
      i: ['に', 'ni'],
      u: ['ぬ', 'nu'],
      e: ['ね', 'ne'],
      o: ['の', 'no'],
    },
  },
  {
    consonant: 'h',
    chars: {
      a: ['は', 'ha'],
      i: ['ひ', 'hi'],
      u: ['ふ', 'fu'],
      e: ['へ', 'he'],
      o: ['ほ', 'ho'],
    },
  },
  {
    consonant: 'm',
    chars: {
      a: ['ま', 'ma'],
      i: ['み', 'mi'],
      u: ['む', 'mu'],
      e: ['め', 'me'],
      o: ['も', 'mo'],
    },
  },
  {
    consonant: 'y',
    chars: { a: ['や', 'ya'], u: ['ゆ', 'yu'], o: ['よ', 'yo'] },
  },
  {
    consonant: 'r',
    chars: {
      a: ['ら', 'ra'],
      i: ['り', 'ri'],
      u: ['る', 'ru'],
      e: ['れ', 're'],
      o: ['ろ', 'ro'],
    },
  },

  { consonant: 'w', chars: { a: ['わ', 'wa'], o: ['を', 'wo'] } },
  { consonant: '', chars: { a: ['ん', 'n'] } },
];

export const KATAKANA_GOJUON: KanaRow[] = [
  {
    consonant: '',
    chars: {
      a: ['ア', 'a'],
      i: ['イ', 'i'],
      u: ['ウ', 'u'],
      e: ['エ', 'e'],
      o: ['オ', 'o'],
    },
  },
  {
    consonant: 'k',
    chars: {
      a: ['カ', 'ka'],
      i: ['キ', 'ki'],
      u: ['ク', 'ku'],
      e: ['ケ', 'ke'],
      o: ['コ', 'ko'],
    },
  },
  {
    consonant: 's',
    chars: {
      a: ['サ', 'sa'],
      i: ['シ', 'shi'],
      u: ['ス', 'su'],
      e: ['セ', 'se'],
      o: ['ソ', 'so'],
    },
  },
  {
    consonant: 't',
    chars: {
      a: ['タ', 'ta'],
      i: ['チ', 'chi'],
      u: ['ツ', 'tsu'],
      e: ['テ', 'te'],
      o: ['ト', 'to'],
    },
  },
  {
    consonant: 'n',
    chars: {
      a: ['ナ', 'na'],
      i: ['ニ', 'ni'],
      u: ['ヌ', 'nu'],
      e: ['ネ', 'ne'],
      o: ['ノ', 'no'],
    },
  },
  {
    consonant: 'h',
    chars: {
      a: ['ハ', 'ha'],
      i: ['ヒ', 'hi'],
      u: ['フ', 'fu'],
      e: ['ヘ', 'he'],
      o: ['ホ', 'ho'],
    },
  },
  {
    consonant: 'm',
    chars: {
      a: ['マ', 'ma'],
      i: ['ミ', 'mi'],
      u: ['ム', 'mu'],
      e: ['メ', 'me'],
      o: ['モ', 'mo'],
    },
  },
  {
    consonant: 'y',
    chars: { a: ['ヤ', 'ya'], u: ['ユ', 'yu'], o: ['ヨ', 'yo'] },
  },
  {
    consonant: 'r',
    chars: {
      a: ['ラ', 'ra'],
      i: ['リ', 'ri'],
      u: ['ル', 'ru'],
      e: ['レ', 're'],
      o: ['ロ', 'ro'],
    },
  },
  { consonant: 'w', chars: { a: ['ワ', 'wa'], o: ['ヲ', 'wo'] } },
  { consonant: '', chars: { a: ['ン', 'n'] } },
];

export const HIRAGANA_GROUPS: CharGroup[] = [
  {
    id: 'hiragana-basic',
    label: msg`Basic`,
    chars: flattenRows(HIRAGANA_GOJUON),
  },
  {
    id: 'hiragana-dakuten',
    label: msg`Dakuten`,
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
    id: 'hiragana-handakuten',
    label: msg`Handakuten`,
    chars: [
      ['ぱ', 'pa'],
      ['ぴ', 'pi'],
      ['ぷ', 'pu'],
      ['ぺ', 'pe'],
      ['ぽ', 'po'],
    ],
  },
  {
    id: 'hiragana-yoon',
    label: msg`Yōon`,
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

export const KATAKANA_GROUPS: CharGroup[] = [
  {
    id: 'katakana-basic',
    label: msg`Basic`,
    chars: flattenRows(KATAKANA_GOJUON),
  },
  {
    id: 'katakana-dakuten',
    label: msg`Dakuten`,
    chars: [
      ['ガ', 'ga'],
      ['ギ', 'gi'],
      ['グ', 'gu'],
      ['ゲ', 'ge'],
      ['ゴ', 'go'],
      ['ザ', 'za'],
      ['ジ', 'ji'],
      ['ズ', 'zu'],
      ['ゼ', 'ze'],
      ['ゾ', 'zo'],
      ['ダ', 'da'],
      ['ヂ', 'di'],
      ['ヅ', 'du'],
      ['デ', 'de'],
      ['ド', 'do'],
      ['バ', 'ba'],
      ['ビ', 'bi'],
      ['ブ', 'bu'],
      ['ベ', 'be'],
      ['ボ', 'bo'],
    ],
  },
  {
    id: 'katakana-handakuten',
    label: msg`Handakuten`,
    chars: [
      ['パ', 'pa'],
      ['ピ', 'pi'],
      ['プ', 'pu'],
      ['ペ', 'pe'],
      ['ポ', 'po'],
    ],
  },
  {
    id: 'katakana-yoon',
    label: msg`Yōon`,
    chars: [
      ['キャ', 'kya'],
      ['キュ', 'kyu'],
      ['キョ', 'kyo'],
      ['シャ', 'sha'],
      ['シュ', 'shu'],
      ['ショ', 'sho'],
      ['チャ', 'cha'],
      ['チュ', 'chu'],
      ['チョ', 'cho'],
      ['ニャ', 'nya'],
      ['ニュ', 'nyu'],
      ['ニョ', 'nyo'],
      ['ヒャ', 'hya'],
      ['ヒュ', 'hyu'],
      ['ヒョ', 'hyo'],
      ['ミャ', 'mya'],
      ['ミュ', 'myu'],
      ['ミョ', 'myo'],
      ['リャ', 'rya'],
      ['リュ', 'ryu'],
      ['リョ', 'ryo'],
      ['ギャ', 'gya'],
      ['ギュ', 'gyu'],
      ['ギョ', 'gyo'],
      ['ジャ', 'ja'],
      ['ジュ', 'ju'],
      ['ジョ', 'jo'],
      ['ビャ', 'bya'],
      ['ビュ', 'byu'],
      ['ビョ', 'byo'],
      ['ピャ', 'pya'],
      ['ピュ', 'pyu'],
      ['ピョ', 'pyo'],
    ],
  },
];
