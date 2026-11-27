'use client';

import { format } from 'date-fns';
import { History } from 'lucide-react';
import type { VerificationRecord } from './kyc-dashboard';
import { cn } from '@/lib/utils';

export function VerificationHistory({ history }: { history: VerificationRecord[] }) {
  return (
    <section id="history" className="surface scroll-mt-24 overflow-hidden">
      <header className="flex items-center justify-between gap-4 border-b border-white/[0.06] px-6 py-5 sm:px-7">
        <div className="flex items-center gap-3">
          <History className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold">Activity</h2>
        </div>
        <span className="font-mono text-[11px] text-muted-foreground">this session · {history.length}</span>
      </header>

      {history.length === 0 ? (
        <p className="px-6 py-10 text-center text-sm text-muted-foreground sm:px-7">Proofs you share will be listed here.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="text-left font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                <th className="px-6 py-3 font-normal sm:px-7">Verifier</th>
                <th className="px-3 py-3 font-normal">Claims</th>
                <th className="px-3 py-3 font-normal">Result</th>
                <th className="px-6 py-3 text-right font-normal sm:px-7">Time</th>
              </tr>
            </thead>
            <tbody>
              {history.map((item) => (
                <tr key={item.id} className="border-t border-white/[0.05] transition-colors hover:bg-white/[0.02]">
                  <td className="px-6 py-3.5 font-medium sm:px-7">{item.verifier}</td>
                  <td className="px-3 py-3.5">
                    <div className="flex flex-wrap gap-1.5">
                      {item.attributes.map((attr) => (
                        <span key={attr} className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 text-xs text-muted-foreground">
                          {attr}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-3.5">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium',
                        item.status === 'verified' ? 'bg-accent/10 text-accent' : 'bg-destructive/10 text-destructive'
                      )}
                    >
                      <span className={cn('h-1.5 w-1.5 rounded-full', item.status === 'verified' ? 'bg-accent' : 'bg-destructive')} />
                      {item.status === 'verified' ? 'Accepted' : 'Rejected'}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-right font-mono text-xs text-muted-foreground sm:px-7">{format(item.date, 'HH:mm:ss')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
