import type { Metadata } from 'next';
import Link from 'next/link';
import { LogoMark } from '@/components/brand/LogoMark';
import { Wordmark } from '@/components/brand/Wordmark';
import { BASE_LOGO, LOGO_VARIANTS, type LogoParams } from '@/lib/brand/logo';

export const metadata: Metadata = {
  title: 'Logo lab - ResumEase',
  robots: { index: false, follow: false },
};

const SIZES = [96, 48, 32, 16];

const describe = (params: LogoParams) =>
  (Object.keys(BASE_LOGO) as Array<keyof LogoParams>)
    .map((key) => `${key}: ${String(params[key])}`)
    .join(' · ');

const Swatch = ({ tone, params }: { tone: 'dark' | 'light'; params: LogoParams }) => (
  // Scoping the theme class here lets both palettes show side by side
  <div
    className={`${tone === 'dark' ? 'dark' : 'light-scope'} flex items-end gap-3 rounded-lg p-4`}
    style={{ background: tone === 'dark' ? '#1e1e2e' : '#f5f7fb' }}
  >
    {SIZES.map((size) => (
      <LogoMark key={size} params={params} size={size} />
    ))}
  </div>
);

export default function LogoLabPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-8 p-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">Logo lab</h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          One rounded base mark with a TeX-style lowered E, then six variants that each move
          exactly one parameter. The wordmark lowers the E in ResumEase the way TeX does. Open
          any card in the app to see it in the toolbar. Add <code>?logo=lines</code> for the first
          exploration or <code>?logo=legacy</code> for the current logo.
        </p>
      </header>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {LOGO_VARIANTS.map((variant) => (
          <li key={variant.id} className="space-y-3 rounded-xl border p-4">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-semibold">{variant.label}</h2>
              <Link
                href={`/?logo=${variant.id}`}
                className="text-sm text-primary underline-offset-4 hover:underline"
              >
                See it in the app
              </Link>
            </div>
            <p className="text-sm">{variant.change}</p>
            <Swatch tone="dark" params={variant.params} />
            <Swatch tone="light" params={variant.params} />
            <div className="flex items-center gap-2 rounded-lg border px-3 py-2">
              <LogoMark params={variant.params} size={28} />
              <Wordmark className="text-xl font-bold" />
            </div>
            <p className="font-mono text-[11px] text-muted-foreground">{describe(variant.params)}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
