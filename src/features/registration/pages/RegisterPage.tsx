import { useState } from 'react';
import { Link } from 'react-router-dom';
import { buttonVariants } from '@/components/ui/button';
import { ROUTES } from '@/config/routes';
import { getRememberedPass } from '@/features/pass';
import { RegistrationForm } from '../components/RegistrationForm';
import logo from '@/assets/celvz-logo.png';

export default function RegisterPage() {
  const [rememberedToken] = useState(() => getRememberedPass());

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500 motion-reduce:animate-none">
      {/* Same logo and placement as the login page */}
      <img src={logo} alt="CELVZ Teens Church" className="mb-4 block h-16 w-auto" />

      {rememberedToken && (
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-accent px-4 py-3">
          <p className="text-sm font-medium text-accent-foreground">You already have a pass on this phone.</p>
          <Link to={ROUTES.pass(rememberedToken)} className={buttonVariants({ size: 'sm' })}>
            Open it
          </Link>
        </div>
      )}

      <section>
        <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-[2.5rem]">Join the Family</h1>
        <p className="mt-3 text-base text-muted-foreground">
          Takes under a minute. You'll get a QR pass to scan at the door.
        </p>
        <div className="mt-8">
          <RegistrationForm />
        </div>
      </section>
    </div>
  );
}