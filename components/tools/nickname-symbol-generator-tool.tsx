'use client';

import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Check, ChevronDown, Copy, Search, Shuffle, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { trackEvent, TOOL_ID } from '@/lib/analytics';
import {
  buildNicknameSymbolVariants,
  composeSymbolNickname,
  countNicknameCharacters,
  getNicknameFrameById,
  getNicknameSymbolPlatformById,
  insertNicknameTextAtSelection,
  limitNicknameCharacters,
  nicknameFrameDefinitions,
  nicknameSymbolCategories,
  nicknameSymbolPlatforms,
  nicknameTextStyles,
  type NicknameSymbolCategoryId,
  type NicknameTextStyleId,
} from '@/lib/nickname-symbol-generator';
import { cn } from '@/lib/cn';
import { type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';
import { getNicknameNameLimit } from '@/lib/nickname-limits';

type NicknameSymbolGeneratorToolProps = {
  locale?: AppLocale;
  initialPlatformId?: string;
};

type UiCopy = {
  platformLabel: string;
  nameLabel: string;
  namePlaceholder: string;
  styleLabel: string;
  characters: string;
  withinLimit: (length: number, limit: number) => string;
  overLimit: (length: number, limit: number) => string;
  showMore: (count: number) => string;
  showLess: string;
  tapInsert: string;
  tapCopy: string;
  tapInsertHint: string;
  tapCopyHint: string;
  copyNickname: string;
  copied: string;
  shuffle: string;
  symbolLibraryTitle: string;
  allSymbols: string;
  searchSymbols: string;
  searchPlaceholder: string;
  insertSymbol: string;
  clearName: string;
  noSymbols: string;
  mobileGames: string;
  pcGames: string;
  crossPlatformGames: string;
  copySymbol: string;
  customTitle: string;
  customDescription: string;
  leftLabel: string;
  rightLabel: string;
  variantsTitle: string;
  variantsDescription: string;
  copyAll: string;
  localNotice: string;
  error: string;
};

const uiByLocale: Localized< UiCopy> = {
  'pt-br': {
    withinLimit: (length, limit) => `${length} de ${limit} caracteres (limite comum neste jogo)`,
    overLimit: (length, limit) => `${length} caracteres: passa do limite comum de ${limit} neste jogo`,
    showMore: (count) => `Ver mais ${count}`,
    showLess: 'Ver menos',
    tapInsert: 'Inserir',
    tapCopy: 'Copiar',
    tapInsertHint: 'Toque para colocar o símbolo no nome, onde está o cursor.',
    tapCopyHint: 'Toque para copiar só o símbolo.',
    platformLabel: 'Jogo ou plataforma',
    nameLabel: 'Nickname em edição',
    namePlaceholder: 'Ex: Shadow',
    styleLabel: 'Estilo das letras (12)',
    characters: 'caracteres',
    copyNickname: 'Copiar nickname',
    copied: 'Copiado',
    shuffle: 'Surpreenda-me',
    symbolLibraryTitle: 'Catálogo de símbolos',
    allSymbols: 'Todos',
    searchSymbols: 'Buscar símbolos',
    searchPlaceholder: 'Buscar por símbolo ou categoria',
    insertSymbol: 'Inserir símbolo',
    clearName: 'Limpar nome',
    noSymbols: 'Nenhum símbolo encontrado.',
    mobileGames: 'Jogos mobile',
    pcGames: 'Jogos para PC',
    crossPlatformGames: 'Mobile e PC',
    copySymbol: 'Copiar símbolo',
    customTitle: 'Ajuste manual',
    customDescription: 'Você pode colar qualquer símbolo Unicode nos campos abaixo.',
    leftLabel: 'Prefixo esquerdo',
    rightLabel: 'Sufixo direito',
    variantsTitle: 'Nicknames prontos para copiar',
    variantsDescription: 'Escolha o estilo das letras e toque em um nome para copiar.',
    copyAll: 'Copiar todos',
    localNotice: 'Geração local no navegador. Teste o resultado dentro do jogo antes de salvar.',
    error: 'Não foi possível copiar agora.',
  },
  en: {
    withinLimit: (length, limit) => `${length} of ${limit} characters (usual limit in this game)`,
    overLimit: (length, limit) => `${length} characters: over the usual limit of ${limit} in this game`,
    showMore: (count) => `Show ${count} more`,
    showLess: 'Show less',
    tapInsert: 'Insert',
    tapCopy: 'Copy',
    tapInsertHint: 'Tap to add the symbol to the name, where the cursor is.',
    tapCopyHint: 'Tap to copy just the symbol.',
    platformLabel: 'Game or platform',
    nameLabel: 'Nickname editor',
    namePlaceholder: 'Example: Shadow',
    styleLabel: 'Letter style (12)',
    characters: 'characters',
    copyNickname: 'Copy nickname',
    copied: 'Copied',
    shuffle: 'Surprise me',
    symbolLibraryTitle: 'Symbol catalog',
    allSymbols: 'All',
    searchSymbols: 'Search symbols',
    searchPlaceholder: 'Search by symbol or category',
    insertSymbol: 'Insert symbol',
    clearName: 'Clear name',
    noSymbols: 'No symbols found.',
    mobileGames: 'Mobile games',
    pcGames: 'PC games',
    crossPlatformGames: 'Mobile and PC',
    copySymbol: 'Copy symbol',
    customTitle: 'Manual adjustment',
    customDescription: 'You can paste any Unicode symbol into the fields below.',
    leftLabel: 'Left prefix',
    rightLabel: 'Right suffix',
    variantsTitle: 'Copy-ready gaming names',
    variantsDescription: 'Pick a letter style, then tap a name to copy it.',
    copyAll: 'Copy all',
    localNotice: 'Local browser generation. Test the result inside the game before saving.',
    error: 'Could not copy right now.',
  },
  es: {
    withinLimit: (length, limit) => `${length} de ${limit} caracteres (límite habitual en este juego)`,
    overLimit: (length, limit) => `${length} caracteres: supera el límite habitual de ${limit} en este juego`,
    showMore: (count) => `Ver ${count} más`,
    showLess: 'Ver menos',
    tapInsert: 'Insertar',
    tapCopy: 'Copiar',
    tapInsertHint: 'Toca para poner el símbolo en el nombre, donde está el cursor.',
    tapCopyHint: 'Toca para copiar solo el símbolo.',
    platformLabel: 'Juego o plataforma',
    nameLabel: 'Nickname en edición',
    namePlaceholder: 'Ejemplo: Shadow',
    styleLabel: 'Estilo de letras (12)',
    characters: 'caracteres',
    copyNickname: 'Copiar nickname',
    copied: 'Copiado',
    shuffle: 'Sorprendeme',
    symbolLibraryTitle: 'Catalogo de símbolos',
    allSymbols: 'Todos',
    searchSymbols: 'Buscar símbolos',
    searchPlaceholder: 'Buscar por símbolo o categoría',
    insertSymbol: 'Insertar símbolo',
    clearName: 'Borrar nombre',
    noSymbols: 'No se encontraron símbolos.',
    mobileGames: 'Juegos mobile',
    pcGames: 'Juegos para PC',
    crossPlatformGames: 'Mobile y PC',
    copySymbol: 'Copiar símbolo',
    customTitle: 'Ajuste manual',
    customDescription: 'Puedes pegar cualquier símbolo Unicode en los campos.',
    leftLabel: 'Prefijo izquierdo',
    rightLabel: 'Sufijo derecho',
    variantsTitle: 'Nicknames listos para copiar',
    variantsDescription: 'Elige el estilo de letras y toca un nombre para copiarlo.',
    copyAll: 'Copiar todos',
    localNotice: 'Generación local. Prueba el resultado dentro del juego antes de guardarlo.',
    error: 'No fue posible copiar ahora.',
  },
  zh: {
    withinLimit: (length, limit) => `${length}/${limit} 个字符（该游戏的常见上限）`,
    overLimit: (length, limit) => `${length} 个字符：超过该游戏常见的 ${limit} 个上限`,
    showMore: (count) => `再显示 ${count} 个`,
    showLess: '收起',
    tapInsert: '插入',
    tapCopy: '复制',
    tapInsertHint: '点按即可把符号插入到名字的光标处。',
    tapCopyHint: '点按只复制该符号。',
    platformLabel: '游戏或平台',
    nameLabel: '正在编辑的昵称',
    namePlaceholder: '例如:Shadow',
    styleLabel: '字体风格(12种)',
    characters: '个字符',
    copyNickname: '复制昵称',
    copied: '已复制',
    shuffle: '给我惊喜',
    symbolLibraryTitle: '符号目录',
    allSymbols: '全部',
    searchSymbols: '搜索符号',
    searchPlaceholder: '按符号或分类搜索',
    insertSymbol: '插入符号',
    clearName: '清除昵称',
    noSymbols: '没有找到符号。',
    mobileGames: '手机游戏',
    pcGames: 'PC 游戏',
    crossPlatformGames: '手机和 PC',
    copySymbol: '复制符号',
    customTitle: '手动调整',
    customDescription: '你可以在下方字段中粘贴任意 Unicode 符号。',
    leftLabel: '左侧前缀',
    rightLabel: '右侧后缀',
    variantsTitle: '可直接复制的昵称',
    variantsDescription: '选择字体风格，然后点按名字即可复制。',
    copyAll: '全部复制',
    localNotice: '在浏览器本地生成。保存前请先在游戏内测试结果。',
    error: '暂时无法复制。',
  },
  fr: {
    withinLimit: (length, limit) => `${length} caractères sur ${limit} (limite habituelle dans ce jeu)`,
    overLimit: (length, limit) => `${length} caractères : au-delà de la limite habituelle de ${limit} dans ce jeu`,
    showMore: (count) => `Afficher ${count} de plus`,
    showLess: 'Afficher moins',
    tapInsert: 'Insérer',
    tapCopy: 'Copier',
    tapInsertHint: 'Touchez un symbole pour l’ajouter au pseudo, à l’endroit du curseur.',
    tapCopyHint: 'Touchez un symbole pour le copier seul.',
    platformLabel: 'Jeu ou plateforme',
    nameLabel: 'Votre pseudo',
    namePlaceholder: 'Exemple : Shadow',
    styleLabel: 'Style de lettres (12)',
    characters: 'caractères',
    copyNickname: 'Copier le pseudo',
    copied: 'Copié',
    shuffle: 'Au hasard',
    symbolLibraryTitle: 'Catalogue de symboles',
    allSymbols: 'Tous',
    searchSymbols: 'Rechercher un symbole',
    searchPlaceholder: 'Symbole ou catégorie',
    insertSymbol: 'Insérer le symbole',
    clearName: 'Effacer le pseudo',
    noSymbols: 'Aucun symbole trouvé.',
    mobileGames: 'Jeux mobiles',
    pcGames: 'Jeux PC',
    crossPlatformGames: 'Mobile et PC',
    copySymbol: 'Copier le symbole',
    customTitle: 'Réglage manuel',
    customDescription: 'Collez n’importe quel symbole Unicode avant ou après le pseudo.',
    leftLabel: 'Avant le pseudo',
    rightLabel: 'Après le pseudo',
    variantsTitle: 'Pseudos prêts à copier',
    variantsDescription: 'Choisissez un style de lettres, puis touchez un pseudo pour le copier.',
    copyAll: 'Tout copier',
    localNotice: 'Tout est généré dans votre navigateur. Testez le pseudo dans le jeu avant de l’enregistrer.',
    error: 'Impossible de copier pour le moment.',
  },
};

const limitCodePoints = (value: string, limit: number): string =>
  Array.from(value).slice(0, limit).join('');

/** Categorical (never PII) description of what a copy action produced, for analytics. */
const copyFieldByActionId: Record<string, string> = {
  preview: 'nickname',
  symbol: 'symbol_text',
  all: 'variant_list',
};

const catalogCategoryIds: Array<NicknameSymbolCategoryId | 'all'> = [
  'all',
  ...nicknameSymbolCategories.map(({ id }) => id),
];

export function NicknameSymbolGeneratorTool({
  locale = 'pt-br',
  initialPlatformId,
}: Readonly<NicknameSymbolGeneratorToolProps>) {
  const ui = pickLocale(uiByLocale, locale);
  const defaultPlatform =
    getNicknameSymbolPlatformById(initialPlatformId ?? 'cod-mobile') ?? nicknameSymbolPlatforms[0];

  const [platformId, setPlatformId] = useState(defaultPlatform?.id ?? 'fortnite');
  const [baseName, setBaseName] = useState('Shadow');
  const [styleId, setStyleId] = useState<NicknameTextStyleId>('original');
  const [leftSymbol, setLeftSymbol] = useState('');
  const [rightSymbol, setRightSymbol] = useState('');
  const [categoryId, setCategoryId] = useState<NicknameSymbolCategoryId | 'all'>('popular');
  const [symbolSearch, setSymbolSearch] = useState('');
  const [lastSymbol, setLastSymbol] = useState('');
  const [tapAction, setTapAction] = useState<'insert' | 'copy'>('insert');
  const [showAllVariants, setShowAllVariants] = useState(false);
  const [copiedId, setCopiedId] = useState('');
  const [feedback, setFeedback] = useState('');
  const baseNameInputRef = useRef<HTMLInputElement>(null);
  const activeBaseNameInputRef = useRef<HTMLInputElement | null>(null);
  const categoryNavigationRef = useRef<HTMLDivElement>(null);
  const catalogSwipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const suppressCatalogClickRef = useRef(false);
  const baseNameSelectionRef = useRef({ start: 6, end: 6 });
  const hasStartedRef = useRef(false);
  const hasCompletedRef = useRef(false);

  useEffect(() => {
    // Scroll only the category strip. scrollIntoView would also move the whole page on load.
    const strip = categoryNavigationRef.current;
    const active = strip?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (!strip || !active) return;
    strip.scrollTo({ left: active.offsetLeft - strip.offsetLeft - (strip.clientWidth - active.clientWidth) / 2, behavior: 'smooth' });
  }, [categoryId]);

  const trackStarted = () => {
    if (hasStartedRef.current) {
      return;
    }
    hasStartedRef.current = true;
    trackEvent('tool_started', { tool: TOOL_ID.nicknameSymbolGenerator, locale });
  };

  const trackCompleted = (field: string) => {
    if (hasCompletedRef.current) {
      return;
    }

    hasCompletedRef.current = true;
    trackEvent('tool_completed', { tool: TOOL_ID.nicknameSymbolGenerator, locale, field });
  };

  const selectedPlatform =
    getNicknameSymbolPlatformById(platformId) ?? nicknameSymbolPlatforms[0];

  const symbolEntries = useMemo(() => {
    const query = symbolSearch.trim().toLocaleLowerCase(locale);
    const categories = categoryId === 'all'
      ? nicknameSymbolCategories
      : nicknameSymbolCategories.filter((category) => category.id === categoryId);
    const uniqueSymbols = new Map<string, { symbol: string; categoryName: string }>();

    categories.forEach((category) => {
      category.symbols.forEach((symbol) => {
        if (!uniqueSymbols.has(symbol)) {
          uniqueSymbols.set(symbol, {
            symbol,
            categoryName: pickLocale(category.labelByLocale, locale),
          });
        }
      });
    });

    return Array.from(uniqueSymbols.values()).filter(({ symbol, categoryName }) => {
      if (!query) {
        return true;
      }

      return (
        symbol.toLocaleLowerCase(locale).includes(query) ||
        categoryName.toLocaleLowerCase(locale).includes(query)
      );
    });
  }, [categoryId, locale, symbolSearch]);

  const platformGroups = [
    {
      category: 'mobile' as const,
      label: ui.mobileGames,
      platforms: nicknameSymbolPlatforms.filter((platform) => platform.deviceCategory === 'mobile'),
    },
    {
      category: 'pc' as const,
      label: ui.pcGames,
      platforms: nicknameSymbolPlatforms.filter((platform) => platform.deviceCategory === 'pc'),
    },
    {
      category: 'cross-platform' as const,
      label: ui.crossPlatformGames,
      platforms: nicknameSymbolPlatforms.filter(
        (platform) => platform.deviceCategory === 'cross-platform',
      ),
    },
  ];

  const preview = useMemo(
    () => composeSymbolNickname(baseName, leftSymbol, rightSymbol, styleId),
    [baseName, leftSymbol, rightSymbol, styleId],
  );

  const variants = useMemo(
    () =>
      buildNicknameSymbolVariants(
        baseName,
        platformId,
        styleId,
        nicknameFrameDefinitions.length,
      ),
    [baseName, platformId, styleId],
  );

  const copyText = async (value: string, actionId: string) => {
    trackStarted();

    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(actionId);
      setFeedback('');
      window.setTimeout(() => setCopiedId(''), 1800);

      const field = copyFieldByActionId[actionId] ?? 'variant';

      trackEvent('result_copied', { tool: TOOL_ID.nicknameSymbolGenerator, locale, field });

      // No explicit "generate" button in this live-preview tool: copying the
      // composed nickname or a ready-made variant is the real completion
      // signal (a bare symbol copy is a minor pick, not a full completion).
      if (actionId !== 'symbol') {
        trackCompleted(field);
      }
    } catch {
      setFeedback(ui.error);
      trackEvent('tool_error', {
        tool: TOOL_ID.nicknameSymbolGenerator,
        locale,
        error_type: 'processing_failed',
        action: 'copy',
      });
    }
  };

  const rememberBaseNameSelection = (input: HTMLInputElement) => {
    activeBaseNameInputRef.current = input;
    const start = Math.min(input.selectionStart ?? input.value.length, input.value.length);
    const end = Math.min(input.selectionEnd ?? start, input.value.length);
    baseNameSelectionRef.current = { start, end };
  };

  const restoreBaseNameCursor = (cursor: number) => {
    window.requestAnimationFrame(() => {
      const input = activeBaseNameInputRef.current ?? baseNameInputRef.current;
      input?.setSelectionRange(cursor, cursor);
    });
  };

  const updateBaseName = (input: HTMLInputElement) => {
    trackStarted();
    activeBaseNameInputRef.current = input;
    const nextValue = limitNicknameCharacters(input.value);
    setBaseName(nextValue);

    const start = Math.min(input.selectionStart ?? nextValue.length, nextValue.length);
    const end = Math.min(input.selectionEnd ?? start, nextValue.length);
    baseNameSelectionRef.current = { start, end };
  };

  const clearName = () => {
    trackStarted();
    setBaseName('');
    baseNameSelectionRef.current = { start: 0, end: 0 };
    restoreBaseNameCursor(0);
  };

  const selectPlatform = (nextPlatformId: string) => {
    const platform = getNicknameSymbolPlatformById(nextPlatformId);
    if (!platform || platform.id === platformId) {
      return;
    }

    trackStarted();
    setPlatformId(platform.id);
    trackEvent('mode_selected', {
      tool: TOOL_ID.nicknameSymbolGenerator,
      locale,
      mode: platform.id,
    });
  };

  const handleCatalogPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    catalogSwipeStartRef.current = { x: event.clientX, y: event.clientY };
  };

  const handleCatalogPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = catalogSwipeStartRef.current;
    catalogSwipeStartRef.current = null;

    if (!start || symbolSearch.trim()) {
      return;
    }

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;

    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) < Math.abs(deltaY) * 1.25) {
      return;
    }

    const currentIndex = catalogCategoryIds.indexOf(categoryId);
    const nextIndex = currentIndex + (deltaX < 0 ? 1 : -1);
    const nextCategoryId = catalogCategoryIds[nextIndex];

    suppressCatalogClickRef.current = true;
    window.setTimeout(() => {
      suppressCatalogClickRef.current = false;
    }, 350);

    if (nextCategoryId) {
      setCategoryId(nextCategoryId);
    }
  };

  const applyFrame = (frameId: string) => {
    const frame = getNicknameFrameById(frameId);
    if (
      !frame ||
      (frame.left === leftSymbol && frame.right === rightSymbol)
    ) {
      return;
    }

    trackStarted();

    trackEvent('format_selected', {
      tool: TOOL_ID.nicknameSymbolGenerator,
      locale,
      format: frame.id,
    });
    setLeftSymbol(frame.left);
    setRightSymbol(frame.right);
  };

  const applySymbol = (symbol: string) => {
    trackStarted();
    const selection = baseNameSelectionRef.current;
    const edit = insertNicknameTextAtSelection(
      baseName,
      symbol,
      selection.start,
      selection.end,
    );

    setBaseName(edit.value);
    baseNameSelectionRef.current = { start: edit.cursor, end: edit.cursor };
    restoreBaseNameCursor(edit.cursor);
  };

  const shufflePreset = () => {
    trackStarted();

    const frame = nicknameFrameDefinitions[
      Math.floor(Math.random() * nicknameFrameDefinitions.length)
    ];
    const style = nicknameTextStyles[Math.floor(Math.random() * nicknameTextStyles.length)];

    if (frame) {
      applyFrame(frame.id);
    }

    if (style) {
      setStyleId(style.id);
    }
  };

  const nameLimit = getNicknameNameLimit(platformId);
  const previewLength = countNicknameCharacters(preview);
  const overLimit = nameLimit !== null && previewLength > nameLimit;
  const visibleVariants = showAllVariants ? variants : variants.slice(0, 12);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
      <section className="space-y-4 p-4 md:p-5">
        <div className="grid gap-4 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <label className="block min-w-0 space-y-2">
          <span className="text-sm font-semibold text-slate-800">{ui.nameLabel}</span>
          <div className="flex gap-2">
            <input
              ref={baseNameInputRef}
              value={baseName}
              onChange={(event) => updateBaseName(event.currentTarget)}
              onFocus={(event) => rememberBaseNameSelection(event.currentTarget)}
              onSelect={(event) => rememberBaseNameSelection(event.currentTarget)}
              onKeyUp={(event) => rememberBaseNameSelection(event.currentTarget)}
              onBlur={(event) => rememberBaseNameSelection(event.currentTarget)}
              placeholder={ui.namePlaceholder}
              autoComplete="off"
              spellCheck={false}
              className="min-h-12 min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2.5 text-base text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
            />
            <button
              type="button"
              onClick={clearName}
              aria-label={ui.clearName}
              title={ui.clearName}
              className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-xl border border-slate-300 text-slate-600 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </label>
        <label className="block min-w-0 space-y-2">
          <span className="text-sm font-semibold text-slate-800">{ui.platformLabel}</span>
          <select
            value={platformId}
            onChange={(event) => selectPlatform(event.target.value)}
            className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
          >
            {platformGroups.map((group) => (
              <optgroup key={group.category} label={group.label}>
                {group.platforms.map((platform) => (
                  <option key={platform.id} value={platform.id}>
                    {platform.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-brand-200 bg-brand-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="break-all text-2xl font-bold leading-tight text-slate-900 md:text-3xl" aria-live="polite">
              {preview || ui.namePlaceholder}
            </p>
            <p className={cn('mt-1 text-xs font-medium', overLimit ? 'text-rose-700' : 'text-slate-600')}>
              {nameLimit === null
                ? `${previewLength} ${ui.characters}`
                : overLimit
                  ? ui.overLimit(previewLength, nameLimit)
                  : ui.withinLimit(previewLength, nameLimit)}
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button variant="secondary" onClick={shufflePreset} className="h-11 flex-1 sm:flex-none">
              <Shuffle className="mr-1.5 h-4 w-4" aria-hidden="true" />
              {ui.shuffle}
            </Button>
            <Button onClick={() => void copyText(preview, 'preview')} disabled={!preview} aria-live="polite" className="h-11 flex-1 sm:flex-none">
              {copiedId === 'preview' ? <Check className="mr-1.5 h-4 w-4" aria-hidden="true" /> : <Copy className="mr-1.5 h-4 w-4" aria-hidden="true" />}
              {copiedId === 'preview' ? ui.copied : ui.copyNickname}
            </Button>
          </div>
        </div>
        {feedback ? <p role="alert" className="text-sm font-medium text-rose-700">{feedback}</p> : null}
        <p className="text-sm leading-6 text-slate-600">{pickLocale(selectedPlatform?.guidanceByLocale, locale)}</p>
      </section>

      <section className="space-y-3 border-t border-slate-200 p-4 md:p-5">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{ui.variantsTitle}</h3>
          <p className="mt-0.5 text-sm leading-6 text-slate-600">{ui.variantsDescription}</p>
        </div>

        <div role="group" aria-label={ui.styleLabel} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
          {nicknameTextStyles.map((style) => (
            <button
              key={style.id}
              type="button"
              aria-pressed={styleId === style.id}
              aria-label={pickLocale(style.labelByLocale, locale)}
              title={pickLocale(style.labelByLocale, locale)}
              onClick={() => {
                trackStarted();
                setStyleId(style.id);
              }}
              className={cn(
                'min-h-10 shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                styleId === style.id
                  ? 'border-brand-300 bg-brand-50 text-brand-800'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
              )}
            >
              {composeSymbolNickname(limitNicknameCharacters(baseName, 10) || 'Shadow', '', '', style.id)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
          {visibleVariants.map((variant) => {
            const length = countNicknameCharacters(variant.value);
            const tooLong = nameLimit !== null && length > nameLimit;
            return (
              <button
                key={variant.id}
                type="button"
                onClick={() => {
                  applyFrame(variant.frameId);
                  void copyText(variant.value, variant.id);
                }}
                aria-label={`${ui.copyNickname}: ${variant.value}`}
                className="group flex min-h-14 min-w-0 items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-left transition hover:border-brand-300 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                <span className="min-w-0">
                  <span className="block break-all text-base font-semibold leading-6 text-slate-900">{variant.value}</span>
                  <span className={cn('block text-xs', tooLong ? 'text-rose-700' : 'text-slate-500')}>
                    {nameLimit === null ? length : `${length}/${nameLimit}`}
                  </span>
                </span>
                {copiedId === variant.id ? (
                  <Check className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-brand-600" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-2">
          {variants.length > 12 ? (
            <Button variant="secondary" onClick={() => setShowAllVariants((value) => !value)}>
              {showAllVariants ? ui.showLess : ui.showMore(variants.length - 12)}
            </Button>
          ) : null}
          <Button variant="ghost" onClick={() => void copyText(variants.map((variant) => variant.value).join('\n'), 'all')}>
            {copiedId === 'all' ? ui.copied : ui.copyAll}
          </Button>
        </div>
      </section>

      <section className="space-y-3 border-t border-slate-200 p-4 md:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">{ui.symbolLibraryTitle}</h3>
            <p className="mt-0.5 text-sm leading-6 text-slate-600">{tapAction === 'insert' ? ui.tapInsertHint : ui.tapCopyHint}</p>
          </div>
          <div role="group" aria-label={ui.symbolLibraryTitle} className="inline-flex shrink-0 self-start rounded-lg border border-slate-300 p-0.5">
            {(['insert', 'copy'] as const).map((action) => (
              <button
                key={action}
                type="button"
                aria-pressed={tapAction === action}
                onClick={() => setTapAction(action)}
                className={cn(
                  'h-9 rounded-md px-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                  tapAction === action ? 'bg-brand-50 text-brand-800' : 'text-slate-600 hover:bg-slate-50',
                )}
              >
                {action === 'insert' ? ui.tapInsert : ui.tapCopy}
              </button>
            ))}
          </div>
        </div>

        <label className="relative block">
          <span className="sr-only">{ui.searchSymbols}</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            value={symbolSearch}
            onChange={(event) => setSymbolSearch(event.target.value)}
            placeholder={ui.searchPlaceholder}
            autoComplete="off"
            className="min-h-11 w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
          />
        </label>

        <div
          ref={categoryNavigationRef}
          role="group"
          aria-label={ui.symbolLibraryTitle}
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:-mx-1 sm:px-1"
        >
          <button
            type="button"
            onClick={() => setCategoryId('all')}
            aria-pressed={categoryId === 'all'}
            className={
              'min-h-10 shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold transition ' +
              (categoryId === 'all'
                ? 'border border-brand-300 bg-brand-50 text-brand-800'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50')
            }
          >
            <span className="mr-1" aria-hidden="true">✦</span>
            {ui.allSymbols}
          </button>
          {nicknameSymbolCategories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setCategoryId(category.id)}
              aria-pressed={categoryId === category.id}
              className={
                'min-h-10 shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold transition ' +
                (categoryId === category.id
                  ? 'border border-brand-300 bg-brand-50 text-brand-800'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50')
              }
            >
              <span className="mr-1" aria-hidden="true">{category.symbols[0]}</span>
              {pickLocale(category.labelByLocale, locale)}
            </button>
          ))}
        </div>

        {symbolEntries.length ? (
          <div
            onPointerDown={handleCatalogPointerDown}
            onPointerUp={handleCatalogPointerUp}
            onPointerCancel={() => {
              catalogSwipeStartRef.current = null;
            }}
            className="grid max-h-[min(60vh,26rem)] touch-pan-y select-none grid-cols-6 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-10 lg:grid-cols-[repeat(14,minmax(0,1fr))]"
          >
            {symbolEntries.map(({ symbol }) => {
              const active = lastSymbol === symbol;
              return (
                <button
                  key={symbol}
                  type="button"
                  onClick={() => {
                    if (suppressCatalogClickRef.current) {
                      suppressCatalogClickRef.current = false;
                      return;
                    }
                    setLastSymbol(symbol);
                    if (tapAction === 'insert') applySymbol(symbol);
                    else void copyText(symbol, 'symbol');
                  }}
                  aria-label={`${tapAction === 'insert' ? ui.insertSymbol : ui.copySymbol}: ${symbol}`}
                  className={cn(
                    'flex aspect-square min-h-11 min-w-0 items-center justify-center overflow-hidden rounded-lg border text-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                    active ? 'border-brand-300 bg-brand-50 text-brand-800' : 'border-slate-200 bg-white text-slate-900 hover:border-brand-300 hover:bg-brand-50',
                  )}
                >
                  {active && tapAction === 'copy' && copiedId === 'symbol' ? <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" /> : symbol}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="rounded-xl bg-slate-50 px-4 py-6 text-center text-sm text-slate-600">
            {ui.noSymbols}
          </p>
        )}
      </section>

      <details className="group border-t border-slate-200">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 md:px-5 [&::-webkit-details-marker]:hidden">
          <span className="min-w-0">
            <span className="block text-base font-semibold text-slate-900">{ui.customTitle}</span>
            <span className="block text-sm text-slate-600">{ui.customDescription}</span>
          </span>
          <ChevronDown className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="grid gap-4 px-4 pb-4 sm:grid-cols-2 md:px-5 md:pb-5">
          <label className="space-y-2">
            <span className="text-sm font-semibold text-slate-800">{ui.leftLabel}</span>
            <input
              value={leftSymbol}
              onChange={(event) => {
                trackStarted();
                setLeftSymbol(limitCodePoints(event.target.value, 8));
              }}
              maxLength={8}
              className="min-h-11 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-lg text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
            />
          </label>
          <label className="space-y-2">
            <span className="text-sm font-semibold text-slate-800">{ui.rightLabel}</span>
            <input
              value={rightSymbol}
              onChange={(event) => {
                trackStarted();
                setRightSymbol(limitCodePoints(event.target.value, 8));
              }}
              maxLength={8}
              className="min-h-11 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-lg text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
            />
          </label>
        </div>
      </details>

      <p className="border-t border-slate-200 px-4 py-3 text-xs leading-5 text-slate-600 md:px-5">{ui.localNotice}</p>
    </div>
  );
}
