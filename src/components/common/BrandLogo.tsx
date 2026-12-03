import logo from '@/assets/celvz-logo.png';
import { APP_NAME } from '@/config/constants';
import { cn } from '@/lib/utils';

/** The CELVZ Teens Church logo, sized for headers. Pass a className to change the height. */
export function BrandLogo({ className }: { className?: string }) {
  return <img src={logo} alt={`${APP_NAME}, CELVZ Teens Church`} className={cn('h-10 w-auto select-none', className)} />;
}
