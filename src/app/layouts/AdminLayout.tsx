import { Link, Outlet } from 'react-router-dom';
import { ScanLine } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { buttonVariants } from '@/components/ui/button';
import { ROUTES } from '@/config/routes';
import { AdminSidebar } from './components/AdminSidebar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { UserMenu } from './components/UserMenu';

export function AdminLayout() {
  return (
    <div className="min-h-dvh bg-muted/30">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 border-r bg-background md:block">
        <AdminSidebar />
      </aside>

      <div className="md:pl-60">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background/95 px-4 backdrop-blur">
          {/* Phones show the logo here; on desktop the sidebar already has the branding */}
          <Link
            to={ROUTES.admin.dashboard}
            className="rounded-md outline-none focus-visible:ring-4 focus-visible:ring-ring/25 md:hidden"
          >
            <BrandLogo className="h-8" />
          </Link>
          <span className="hidden md:block" />
          <div className="flex items-center gap-2">
            {/* Admin can scan too: same screen the ushers use */}
            <Link to={ROUTES.usher} className={buttonVariants({ size: 'sm' })}>
              <ScanLine className="mr-2 size-4" />
              Scan
            </Link>
            <UserMenu />
          </div>
        </header>

        {/* Bottom padding clears the docked mobile nav (bar height + the iPhone home-bar area) */}
        <main className="p-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:p-6 md:pb-6">
          <Outlet />
        </main>
      </div>

      <MobileBottomNav />
    </div>
  );
}