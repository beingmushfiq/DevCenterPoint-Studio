import React from 'react';
import { Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';

export interface Crumb {
  label: string;
  href?: string;
}

interface PageMastheadProps {
  eyebrow: string;
  title: string;
  description?: string;
  crumbs?: Crumb[];
  children?: React.ReactNode;
}

export const PageMasthead: React.FC<PageMastheadProps> = ({
  eyebrow,
  title,
  description,
  crumbs = [],
  children,
}) => {
  return (
    <section className="relative pt-32 pb-14 sm:pt-40 sm:pb-20 bg-[var(--bg-canvas)] text-[#19232D] dark:text-[#E9E3D8] border-b hairline-border overflow-hidden transition-colors duration-300">
      <div
        className="absolute inset-0 pointer-events-none z-0 opacity-45 editorial-grid [mask-image:radial-gradient(ellipse_at_top,black_15%,transparent_75%)]"
        aria-hidden="true"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#64748B] dark:text-[#8392A5]">
            <li>
              <Link href="/" className="hover:text-[#2E4AF9] dark:hover:text-[#59BFD1] transition-colors">
                Home
              </Link>
            </li>
            {crumbs.map((crumb, idx) => (
              <li key={`${crumb.label}-${idx}`} className="flex items-center gap-1.5">
                <ChevronRight className="w-3.5 h-3.5 opacity-50" />
                {crumb.href ? (
                  <Link
                    href={crumb.href}
                    className="hover:text-[#2E4AF9] dark:hover:text-[#59BFD1] transition-colors"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-[#19232D] dark:text-[#E9E3D8] font-semibold">{crumb.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>

        <div className="max-w-3xl space-y-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#D99B54]">
            {eyebrow}
          </p>

          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#19232D] dark:text-[#E9E3D8] leading-[1.1] text-balance">
            {title}
          </h1>

          <div className="amber-rule-left w-24" aria-hidden="true" />

          {description && (
            <p className="text-base sm:text-lg text-[#475569] dark:text-[#B8C2CC] leading-relaxed">
              {description}
            </p>
          )}
        </div>

        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
};

export default PageMasthead;
