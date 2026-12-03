import { forwardRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { APP_NAME } from '@/config/constants';
import { CHURCHES } from '@/config/churches';
import { buildPassUrl } from '@/lib/qr';
import { cn } from '@/lib/utils';
import type { Pass } from '../services/passService';

interface DigitalPassProps {
  pass: Pass;
  className?: string;
}

/**
 * The pass card, styled like a wallet card. Colours are fixed (not theme-based) so the QR code
 * stays black-on-white and scannable, and the saved image looks the same in dark mode.
 */
export const DigitalPass = forwardRef<HTMLDivElement, DigitalPassProps>(function DigitalPass(
  { pass, className },
  ref,
) {
  const church = CHURCHES[pass.churchGroup];

  return (
    <div
      ref={ref}
      className={cn(
        'w-full max-w-xs overflow-hidden rounded-[1.75rem] bg-white text-neutral-900 ring-1 ring-black/10',
        'animate-in fade-in slide-in-from-bottom-3 duration-500 motion-reduce:animate-none',
        className,
      )}
    >
      {/* Header band: the church colour with a soft light falling from the top corner */}
      <div
        className={cn(
          'px-6 pt-5 pb-6',
          'bg-[radial-gradient(120%_140%_at_100%_0%,rgb(255_255_255/0.24),transparent_55%)]',
          church.solid,
        )}
      >
        <p className="text-[0.7rem] font-medium tracking-[0.2em] uppercase opacity-80">{APP_NAME}</p>
        <p className="mt-1 text-xl font-semibold tracking-tight">{church.label}</p>
      </div>

      <div className="space-y-6 bg-linear-to-b from-white to-neutral-50 px-6 pt-7 pb-7 text-center">
        <div>
          <h2 className="text-2xl leading-tight font-semibold tracking-tight">{pass.fullName}</h2>
          <p className="mt-1.5 font-mono text-sm tracking-[0.14em] text-neutral-500">{pass.memberCode}</p>
        </div>

        {/* The white border around the code is the quiet zone scanners need: keep it. */}
        <div className="mx-auto w-fit rounded-2xl bg-white p-4 ring-1 ring-neutral-200">
          <QRCodeSVG
            value={buildPassUrl(pass.qrToken)}
            size={200}
            level="M"
            bgColor="#ffffff"
            fgColor="#000000"
            title="Your check-in QR code"
          />
        </div>

        <p className="text-xs text-neutral-500">Show this QR code at the door every Sunday</p>
      </div>
    </div>
  );
});
