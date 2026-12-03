import { QrCode, Search } from 'lucide-react';
import { ChurchBadge } from '@/components/common/ChurchBadge';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Button } from '@/components/ui/button';
import type { AttendanceRow } from '@/features/attendance';
import { formatTime } from '@/lib/dates';

interface TodayCheckInFeedProps {
  rows: AttendanceRow[] | undefined;
  isPending: boolean;
  isError: boolean;
  onRetry: () => void;
}

const VISIBLE = 25;

/** Live list of who has checked in today, newest first. */
export function TodayCheckInFeed({ rows, isPending, isError, onRetry }: TodayCheckInFeedProps) {
  return (
    <section className="space-y-3" aria-label="Today's check-ins">
      <h2 className="px-1 text-sm font-semibold">Checked in today</h2>

      {isPending && (
        <div className="flex justify-center py-6">
          <LoadingSpinner />
        </div>
      )}

      {isError && !rows && (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-card p-4 text-sm shadow-surface">
          <span className="text-destructive">Couldn't load today's check-ins.</span>
          <Button size="sm" variant="outline" onClick={onRetry}>
            Retry
          </Button>
        </div>
      )}

      {rows && rows.length === 0 && (
        <div className="flex flex-col items-center px-6 py-10 text-center">
          {/* Soft concentric rings around the icon: calm, and a hint that something is about to happen */}
          <div className="relative grid size-20 place-items-center" aria-hidden="true">
            <span className="absolute inset-0 animate-pulse rounded-full bg-primary/5" />
            <span className="absolute inset-2.5 rounded-full bg-primary/10" />
            <span className="relative grid size-11 place-items-center rounded-full bg-primary text-primary-foreground">
              <QrCode className="size-5" />
            </span>
          </div>
          <h3 className="mt-5 text-base font-semibold">No check-ins yet</h3>
          <p className="mt-1 max-w-[16rem] text-sm text-muted-foreground">
            Scan a pass or search a name, and everyone you check in will appear here.
          </p>
        </div>
      )}

      {rows && rows.length > 0 && (
        <>
          <ul className="divide-y divide-border rounded-xl bg-card px-4 shadow-surface">
            {rows.slice(0, VISIBLE).map((row) => (
              <li key={row.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{row.fullName}</p>
                  <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                    <ChurchBadge church={row.churchGroup} />
                    <span>{formatTime(row.checkInTime)}</span>
                  </div>
                </div>
                {row.method === 'qr_scan' ? (
                  <QrCode className="size-4 shrink-0 text-muted-foreground" aria-label="Scanned" />
                ) : (
                  <Search className="size-4 shrink-0 text-muted-foreground" aria-label="Searched" />
                )}
              </li>
            ))}
          </ul>
          {rows.length > VISIBLE && (
            <p className="text-center text-xs text-muted-foreground">+ {rows.length - VISIBLE} earlier today</p>
          )}
        </>
      )}
    </section>
  );
}