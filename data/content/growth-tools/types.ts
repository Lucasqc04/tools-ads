import type { FrontOnlyToolContent } from '@/data/content/front-only-tool-suite';
import type { AppLocale } from '@/lib/i18n/config';
import type { ToolCategory } from '@/types/tool';

export type GrowthToolId =
  | 'fancy-text-generator'
  | 'glitch-text-generator'
  | 'kaomoji-copy-paste'
  | 'discord-timestamp-generator'
  | 'sensitivity-converter'
  | 'cps-test'
  | 'reaction-time-test'
  | 'slowed-reverb-generator'
  | 'video-to-gif'
  | 'video-trimmer';

export type GrowthToolSeed = {
  id: GrowthToolId;
  slug: GrowthToolId;
  category: ToolCategory;
  relatedToolIds: string[];
  /** Every new tool ships translated in all five languages. */
  content: Record<AppLocale, FrontOnlyToolContent>;
};

type Block = [title: string, paragraphs: string[], list?: string[]];

type Draft = Pick<FrontOnlyToolContent, 'name' | 'shortDescription' | 'primaryKeyword' | 'searchIntent' | 'seoTitle' | 'seoDescription' | 'h1' | 'intro'> & {
  keywords: string[];
  blocks: Block[];
  faq: Array<[question: string, answer: string]>;
};

export const copy = ({ keywords, blocks, faq, ...rest }: Draft): FrontOnlyToolContent => ({
  ...rest,
  secondaryKeywords: keywords,
  contentBlocks: blocks.map(([title, paragraphs, list]) => ({ title, paragraphs, ...(list ? { list } : {}) })),
  faq: faq.map(([question, answer]) => ({ question, answer })),
});
