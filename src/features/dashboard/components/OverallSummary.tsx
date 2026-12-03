import { formatPercent } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { AttendanceSummary } from '../services/statsService';

function Stat({ label, value, note, hero }: { label: string; value: string; note?: string; hero?: boolean }) {
  return (
    <div
      className={cn(
        // Phones: the main number gets a full row, the other two share the row below.
        // Wide screens: three columns separated by thin lines.
        hero ? 'col-span-2 sm:col-span-1' : 'max-sm:border-t max-sm:border-border max-sm:pt-5',
        'sm:border-l sm:border-border sm:pl-8 sm:first:border-l-0 sm:first:pl-0',
      )}
    >
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className={cn('mt-1 font-semibold tracking-tight text-foreground tabular-nums', hero ? 'text-5xl' : 'text-3xl')}>
        {value}
      </dd>
      {note && <p className="mt-1 text-xs text-muted-foreground">{note}</p>}
    </div>
  );
}

/** Both churches together for the chosen date. */
export function OverallSummary({ summary }: { summary: AttendanceSummary }) {
  const { total } = summary;
  return (
    <section aria-label="Both churches combined" className="rounded-2xl bg-card p-6 shadow-surface sm:p-7">
      <h2 className="mb-5 text-sm font-medium text-muted-foreground">Both churches together</h2>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 sm:gap-x-0">
        <Stat hero label="Checked in" value={total.attended.toLocaleString()} />
        <Stat label="On the list" value={total.roster.toLocaleString()} note="active members" />
        <Stat label="Turnout" value={formatPercent(total.turnout)} note="checked in ÷ on the list" />
      </dl>
    </section>
  );
}
