import { CHURCHES } from '@/config/churches';
import { formatPercent } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ChurchAttendance } from '../services/statsService';

/** One church's numbers for the chosen date. Church 1 is logo blue, Church 2 is logo orange, everywhere. */
export function ChurchStatCard({ data }: { data: ChurchAttendance }) {
  const style = CHURCHES[data.churchGroup];
  const turnoutPercent = Math.min(Math.round((data.turnout ?? 0) * 100), 100);

  return (
    <section aria-label={style.label} className={cn('space-y-5 rounded-2xl p-5 shadow-surface sm:p-6', style.soft)}>
      <h2 className={cn('text-sm font-semibold', style.text)}>{style.label}</h2>

      <p className="text-5xl font-semibold tracking-tight tabular-nums">
        {data.attended.toLocaleString()}
        <span className="ml-2 text-base font-normal text-muted-foreground">checked in</span>
      </p>

      <dl className="space-y-3 text-sm">
        <div className="flex items-baseline justify-between">
          <dt className="text-muted-foreground">Share of today's attendance</dt>
          <dd className="font-semibold tabular-nums">{formatPercent(data.share)}</dd>
        </div>
        <div>
          <div className="flex items-baseline justify-between">
            <dt className="text-muted-foreground">Turnout</dt>
            <dd className="font-semibold tabular-nums">
              {formatPercent(data.turnout)}
              <span className="ml-1 font-normal text-muted-foreground">
                of {data.roster.toLocaleString()}
              </span>
            </dd>
          </div>
          <div
            className="mt-2.5 h-2 overflow-hidden rounded-full bg-foreground/10"
            role="img"
            aria-label={`${turnoutPercent}% of ${style.label} came`}
          >
            <div className="h-full rounded-full transition-[width] duration-700 ease-out" style={{ width: `${turnoutPercent}%`, backgroundColor: style.chart }} />
          </div>
        </div>
      </dl>
    </section>
  );
}