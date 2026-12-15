import React from 'react';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  view?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  onNavigate?: (pathOrView: string) => void;
  variant?: 'light' | 'dark';
}

export default function Breadcrumbs({
  items,
  onNavigate,
  variant = 'light',
}: BreadcrumbsProps) {
  const handleClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    item: BreadcrumbItem
  ) => {
    if (!onNavigate) return;
    event.preventDefault();
    if (item.view) {
      onNavigate(item.view);
    } else if (item.href) {
      onNavigate(item.href === '/' ? 'home' : item.href.replace(/^\/+/, ''));
    }
  };

  const baseTextClass =
    variant === 'dark' ? 'text-[#FAF6F0]/75' : 'text-[#8E7C74]';
  const linkHoverClass =
    variant === 'dark' ? 'hover:text-[#FAF6F0]' : 'hover:text-[#2E221C]';
  const activeTextClass =
    variant === 'dark' ? 'text-[#FAF6F0] font-bold' : 'text-[#2E221C] font-bold';

  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex flex-wrap items-center gap-1.5 text-xs sm:text-sm ${baseTextClass}`}
    >
      <a
        href="/"
        onClick={(e) => handleClick(e, { label: 'Home', href: '/', view: 'home' })}
        className={`${linkHoverClass} transition-colors`}
      >
        Home
      </a>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={`${item.label}-${idx}`}>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" aria-hidden="true" />
            {isLast || !item.href ? (
              <span className={activeTextClass} aria-current={isLast ? 'page' : undefined}>
                {item.label}
              </span>
            ) : (
              <a
                href={item.href}
                onClick={(e) => handleClick(e, item)}
                className={`${linkHoverClass} transition-colors`}
              >
                {item.label}
              </a>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
