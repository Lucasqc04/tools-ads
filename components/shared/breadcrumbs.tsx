import Link from 'next/link';

type BreadcrumbItem = {
  name: string;
  href?: string;
};

type BreadcrumbsProps = {
  items: BreadcrumbItem[];
};

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className="mb-2 text-sm text-slate-600 md:mb-4">
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li key={item.name} className={`items-center gap-2 ${isLast && index > 0 ? 'hidden sm:flex' : 'flex'}`}>
              {index > 0 ? <span aria-hidden="true" className="text-slate-400">/</span> : null}
              {item.href && !isLast ? (
                <Link href={item.href} className="hover:text-slate-900">
                  {item.name}
                </Link>
              ) : (
                <span aria-current={isLast ? 'page' : undefined} className={isLast ? 'font-medium text-slate-900' : undefined}>
                  {item.name}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
