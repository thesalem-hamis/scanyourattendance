import { Link, Outlet } from 'react-router-dom';
import { LayoutDashboard } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { buttonVariants } from '@/components/ui/button';
import { ROUTES } from '@/config/routes';
import { useSession } from '@/features/auth';
import { UserMenu } from './components/UserMenu';

/** Mobile-first shell for the check-in screen. Used by ushers and by the admin. */
export function UsherLayout() {
  const auth = useSession();
  const isAdmin = auth.status === 'signedIn' && auth.role === 'admin';

  return (
    <div className="min-h-dvh bg-muted/30">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background/95 px-4 backdrop-blur">
        <Link to={ROUTES.usher} className="flex items-center gap-3 rounded-md outline-none focus-visible:ring-4 focus-visible:ring-ring/25">
          <BrandLogo className="h-8" />
          <span className="border-l pl-3 text-xs font-medium text-muted-foreground">Check-in</span>
        </Link>
        <div className="flex items-center gap-2">
          {isAdmin && (
            <Link to={ROUTES.admin.dashboard} className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
              <LayoutDashboard className="mr-2 size-4" />
              Dashboard
            </Link>
          )}
          <UserMenu />
        </div>
      </header>

      <main className="mx-auto w-full max-w-lg p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <Outlet />
      </main>
    </div>
  );
}
