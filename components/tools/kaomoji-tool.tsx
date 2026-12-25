'use client';

import { useState } from 'react';
import { CopyFailedNotice, CopyTile, ChoiceChips, getCommonCopy } from '@/components/tools/shared/tool-parts';
import { useToolCopy } from '@/components/tools/shared/use-tool-copy';
import { Card } from '@/components/ui/card';
import { TOOL_ID } from '@/lib/analytics';
import { type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';
import { kaomojiCategories, type KaomojiCategoryId } from '@/lib/kaomoji';

type Ui = { category: string; all: string; hint: string; categories: Record<KaomojiCategoryId, string> };

const uiByLocale: Localized<Ui> = {
  'pt-br': { category: 'Escolha o clima', all: 'Todos', hint: 'Toque em um para copiar.', categories: { lenny: 'Lenny face', happy: 'Feliz', love: 'Amor', shrug: 'Tanto faz', sad: 'Triste', angry: 'Bravo', table: 'Virando a mesa', surprised: 'Surpreso', hugs: 'Abraço', animals: 'Bichos', action: 'Ação', sleepy: 'Sono' } },
  en: { category: 'Pick a mood', all: 'All', hint: 'Tap one to copy it.', categories: { lenny: 'Lenny face', happy: 'Happy', love: 'Love', shrug: 'Shrug', sad: 'Sad', angry: 'Angry', table: 'Table flip', surprised: 'Surprised', hugs: 'Hugs', animals: 'Animals', action: 'Action', sleepy: 'Sleepy' } },
  es: { category: 'Elige el ánimo', all: 'Todos', hint: 'Toca uno para copiarlo.', categories: { lenny: 'Lenny face', happy: 'Feliz', love: 'Amor', shrug: 'Da igual', sad: 'Triste', angry: 'Enojado', table: 'Tirando la mesa', surprised: 'Sorprendido', hugs: 'Abrazos', animals: 'Animales', action: 'Acción', sleepy: 'Sueño' } },
  zh: { category: '选择心情', all: '全部', hint: '点按即可复制。', categories: { lenny: '滑稽脸', happy: '开心', love: '喜欢', shrug: '无奈', sad: '难过', angry: '生气', table: '掀桌', surprised: '惊讶', hugs: '抱抱', animals: '动物', action: '动作', sleepy: '困' } },
  fr: { category: 'Choisissez l’humeur', all: 'Tous', hint: 'Touchez-en un pour le copier.', categories: { lenny: 'Lenny face', happy: 'Content', love: 'Amour', shrug: 'Peu importe', sad: 'Triste', angry: 'En colère', table: 'Table renversée', surprised: 'Surpris', hugs: 'Câlins', animals: 'Animaux', action: 'Action', sleepy: 'Sommeil' } },
};

export function KaomojiTool({ locale = 'pt-br' }: Readonly<{ locale?: AppLocale }>) {
  const ui = pickLocale(uiByLocale, locale);
  const { copiedId, copyFailed, copy } = useToolCopy(TOOL_ID.kaomoji, locale);
  const [category, setCategory] = useState<KaomojiCategoryId | 'all'>('all');
  const visible = kaomojiCategories.filter(({ id }) => category === 'all' || id === category);

  return (
    <Card className="space-y-5">
      <ChoiceChips
        label={ui.category}
        value={category}
        onChange={setCategory}
        options={[{ value: 'all' as const, label: ui.all }, ...kaomojiCategories.map(({ id }) => ({ value: id, label: ui.categories[id] }))]}
      />
      {copyFailed ? <CopyFailedNotice locale={locale} /> : <p className="text-sm text-slate-600" aria-live="polite">{copiedId ? getCommonCopy(locale).copied : ui.hint}</p>}
      {visible.map(({ id, items }) => (
        <section key={id} className="space-y-2">
          <h3 className="text-base font-semibold text-slate-900">{ui.categories[id]}</h3>
          <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 lg:grid-cols-4">
            {items.map((item) => (
              <CopyTile key={item} value={item} copied={copiedId === item} onCopy={() => void copy(item, item, id)}>
                <span className="text-base">{item}</span>
              </CopyTile>
            ))}
          </div>
        </section>
      ))}
    </Card>
  );
}
