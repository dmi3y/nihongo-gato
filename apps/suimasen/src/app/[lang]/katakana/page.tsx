import KanaGame from '../../kana/game';
import { KATAKANA_GROUPS } from '../../kana/data';

export default function KatakanaPage() {
  return <KanaGame title="カタカナ" charGroups={KATAKANA_GROUPS} />;
}
