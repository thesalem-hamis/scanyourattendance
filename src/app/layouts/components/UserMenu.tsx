import { useNavigate } from 'react-router-dom';
import { LogOut, Settings, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/config/routes';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useLogout, useSession } from '@/features/auth';

/**
 * Up to two initials, taken only from words that start with a letter. This skips things like
 * "(Admin)" or "-", so "Sam (Admin)" gives "S" instead of "S(". Returns '' when there are none.
 */
function getInitials(name: string): string {
  // An email address has no spaces: use the part before the @ instead of the whole thing
  const source = name.includes('@') ? name.split('@')[0].replace(/[._-]+/g, ' ') : name;
  return source
    .split(/\s+/)
    .filter((part) => /^\p{L}/u.test(part))
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export function UserMenu() {
  const auth = useSession();
  const logout = useLogout();
  const navigate = useNavigate();

  if (auth.status !== 'signedIn') return null;

  const name = auth.profile.full_name?.trim() || auth.session.user.email || 'Account';
  const initials = getInitials(name);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            size="icon"
            aria-label="Account menu"
            className={
              'size-9 rounded-full border-0 text-[0.8125rem] font-semibold tracking-wide text-primary-foreground ' +
              'bg-[linear-gradient(135deg,var(--primary),color-mix(in_oklab,var(--primary),white_30%))] ' +
              'shadow-md shadow-primary/30 ring-2 ring-primary/20 ring-offset-2 ring-offset-background ' +
              'transition-[box-shadow,scale,filter] duration-200 hover:shadow-lg hover:shadow-primary/40 hover:brightness-110 active:scale-95'
            }
          />
        }
      >
        {initials || <User className="size-4" aria-hidden="true" />}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {/* Base UI: a label must live inside a Group, otherwise it throws at runtime */}
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <div className="truncate font-medium">{name}</div>
            <div className="text-xs font-normal capitalize text-muted-foreground">{auth.role}</div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {auth.role === 'admin' && (
          <DropdownMenuItem onClick={() => navigate(ROUTES.admin.settings)}>
            <Settings className="mr-2 size-4" />
            Settings
          </DropdownMenuItem>
        )}
        {/* Base UI items use onClick. (onSelect is the browser's text-selection event) */}
        <DropdownMenuItem
          variant="destructive"
          className="mt-1 rounded-lg bg-destructive/10 px-2.5 py-2 font-medium transition-colors duration-200 data-[variant=destructive]:focus:bg-destructive/20"
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
        >
          <LogOut className="mr-2 size-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}