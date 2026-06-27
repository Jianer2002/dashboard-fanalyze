import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface DashboardCardProps {
  title?: string;
  /** Small numbered/letter chip shown before the title. */
  badge?: string | number;
  /** Icon shown before the title (after the badge). */
  icon?: ReactNode;
  /** Optional element rendered on the right side of the header. */
  action?: ReactNode;
  /** Optional subtitle under the title. */
  subtitle?: string;
  className?: string;
  /** Remove inner padding (for edge-to-edge content like feeds). */
  flush?: boolean;
  children: ReactNode;
}

/** Shared card chrome used across every dashboard feature card. */
export default function DashboardCard({
  title,
  badge,
  icon,
  action,
  subtitle,
  className,
  flush = false,
  children,
}: DashboardCardProps) {
  return (
    <section
      className={cn(
        'fz-card rounded-xl border border-border bg-card shadow-sm shadow-black/20',
        className,
      )}
    >
      {(title || action) && (
        <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            {badge !== undefined && (
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-primary/15 text-[11px] font-bold text-primary">
                {badge}
              </span>
            )}
            {icon && <span className="shrink-0 text-primary">{icon}</span>}
            <div className="min-w-0">
              {title && (
                <h2 className="text-[13px] font-semibold uppercase tracking-wide text-white/80">
                  {title}
                </h2>
              )}
              {subtitle && <p className="truncate text-xs text-white/40">{subtitle}</p>}
            </div>
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </header>
      )}
      <div className={cn(flush ? '' : 'p-4')}>{children}</div>
    </section>
  );
}
