#!/bin/bash
# Generate M4A audio files for all hiragana & katakana characters using macOS TTS.
# Usage: ./scripts/generate-kana-audio.sh
# Requires: macOS with Kyoko voice installed

set -euo pipefail

VOICE="Kyoko"
OUT_DIR="apps/suimasen/public/audio/kana"

mkdir -p "$OUT_DIR"

# All kana characters from the game data
KANA=(
  あ い う え お
  か き く け こ
  さ し す せ そ
  た ち つ て と
  な に ぬ ね の
  は ひ ふ へ ほ
  ま み む め も
  や ゆ よ
  ら り る れ ろ
  わ を ん
  # Dakuten
  が ぎ ぐ げ ご
  ざ じ ず ぜ ぞ
  だ ぢ づ で ど
  ば び ぶ べ ぼ
  # Handakuten
  ぱ ぴ ぷ ぺ ぽ
  # Yoon
  きゃ きゅ きょ
  しゃ しゅ しょ
  ちゃ ちゅ ちょ
  にゃ にゅ にょ
  ひゃ ひゅ ひょ
  みゃ みゅ みょ
  りゃ りゅ りょ
  ぎゃ ぎゅ ぎょ
  じゃ じゅ じょ
  びゃ びゅ びょ
  ぴゃ ぴゅ ぴょ
  # Katakana Basic
  ア イ ウ エ オ
  カ キ ク ケ コ
  サ シ ス セ ソ
  タ チ ツ テ ト
  ナ ニ ヌ ネ ノ
  ハ ヒ フ ヘ ホ
  マ ミ ム メ モ
  ヤ ユ ヨ
  ラ リ ル レ ロ
  ワ ヲ ン
  # Katakana Dakuten
  ガ ギ グ ゲ ゴ
  ザ ジ ズ ゼ ゾ
  ダ ヂ ヅ デ ド
  バ ビ ブ ベ ボ
  # Katakana Handakuten
  パ ピ プ ペ ポ
  # Katakana Yoon
  キャ キュ キョ
  シャ シュ ショ
  チャ チュ チョ
  ニャ ニュ ニョ
  ヒャ ヒュ ヒョ
  ミャ ミュ ミョ
  リャ リュ リョ
  ギャ ギュ ギョ
  ジャ ジュ ジョ
  ビャ ビュ ビョ
  ピャ ピュ ピョ
)

total=${#KANA[@]}
count=0

for char in "${KANA[@]}"; do
  count=$((count + 1))
  aiff_file="$OUT_DIR/${char}.aiff"
  m4a_file="$OUT_DIR/${char}.m4a"

  if [ -f "$m4a_file" ]; then
    echo "[$count/$total] Skipping $char (already exists)"
    continue
  fi

  echo "[$count/$total] Generating: $char"
  say -v "$VOICE" "$char" -o "$aiff_file"
  afconvert "$aiff_file" "$m4a_file" -f m4af -d aac
  rm "$aiff_file"
done

echo "Done! Generated $total audio files in $OUT_DIR"
