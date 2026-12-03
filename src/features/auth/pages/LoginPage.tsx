// import { LoginForm } from '../components/LoginForm';
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
// import { APP_NAME } from '@/config/constants';

// export default function LoginPage() {
//   return (
//     <div className="grid min-h-dvh place-items-center bg-muted/30 p-4">
//       <Card className="w-full max-w-sm">
//         <CardHeader className="text-center">
//           <CardTitle className="text-xl">{APP_NAME}</CardTitle>
//           <CardDescription>Staff sign in</CardDescription>
//         </CardHeader>
//         <CardContent>
//           <LoginForm />
//         </CardContent>
//       </Card>
//     </div>
//   );
// }
import { QrCode, ShieldCheck, Users, MessageCircle } from 'lucide-react';
import { LoginForm } from '../components/LoginForm';
import logo from '@/assets/celvz-logo.png';

const HIGHLIGHTS = [
  { icon: QrCode, label: 'QR check-in' },
  { icon: Users, label: 'Live counts' },
  { icon: MessageCircle, label: 'Follow-up' },
] as const;

export default function LoginPage() {
  return (
    <div className="grid min-h-dvh bg-card lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      {/* Form side */}
      <main className="flex flex-col px-6 pt-[max(2.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-12">
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-8 animate-in fade-in slide-in-from-bottom-2 duration-500 motion-reduce:animate-none">
          <img src={logo} alt="CELVZ Teens Church" className="mb-12 h-16 w-auto self-start" />

          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-[2.5rem]">Welcome back</h1>
          <p className="mt-3 mb-10 text-base text-muted-foreground">
            Sign in to scan, check in and manage attendance.
          </p>

          <LoginForm />

          <div className="mt-10 flex items-center justify-center gap-2 border-t border-border pt-6 text-sm text-muted-foreground">
            <ShieldCheck className="size-4" aria-hidden="true" />
            Protected staff access
          </div>
        </div>
      </main>

      {/* Brand side: desktop only */}
      <aside
        aria-hidden="true"
        className="relative hidden overflow-hidden bg-[linear-gradient(155deg,#14297e_0%,#0b1650_58%,#070d33_100%)] lg:flex lg:items-end lg:p-14"
      >
        {/* Orange glow from the logo, plus a faint dot grid for texture */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_95%,rgb(238_125_43/0.38),transparent_52%),radial-gradient(circle_at_10%_0%,rgb(108_133_245/0.35),transparent_45%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.09)_1px,transparent_1px)] [mask-image:linear-gradient(to_bottom,transparent,black_40%,black)] bg-[length:22px_22px]" />

        <div className="relative max-w-md text-white">
          <p className="text-sm font-medium tracking-[0.18em] text-white/60 uppercase">CELVZ Teens Church</p>
          <p className="mt-4 text-5xl leading-[1.05] font-bold tracking-tight">
            Every teen counted. Every Sunday.
          </p>
          <ul className="mt-8 flex flex-wrap gap-2.5">
            {HIGHLIGHTS.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-white/90 backdrop-blur"
              >
                <Icon className="size-4" />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
