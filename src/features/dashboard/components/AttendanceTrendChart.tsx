import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CHURCHES, CHURCH_GROUPS } from '@/config/churches';
import { formatServiceDate } from '@/lib/dates';
import type { TrendPoint } from '../services/statsService';

/** Sunday by Sunday, each church side by side. Oldest on the left. */
export function AttendanceTrendChart({ data }: { data: TrendPoint[] }) {
  if (data.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
        No check-ins yet. The chart appears after your first Sunday.
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-2xl bg-card p-5 shadow-surface">
      <div
        role="img"
        aria-label={`Bar chart of attendance for the last ${data.length} service dates, for each church`}
      >
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }} barGap={4} barCategoryGap="18%">
            <CartesianGrid stroke="#e8e8ec" strokeDasharray="4 4" vertical={false} />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#6e6e73' }} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#6e6e73' }} />
            <Tooltip
              cursor={{ fill: 'rgba(20,41,126,0.05)' }}
              contentStyle={{
                borderRadius: 12,
                border: '1px solid #e8e8ec',
                boxShadow: '0 12px 28px -12px rgba(11,13,18,0.25)',
                fontSize: 13,
              }}
            />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 13, paddingTop: 8 }} />
            {CHURCH_GROUPS.map((group) => (
              <Bar
                key={group}
                dataKey={group}
                name={CHURCHES[group].label}
                fill={CHURCHES[group].chart}
                radius={[6, 6, 0, 0]}
                maxBarSize={64}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* The same numbers as text: for screen readers, and for reading exact values */}
      <details className="text-sm">
        <summary className="cursor-pointer font-medium">Show the numbers</summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-left">
            <thead className="text-muted-foreground">
              <tr>
                <th className="py-1 pr-4 font-medium">Date</th>
                {CHURCH_GROUPS.map((group) => (
                  <th key={group} className="py-1 pr-4 font-medium">
                    {group}
                  </th>
                ))}
                <th className="py-1 font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {[...data].reverse().map((point) => (
                <tr key={point.serviceDate} className="border-t">
                  <td className="py-1 pr-4">{formatServiceDate(point.serviceDate)}</td>
                  {CHURCH_GROUPS.map((group) => (
                    <td key={group} className="py-1 pr-4 tabular-nums">
                      {point[group]}
                    </td>
                  ))}
                  <td className="py-1 font-medium tabular-nums">{point.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
