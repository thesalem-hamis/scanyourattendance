import { Link, matchPath, NavLink, useLocation } from 'react-router-dom';
import { ScanLine } from 'lucide-react';
import { ADMIN_NAV_ITEMS, type NavItem } from '@/config/constants';
import { ROUTES } from '@/config/routes';
import { cn } from '@/lib/utils';

// Settings lives in the account menu on phones, which frees the centre slot for Scan.
const TABS = ADMIN_NAV_ITEMS.filter((item) => item.to !== ROUTES.admin.settings);
const LEFT_TABS = TABS.slice(0, 2);
const RIGHT_TABS = TABS.slice(2);
// Column order in the bar: two tabs, the Scan slot in the middle, two tabs.
const COLUMNS: readonly (NavItem | null)[] = [...LEFT_TABS, null, ...RIGHT_TABS];

// Every slot is the same size: a 48px circle.
const SLOT =
  'relative z-10 grid size-12 place-items-center rounded-full outline-none focus-visible:ring-4 focus-visible:ring-ring/25';

function NavTab({ label, to, icon: Icon, end }: NavItem) {
  return (
    <NavLink
      to={to}
      end={end}
      aria-label={label}
      title={label}
      className={({ isActive }) =>
        cn(
          SLOT,
          'transition-[color,scale] duration-300 ease-out active:scale-90',
          isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
        )
      }
    >
      {({ isActive }) => (
        <Icon
          className="size-[1.375rem] transition-all duration-300"
          strokeWidth={isActive ? 2.25 : 1.75}
          aria-hidden="true"
        />
      )}
    </NavLink>
  );
}

/** Glass navigation bar docked to the bottom of the screen on phones. Hidden on desktop, where the sidebar takes over. */
export function MobileBottomNav() {
  const { pathname } = useLocation();
  const activeColumn = COLUMNS.findIndex(
    (item) => item !== null && matchPath({ path: item.to, end: Boolean(item.end) }, pathname) !== null,
  );

  return (
    <nav
      aria-label="Main"
      className={cn(
        // Docked: full width, flush with the bottom edge, rounded only at the top. The bottom padding
        // keeps the icons clear of the iPhone home bar while the glass still fills the screen edge.
        'fixed inset-x-0 bottom-0 z-30 rounded-t-[1.75rem] border-t px-2 pb-[env(safe-area-inset-bottom)]',
        'animate-in fade-in duration-500 motion-reduce:animate-none md:hidden',
        // Same glass as before: a touch see-through so the page blurs softly underneath.
        'bg-background/90 backdrop-blur-xl backdrop-saturate-150',
        // Glass edge: a clear grey border, a soft white inner edge, and shadows cast upward.
        'border-foreground/20',
        'shadow-[inset_0_1px_0_rgb(255_255_255/0.85),0_-2px_4px_rgb(11_13_18/0.03),0_-12px_24px_-8px_rgb(11_13_18/0.12)]',
        'dark:border-white/20 dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_-12px_24px_-8px_rgb(0_0_0/0.5)]',
      )}
    >
      <div className="relative mx-auto grid h-[4.25rem] max-w-md grid-cols-5 place-items-center px-2">
        {/* Sliding highlight: glides to whichever tab is active, like the iPhone tab bar */}
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute top-1/2 size-12 -translate-y-1/2 rounded-full bg-primary/15 ring-1 ring-inset ring-primary/25',
            'transition-[left,opacity] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none',
            activeColumn === -1 ? 'opacity-0' : 'opacity-100',
          )}
          style={{ left: `calc(0.5rem + (100% - 1rem) * ${(Math.max(activeColumn, 0) + 0.5) / 5} - 1.5rem)` }}
        />

        {LEFT_TABS.map((item) => (
          <NavTab key={item.to} {...item} />
        ))}

        {/* Centre action: opens the scanner. Solid blue with a gentle pulse so it is the most prominent item. */}
        <Link
          to={ROUTES.usher}
          aria-label="Scan attendance"
          title="Scan"
          className={cn(
            SLOT,
            'bg-primary text-primary-foreground transition-[background-color,scale] duration-300 ease-out hover:bg-[color-mix(in_oklab,var(--primary),var(--foreground)_14%)] active:scale-90',
          )}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 rounded-full bg-primary animate-scan-pulse motion-reduce:hidden"
          />
          <ScanLine className="size-[1.375rem]" strokeWidth={2} aria-hidden="true" />
        </Link>

        {RIGHT_TABS.map((item) => (
          <NavTab key={item.to} {...item} />
        ))}
      </div>
    </nav>
  );
}