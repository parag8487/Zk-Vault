import type { LucideIcon } from 'lucide-react';
import { Check, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';

export type StepState = 'active' | 'locked' | 'done';

interface StepCardProps {
  step: number;
  title: string;
  description: string;
  icon: LucideIcon;
  state: StepState;
  badge?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/** One stage of the verification flow. Locked stages stay readable but inert. */
export function StepCard({ step, title, description, icon: Icon, state, badge, children, className }: StepCardProps) {
  return (
    <section
      aria-label={`Step ${step}: ${title}`}
      className={cn(
        'surface relative flex flex-col overflow-hidden transition-[border-color,box-shadow] duration-500',
        state === 'active' && 'border-accent/25 shadow-[0_0_0_1px_hsl(var(--accent)/0.08),0_30px_80px_-40px_hsl(var(--accent)/0.35)]',
        className
      )}
    >
      {state === 'active' && (
        <div aria-hidden className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-accent/60 to-transparent" />
      )}

      <header className="flex items-start gap-4 p-6 pb-0 sm:p-7 sm:pb-0">
        <div
          className={cn(
            'grid h-10 w-10 shrink-0 place-items-center rounded-xl border transition-colors',
            state === 'done' && 'border-accent/30 bg-accent/10 text-accent',
            state === 'active' && 'border-white/10 bg-white/[0.06] text-foreground',
            state === 'locked' && 'border-white/[0.06] bg-white/[0.02] text-muted-foreground/60'
          )}
        >
          {state === 'done' ? <Check className="h-[18px] w-[18px]" strokeWidth={2.5} /> : <Icon className="h-[18px] w-[18px]" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex h-5 items-center gap-2">
            <span className="font-mono text-[11px] tracking-wider text-muted-foreground">STEP {String(step).padStart(2, '0')}</span>
            {state === 'locked' && (
              <span className="inline-flex items-center gap-1 rounded-full border border-white/[0.07] px-2 py-0.5 text-[10px] font-medium leading-none text-muted-foreground">
                <Lock className="h-2.5 w-2.5" /> Locked
              </span>
            )}
            {state === 'done' && (
              <span className="rounded-full border border-accent/25 bg-accent/10 px-2 py-0.5 text-[10px] font-medium text-accent">Complete</span>
            )}
            {badge}
          </div>
          <h2 className="mt-1 text-lg font-semibold tracking-tight">{title}</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
        </div>
      </header>

      <div
        className={cn('flex flex-1 flex-col p-6 sm:p-7', state === 'locked' && 'pointer-events-none select-none opacity-45')}
        aria-disabled={state === 'locked'}
      >
        {children}
      </div>
    </section>
  );
}
