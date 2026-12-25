'use client';

import { useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  buildInvisibleNickname,
  compatibilityLabelByLocale,
  detectInvisibleCharacters,
  getInvisibleCombinationById,
  invisibleCharacterDefinitions,
  invisibleCombinationDefinitions,
  invisiblePlatforms,
  toUnicodeSequence,
} from '@/lib/invisible-character';
import { cn } from '@/lib/cn';
import { type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';
import { trackEvent, TOOL_ID } from '@/lib/analytics';

type InvisibleCharacterToolProps = Readonly<{
  locale?: AppLocale;
  initialPlatformId?: string;
}>;

type NicknamePlacement = 'only' | 'before' | 'after' | 'between' | 'wrap';

type Ui = {
  platform: string;
  games: string;
  social: string;
  copyMain: string;
  copied: string;
  pasteHint: (platform: string) => string;
  recommendedFor: (platform: string) => string;
  otherTitle: string;
  otherDescription: string;
  showAll: string;
  showLess: string;
  nameTitle: string;
  nameDescription: string;
  nickname: string;
  nicknamePlaceholder: string;
  placement: string;
  placements: Record<NicknamePlacement, string>;
  repeat: string;
  copyResult: string;
  detectorTitle: string;
  detectorDescription: string;
  detectorPlaceholder: string;
  detectorNone: string;
  detectorFound: (count: number) => string;
  copyClean: string;
  localNotice: string;
  copyError: string;
};

const uiByLocale: Localized<Ui> = {
  'pt-br': {
    platform: 'Onde você vai usar?',
    games: 'Jogos',
    social: 'Redes sociais e apps',
    copyMain: 'Copiar caractere invisível',
    copied: 'Copiado',
    pasteHint: (platform) => `Copiado. Agora cole no campo de nome ou de texto do ${platform}.`,
    recommendedFor: (platform) => `Sugestão para ${platform}`,
    otherTitle: 'Não funcionou? Tente outro',
    otherDescription: 'Toque em um para copiar. Cada jogo ou app bloqueia caracteres diferentes.',
    showAll: 'Ver todos',
    showLess: 'Ver menos',
    nameTitle: 'Colocar no seu nick',
    nameDescription: 'Junte o caractere invisível a um nome para liberar um nick que já está em uso ou criar espaços.',
    nickname: 'Seu nick',
    nicknamePlaceholder: 'Exemplo: Shadow',
    placement: 'Onde fica o invisível',
    placements: { only: 'Só o invisível', before: 'Antes', after: 'Depois', between: 'No meio', wrap: 'Dos dois lados' },
    repeat: 'Repetições',
    copyResult: 'Copiar nick',
    detectorTitle: 'Detectar e remover caracteres invisíveis',
    detectorDescription: 'Cole um texto para ver o que está escondido nele e copiar a versão limpa.',
    detectorPlaceholder: 'Cole o texto aqui',
    detectorNone: 'Nenhum caractere invisível encontrado.',
    detectorFound: (count) => (count === 1 ? '1 caractere invisível encontrado' : `${count} caracteres invisíveis encontrados`),
    copyClean: 'Copiar texto limpo',
    localNotice: 'Tudo acontece no seu navegador. O texto não é enviado para nenhum servidor.',
    copyError: 'Não foi possível copiar. Libere o acesso à área de transferência e tente de novo.',
  },
  en: {
    platform: 'Where will you use it?',
    games: 'Games',
    social: 'Social networks and apps',
    copyMain: 'Copy invisible character',
    copied: 'Copied',
    pasteHint: (platform) => `Copied. Now paste it into the name or text field in ${platform}.`,
    recommendedFor: (platform) => `Suggested for ${platform}`,
    otherTitle: 'Didn’t work? Try another one',
    otherDescription: 'Tap one to copy it. Each game or app blocks different characters.',
    showAll: 'Show all',
    showLess: 'Show less',
    nameTitle: 'Add it to your nickname',
    nameDescription: 'Combine the invisible character with a name to free up a taken nickname or create spaces.',
    nickname: 'Your nickname',
    nicknamePlaceholder: 'Example: Shadow',
    placement: 'Where the invisible part goes',
    placements: { only: 'Invisible only', before: 'Before', after: 'After', between: 'In the middle', wrap: 'Both sides' },
    repeat: 'Repeats',
    copyResult: 'Copy nickname',
    detectorTitle: 'Detect and remove invisible characters',
    detectorDescription: 'Paste text to see what is hidden in it and copy a clean version.',
    detectorPlaceholder: 'Paste the text here',
    detectorNone: 'No invisible characters found.',
    detectorFound: (count) => (count === 1 ? '1 invisible character found' : `${count} invisible characters found`),
    copyClean: 'Copy clean text',
    localNotice: 'Everything happens in your browser. The text is not sent to any server.',
    copyError: 'Could not copy. Allow clipboard access and try again.',
  },
  es: {
    platform: '¿Dónde lo vas a usar?',
    games: 'Juegos',
    social: 'Redes sociales y apps',
    copyMain: 'Copiar carácter invisible',
    copied: 'Copiado',
    pasteHint: (platform) => `Copiado. Ahora pégalo en el campo de nombre o de texto de ${platform}.`,
    recommendedFor: (platform) => `Sugerencia para ${platform}`,
    otherTitle: '¿No funcionó? Prueba otro',
    otherDescription: 'Toca uno para copiarlo. Cada juego o app bloquea caracteres distintos.',
    showAll: 'Ver todos',
    showLess: 'Ver menos',
    nameTitle: 'Añadirlo a tu nick',
    nameDescription: 'Combina el carácter invisible con un nombre para usar un nick que ya está ocupado o crear espacios.',
    nickname: 'Tu nick',
    nicknamePlaceholder: 'Ejemplo: Shadow',
    placement: 'Dónde va la parte invisible',
    placements: { only: 'Solo invisible', before: 'Antes', after: 'Después', between: 'En medio', wrap: 'A ambos lados' },
    repeat: 'Repeticiones',
    copyResult: 'Copiar nick',
    detectorTitle: 'Detectar y quitar caracteres invisibles',
    detectorDescription: 'Pega un texto para ver qué esconde y copiar una versión limpia.',
    detectorPlaceholder: 'Pega el texto aquí',
    detectorNone: 'No se encontraron caracteres invisibles.',
    detectorFound: (count) => (count === 1 ? '1 carácter invisible encontrado' : `${count} caracteres invisibles encontrados`),
    copyClean: 'Copiar texto limpio',
    localNotice: 'Todo ocurre en tu navegador. El texto no se envía a ningún servidor.',
    copyError: 'No se pudo copiar. Permite el acceso al portapapeles e inténtalo de nuevo.',
  },
  zh: {
    platform: '要用在哪里？',
    games: '游戏',
    social: '社交网络与应用',
    copyMain: '复制隐形字符',
    copied: '已复制',
    pasteHint: (platform) => `已复制，现在把它粘贴到 ${platform} 的名字或文本框中。`,
    recommendedFor: (platform) => `${platform} 推荐`,
    otherTitle: '不起作用？换一个试试',
    otherDescription: '点按即可复制。不同游戏或应用屏蔽的字符不一样。',
    showAll: '显示全部',
    showLess: '收起',
    nameTitle: '加到你的昵称里',
    nameDescription: '把隐形字符和名字组合，可以使用已被占用的昵称或制造空格。',
    nickname: '你的昵称',
    nicknamePlaceholder: '例如：Shadow',
    placement: '隐形字符的位置',
    placements: { only: '仅隐形字符', before: '前面', after: '后面', between: '中间', wrap: '两侧' },
    repeat: '重复次数',
    copyResult: '复制昵称',
    detectorTitle: '检测并移除隐形字符',
    detectorDescription: '粘贴文本，查看其中隐藏的字符，并复制清理后的版本。',
    detectorPlaceholder: '在此粘贴文本',
    detectorNone: '未发现隐形字符。',
    detectorFound: (count) => `发现 ${count} 个隐形字符`,
    copyClean: '复制干净文本',
    localNotice: '所有处理都在浏览器中完成，文本不会发送到服务器。',
    copyError: '无法复制，请允许访问剪贴板后重试。',
  },
  fr: {
    platform: 'Où allez-vous l’utiliser ?',
    games: 'Jeux',
    social: 'Réseaux sociaux et applis',
    copyMain: 'Copier le caractère invisible',
    copied: 'Copié',
    pasteHint: (platform) => `Copié. Collez-le maintenant dans le champ de pseudo ou de texte de ${platform}.`,
    recommendedFor: (platform) => `Conseillé pour ${platform}`,
    otherTitle: 'Ça ne marche pas ? Essayez-en un autre',
    otherDescription: 'Touchez un caractère pour le copier. Chaque jeu ou appli en bloque des différents.',
    showAll: 'Tout afficher',
    showLess: 'Afficher moins',
    nameTitle: 'L’ajouter à votre pseudo',
    nameDescription: 'Associez le caractère invisible à un nom pour utiliser un pseudo déjà pris ou créer des espaces.',
    nickname: 'Votre pseudo',
    nicknamePlaceholder: 'Exemple : Shadow',
    placement: 'Position du caractère invisible',
    placements: { only: 'Invisible seul', before: 'Avant', after: 'Après', between: 'Au milieu', wrap: 'Des deux côtés' },
    repeat: 'Répétitions',
    copyResult: 'Copier le pseudo',
    detectorTitle: 'Détecter et supprimer les caractères invisibles',
    detectorDescription: 'Collez un texte pour voir ce qu’il cache et copier une version nettoyée.',
    detectorPlaceholder: 'Collez le texte ici',
    detectorNone: 'Aucun caractère invisible trouvé.',
    detectorFound: (count) => (count === 1 ? '1 caractère invisible trouvé' : `${count} caractères invisibles trouvés`),
    copyClean: 'Copier le texte nettoyé',
    localNotice: 'Tout se passe dans votre navigateur. Le texte n’est envoyé à aucun serveur.',
    copyError: 'Copie impossible. Autorisez l’accès au presse-papiers et réessayez.',
  },
};

const placementOrder: NicknamePlacement[] = ['before', 'after', 'between', 'wrap', 'only'];
const VISIBLE_OPTIONS = 6;

const insertInMiddle = (value: string, insert: string): string => {
  const chars = Array.from(value);
  const index = Math.max(1, Math.floor(chars.length / 2));

  return `${chars.slice(0, index).join('')}${insert}${chars.slice(index).join('')}`;
};

const composeNickname = (
  nickname: string,
  invisibleValue: string,
  placement: NicknamePlacement,
): string => {
  const trimmed = nickname.trim();

  if (placement === 'only' || !trimmed) {
    return invisibleValue;
  }

  if (placement === 'before') {
    return `${invisibleValue}${trimmed}`;
  }

  if (placement === 'after') {
    return `${trimmed}${invisibleValue}`;
  }

  if (placement === 'wrap') {
    return `${invisibleValue}${trimmed}${invisibleValue}`;
  }

  if (/\s/.test(trimmed)) {
    return trimmed.replace(/\s+/g, invisibleValue);
  }

  return insertInMiddle(trimmed, invisibleValue);
};

const removeDetectedInvisibleCharacters = (value: string): string => {
  const matchIndexes = new Set(detectInvisibleCharacters(value).map((match) => match.index));

  return Array.from(value)
    .filter((_, index) => !matchIndexes.has(index))
    .join('');
};

const renderMarkedPreview = (value: string) => {
  const invisibleByIndex = new Map(
    detectInvisibleCharacters(value).map((match) => [match.index, match]),
  );
  const chars = Array.from(value);

  if (!chars.length) {
    return ' ';
  }

  return chars.map((char, index) => {
    const invisible = invisibleByIndex.get(index);

    if (invisible) {
      return (
        <span
          key={`${invisible.unicode}-${index}`}
          className="mx-0.5 inline-flex items-center rounded border border-amber-300 bg-amber-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-800"
          title={invisible.label}
        >
          {invisible.unicode}
        </span>
      );
    }

    if (char === ' ') {
      return (
        <span
          key={`space-${index}`}
          className="mx-0.5 inline-flex items-center rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600"
        >
          space
        </span>
      );
    }

    return <span key={`${char}-${index}`}>{char}</span>;
  });
};

export function InvisibleCharacterTool({
  locale = 'pt-br',
  initialPlatformId,
}: InvisibleCharacterToolProps) {
  const ui = pickLocale(uiByLocale, locale);
  const startedRef = useRef(false);
  const completedRef = useRef(false);
  const [platformId, setPlatformId] = useState(
    invisiblePlatforms.find((platform) => platform.id === initialPlatformId)?.id ?? invisiblePlatforms[0].id,
  );
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [nickname, setNickname] = useState('');
  const [placement, setPlacement] = useState<NicknamePlacement>('after');
  const [repeat, setRepeat] = useState(1);
  const [detectorInput, setDetectorInput] = useState('');
  const [copiedId, setCopiedId] = useState('');
  const [copyFailed, setCopyFailed] = useState(false);

  const platform = invisiblePlatforms.find((item) => item.id === platformId) ?? invisiblePlatforms[0];
  const recommended =
    getInvisibleCombinationById(platform.recommendedCombinationId) ?? invisibleCombinationDefinitions[0];

  // One flat list: the platform suggestion first, then combinations, then single characters.
  const options = useMemo(() => {
    const all = [...invisibleCombinationDefinitions, ...invisibleCharacterDefinitions].map(({ id, label, value }) => ({
      id,
      label,
      value,
      unicode: toUnicodeSequence(value),
    }));
    return [...all.filter((item) => item.id === recommended.id), ...all.filter((item) => item.id !== recommended.id)];
  }, [recommended.id]);

  const active = options.find((item) => item.id === pickedId) ?? options[0];
  const result = composeNickname(nickname, buildInvisibleNickname(active.value, repeat), placement);
  const matches = useMemo(() => detectInvisibleCharacters(detectorInput), [detectorInput]);
  const cleaned = useMemo(() => removeDetectedInvisibleCharacters(detectorInput), [detectorInput]);

  const markStarted = () => {
    if (startedRef.current) return;
    startedRef.current = true;
    trackEvent('tool_started', { tool: TOOL_ID.invisibleCharacter, locale });
  };

  const copy = async (value: string, id: string, field: 'invisible_value' | 'cleaned_text' = 'invisible_value') => {
    if (!value) return;
    markStarted();
    try {
      await navigator.clipboard.writeText(value);
      setCopyFailed(false);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((current) => (current === id ? '' : current)), 4000);
      trackEvent('result_copied', { tool: TOOL_ID.invisibleCharacter, locale, field });
      if (!completedRef.current) {
        completedRef.current = true;
        trackEvent('tool_completed', { tool: TOOL_ID.invisibleCharacter, locale });
      }
    } catch {
      setCopyFailed(true);
      trackEvent('tool_error', { tool: TOOL_ID.invisibleCharacter, locale, error_type: 'processing_failed', action: 'copy' });
    }
  };

  const chipClass = (selected: boolean) =>
    cn(
      'min-h-10 rounded-full border px-3 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
      selected ? 'border-brand-300 bg-brand-50 text-brand-800' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
    );

  return (
    <Card padding="none" className="divide-y divide-slate-200 overflow-hidden">
      <section className="space-y-4 p-4 md:p-5">
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] md:items-end">
          <label className="block space-y-2">
            <span className="text-sm font-semibold text-slate-800">{ui.platform}</span>
            <Select
              value={platformId}
              onChange={(event) => {
                markStarted();
                setPlatformId(event.target.value);
                setPickedId(null);
              }}
            >
              {(['game', 'social'] as const).map((category) => (
                <optgroup key={category} label={category === 'game' ? ui.games : ui.social}>
                  {invisiblePlatforms
                    .filter((item) => item.category === category)
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                </optgroup>
              ))}
            </Select>
          </label>
          <Button onClick={() => void copy(options[0].value, 'main')} className="h-14 w-full text-base md:h-11">
            {copiedId === 'main' ? <Check className="mr-2 h-5 w-5" aria-hidden="true" /> : <Copy className="mr-2 h-5 w-5" aria-hidden="true" />}
            {copiedId === 'main' ? ui.copied : ui.copyMain}
          </Button>
        </div>
        <p role="status" className={cn('text-sm leading-6', copyFailed ? 'text-rose-700' : 'text-slate-600')}>
          {copyFailed ? (
            ui.copyError
          ) : copiedId === 'main' ? (
            <strong className="font-semibold text-slate-900">{ui.pasteHint(platform.name)}</strong>
          ) : (
            <>
              <span className="font-semibold text-slate-800">
                {pickLocale(compatibilityLabelByLocale, locale)[platform.compatibility]}.
              </span>{' '}
              {pickLocale(platform.validationHint, locale)}
            </>
          )}
        </p>
      </section>

      <section className="space-y-3 p-4 md:p-5">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{ui.otherTitle}</h3>
          <p className="mt-0.5 text-sm leading-6 text-slate-600">{ui.otherDescription}</p>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {options.slice(0, showAll ? undefined : VISIBLE_OPTIONS).map((option, index) => (
            <button
              key={option.id}
              type="button"
              onClick={() => {
                setPickedId(option.id);
                void copy(option.value, option.id);
              }}
              className={cn(
                'flex min-h-14 min-w-0 items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                active.id === option.id ? 'border-brand-300 bg-brand-50' : 'border-slate-200 bg-white hover:border-brand-300 hover:bg-slate-50',
              )}
            >
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-slate-900">{option.label}</span>
                <span className="block truncate text-xs text-slate-500">
                  {index === 0 ? ui.recommendedFor(platform.name) : option.unicode}
                </span>
              </span>
              {copiedId === option.id ? (
                <Check className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              )}
            </button>
          ))}
        </div>
        <Button variant="ghost" onClick={() => setShowAll((value) => !value)} aria-expanded={showAll}>
          {showAll ? ui.showLess : `${ui.showAll} (${options.length})`}
        </Button>
      </section>

      <section className="space-y-4 p-4 md:p-5">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{ui.nameTitle}</h3>
          <p className="mt-0.5 text-sm leading-6 text-slate-600">{ui.nameDescription}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_160px]">
          <label className="block space-y-2">
            <span className="text-sm font-semibold text-slate-800">{ui.nickname}</span>
            <Input
              value={nickname}
              onChange={(event) => {
                markStarted();
                setNickname(event.target.value);
              }}
              placeholder={ui.nicknamePlaceholder}
              maxLength={40}
              autoComplete="off"
              spellCheck={false}
            />
          </label>
          <label className="block space-y-2">
            <span className="text-sm font-semibold text-slate-800">{ui.repeat}</span>
            <Select value={String(repeat)} onChange={(event) => setRepeat(Number(event.target.value))}>
              {Array.from({ length: 12 }, (_, index) => (
                <option key={index} value={index + 1}>
                  {index + 1}
                </option>
              ))}
            </Select>
          </label>
        </div>
        <div role="group" aria-label={ui.placement} className="flex flex-wrap gap-2">
          {placementOrder.map((item) => (
            <button key={item} type="button" aria-pressed={placement === item} onClick={() => setPlacement(item)} className={chipClass(placement === item)}>
              {ui.placements[item]}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="min-w-0 break-all text-lg leading-8 text-slate-900">{renderMarkedPreview(result)}</p>
          <Button variant={nickname.trim() ? 'primary' : 'secondary'} onClick={() => void copy(result, 'result')} className="shrink-0">
            {copiedId === 'result' ? <Check className="mr-1.5 h-4 w-4" aria-hidden="true" /> : <Copy className="mr-1.5 h-4 w-4" aria-hidden="true" />}
            {copiedId === 'result' ? ui.copied : ui.copyResult}
          </Button>
        </div>
      </section>

      <details className="group">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 md:px-5 [&::-webkit-details-marker]:hidden">
          <span>
            <span className="block text-base font-semibold text-slate-900">{ui.detectorTitle}</span>
            <span className="block text-sm text-slate-600">{ui.detectorDescription}</span>
          </span>
          <ChevronDown className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="space-y-3 px-4 pb-4 md:px-5 md:pb-5">
          <Textarea
            value={detectorInput}
            onChange={(event) => {
              markStarted();
              setDetectorInput(event.target.value);
            }}
            placeholder={ui.detectorPlaceholder}
            aria-label={ui.detectorTitle}
            className="min-h-[96px]"
          />
          {detectorInput ? (
            <div className="space-y-3" aria-live="polite">
              <p className="text-sm font-semibold text-slate-800">
                {matches.length ? ui.detectorFound(matches.length) : ui.detectorNone}
              </p>
              {matches.length ? (
                <>
                  <p className="max-h-48 overflow-auto break-all rounded-lg border border-slate-200 bg-slate-50 p-3 text-base leading-8 text-slate-900">
                    {renderMarkedPreview(detectorInput)}
                  </p>
                  <Button variant="secondary" onClick={() => void copy(cleaned, 'clean', 'cleaned_text')}>
                    {copiedId === 'clean' ? ui.copied : ui.copyClean}
                  </Button>
                </>
              ) : null}
            </div>
          ) : null}
        </div>
      </details>

      <p className="px-4 py-3 text-xs leading-5 text-slate-600 md:px-5">{ui.localNotice}</p>
    </Card>
  );
}
