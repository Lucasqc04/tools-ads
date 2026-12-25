import Link from 'next/link';
import type { HubLinkGroup } from '@/data/hub-links';

/** Compact list of all landing pages of a tool, shown once at the end of the tool page. */
export function HubLinks({ group }: Readonly<{ group: HubLinkGroup }>) {
  return (
    <section aria-labelledby="hub-links-title" className="space-y-3">
      <h2 id="hub-links-title" className="text-2xl font-bold tracking-tight text-slate-900">
        {group.title}
      </h2>
      <ul className="flex flex-wrap gap-x-4 gap-y-1">
        {group.links.map((link) => (
          <li key={link.path}>
            <Link
              href={link.path}
              prefetch={false}
              className="inline-block py-1.5 text-sm text-brand-700 underline-offset-4 hover:text-brand-800 hover:underline"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
