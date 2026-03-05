import KanaGame from '../../kana/game';
import { HIRAGANA_GROUPS } from '../../kana/data';

export default function HiraganaPage() {
  return <KanaGame title="ひらがな" charGroups={HIRAGANA_GROUPS} />;
}
