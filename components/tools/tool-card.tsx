import Link from 'next/link';
import { ToolIcon } from '@/components/tools/tool-icon';
import type { ToolCatalogEntry } from '@/types/tool';

type ToolCardProps = Readonly<{
  tool: ToolCatalogEntry;
  headingLevel: 3 | 4 | 5;
  /** Short label such as "New". */
  badge?: string;
}>;

export function ToolCard({ tool, headingLevel, badge }: ToolCardProps) {
  const Heading = headingLevel === 3 ? 'h3' : headingLevel === 4 ? 'h4' : 'h5';

  return (
    <article className="group relative flex h-full min-w-0 gap-3 rounded-xl border border-slate-200 bg-white p-3.5 transition duration-200 hover:border-brand-300 hover:shadow-card focus-within:border-brand-300 focus-within:ring-2 focus-within:ring-brand-200 md:p-4">
      <ToolIcon toolId={tool.id} category={tool.category} />
      <div className="min-w-0 flex-1">
        <Heading className="text-[15px] font-semibold leading-5 tracking-tight text-slate-900 md:text-base md:leading-6">
          <Link
            href={tool.canonicalPath}
            prefetch={false}
            className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none group-hover:text-brand-800"
          >
            {tool.name}
          </Link>
          {badge ? (
            <span className="ml-2 inline-block rounded-full border border-brand-300 bg-brand-50 px-1.5 py-px align-middle text-[11px] font-semibold leading-4 text-brand-800">
              {badge}
            </span>
          ) : null}
        </Heading>
        <p className="mt-1 line-clamp-2 text-sm leading-5 text-slate-600">{tool.shortDescription}</p>
      </div>
    </article>
  );
}
