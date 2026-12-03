// import { useState } from 'react';
// import { useForm } from 'react-hook-form';
// import { zodResolver } from '@hookform/resolvers/zod';
// import { Eye, EyeOff, Loader2 } from 'lucide-react';
// import { Alert, AlertDescription } from '@/components/ui/alert';
// import { Button } from '@/components/ui/button';
// import { Input } from '@/components/ui/input';
// import { Label } from '@/components/ui/label';
// import { getErrorMessage } from '@/lib/error';
// import { useLogin } from '../hooks/useLogin';
// import { loginSchema, type LoginValues } from '../schemas/loginSchema';

// export function LoginForm() {
//   const [showPassword, setShowPassword] = useState(false);
//   const login = useLogin();

//   const {
//     register,
//     handleSubmit,
//     formState: { errors },
//   } = useForm<LoginValues>({
//     resolver: zodResolver(loginSchema),
//     defaultValues: { email: '', password: '' },
//   });

//   return (
//     <form onSubmit={handleSubmit((values) => login.mutate(values))} noValidate className="space-y-4">
//       {login.isError && (
//         <Alert variant="destructive">
//           <AlertDescription>{getErrorMessage(login.error)}</AlertDescription>
//         </Alert>
//       )}

//       <div className="space-y-2">
//         <Label htmlFor="email">Email</Label>
//         <Input
//           id="email"
//           type="email"
//           autoComplete="email"
//           inputMode="email"
//           aria-invalid={Boolean(errors.email)}
//           {...register('email')}
//         />
//         {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
//       </div>

//       <div className="space-y-2">
//         <Label htmlFor="password">Password</Label>
//         <div className="relative">
//           <Input
//             id="password"
//             type={showPassword ? 'text' : 'password'}
//             autoComplete="current-password"
//             className="pr-10"
//             aria-invalid={Boolean(errors.password)}
//             {...register('password')}
//           />
//           <button
//             type="button"
//             onClick={() => setShowPassword((v) => !v)}
//             className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground hover:text-foreground"
//             aria-label={showPassword ? 'Hide password' : 'Show password'}
//           >
//             {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
//           </button>
//         </div>
//         {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
//       </div>

//       <Button type="submit" className="w-full" disabled={login.isPending}>
//         {login.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
//         Sign in
//       </Button>
//     </form>
//   );
// }
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowUpRight, CircleAlert, Eye, EyeOff, Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getErrorMessage } from '@/lib/error';
import { useLogin } from '../hooks/useLogin';
import { loginSchema, type LoginValues } from '../schemas/loginSchema';

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const login = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  return (
    <form onSubmit={handleSubmit((values) => login.mutate(values))} noValidate className="space-y-7">
      {login.isError && (
        <Alert
          variant="destructive"
          className="animate-in fade-in slide-in-from-top-1 duration-300 motion-reduce:animate-none"
        >
          <CircleAlert aria-hidden="true" />
          <AlertTitle>Couldn&apos;t sign you in</AlertTitle>
          <AlertDescription>{getErrorMessage(login.error)}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-1">
        <Label htmlFor="email" className="text-sm font-medium text-foreground">
          Email address
        </Label>
        <Input
          id="email"
          type="email"
          variant="underline"
          autoComplete="email"
          inputMode="email"
          placeholder="name@example.com"
          aria-invalid={Boolean(errors.email)}
          {...register('email')}
        />
        {errors.email && <p className="pt-1 text-xs text-destructive">{errors.email.message}</p>}
      </div>

      <div className="space-y-1">
        <Label htmlFor="password" className="text-sm font-medium text-foreground">
          Password
        </Label>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            variant="underline"
            autoComplete="current-password"
            placeholder="Enter your password"
            className="pr-11"
            aria-invalid={Boolean(errors.password)}
            {...register('password')}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
          </button>
        </div>
        {errors.password && <p className="pt-1 text-xs text-destructive">{errors.password.message}</p>}
      </div>

      <Button type="submit" size="xl" className="w-full" disabled={login.isPending}>
        {login.isPending ? 'Signing in' : 'Sign in'}
        {login.isPending ? (
          <Loader2 className="size-[1.125rem] animate-spin" aria-hidden="true" />
        ) : (
          <ArrowUpRight
            className="size-[1.125rem] transition-transform duration-200 group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5"
            aria-hidden="true"
          />
        )}
      </Button>
    </form>
  );
}
