import { Outlet, useLocation } from 'react-router-dom';
import { BrandLogo } from '@/components/common/BrandLogo';
import { ROUTES } from '@/config/routes';

/** Shell for pages teens use without logging in (/register, /pass/:token). */
export function PublicLayout() {
  // The sign-up page carries its own big logo (like the login page), so it has no header bar
  const isRegister = useLocation().pathname === ROUTES.register;

  return (
    <div className="min-h-dvh bg-card">
      {!isRegister && (
        <header className="border-b border-border bg-card">
          <div className="mx-auto flex h-14 max-w-md items-center px-6">
            <BrandLogo />
          </div>
        </header>
      )}
      <main
        className={`mx-auto w-full max-w-md px-6 pb-[calc(2.5rem+env(safe-area-inset-bottom))] ${
          isRegister ? 'pt-[max(2.5rem,env(safe-area-inset-top))]' : 'pt-8'
        }`}
      >
        <Outlet />
      </main>
    </div>
  );
}