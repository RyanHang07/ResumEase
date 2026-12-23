import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { GeoMark } from '@/components/brand/GeoMark';
import { IconMark } from '@/components/brand/IconMark';
import { ICON_CONCEPTS, RECOMMENDED_ICON } from '@/lib/brand/iconConcepts';
import { LogoMark } from '@/components/brand/LogoMark';
import { BASE_GEO, GEO_VARIANTS, type GeoParams } from '@/lib/brand/geoLogo';
import { BASE_LOGO, LOGO_VARIANTS, type LogoParams } from '@/lib/brand/logo';

export const metadata: Metadata = {
  title: 'Logo lab - ResumEase',
  robots: { index: false, follow: false },
};

const SIZES = [96, 48, 32, 16];

const describe = <T extends object>(base: T, params: T) =>
  (Object.keys(base) as Array<keyof T>).map((key) => `${String(key)}: ${String(params[key])}`).join(' · ');

const Swatch = ({ tone, render }: { tone: 'dark' | 'light'; render: (size: number) => ReactNode }) => (
  // Scoping the theme class here lets both palettes show side by side
  <div
    className={`${tone === 'dark' ? 'dark' : 'light-scope'} flex items-end gap-3 rounded-lg p-4`}
    style={{ background: tone === 'dark' ? '#1e1e2e' : '#f5f7fb' }}
  >
    {SIZES.map((size) => (
      <span key={size}>{render(size)}</span>
    ))}
  </div>
);

interface CardProps {
  id: string;
  label: string;
  change: string;
  spec: string;
  render: (size: number) => ReactNode;
}

const Card = ({ id, label, change, spec, render }: CardProps) => (
  <li className="space-y-3 rounded-xl border p-4">
    <div className="flex items-baseline justify-between gap-2">
      <h3 className="font-semibold">{label}</h3>
      <Link href={`/?logo=${id}`} className="text-sm text-primary underline-offset-4 hover:underline">
        See it in the app
      </Link>
    </div>
    <p className="text-sm">{change}</p>
    <Swatch tone="dark" render={render} />
    <Swatch tone="light" render={render} />
    <div className="flex items-center gap-2 rounded-lg border px-3 py-2">
      {render(28)}
      <span className="font-bold">ResumEase</span>
    </div>
    <p className="font-mono text-[11px] text-muted-foreground">{spec}</p>
  </li>
);

export default function LogoLabPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-10 p-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">Logo lab</h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Rounds 1 to 3 start from one base mark, and every variant moves exactly one parameter. Round 4 is a set of separate concepts.
          Open any card in the app to see it in the toolbar and browser tab. Add{' '}
          <code>?logo=legacy</code> for the current logo.
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Round 4: geometric icons that say what ResumEase does</h2>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Separate concepts this time, each drawn from the same rounded shapes and colors.
        </p>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ICON_CONCEPTS.map((c) => (
            <Card
              key={c.id}
              id={c.id}
              label={c.id === RECOMMENDED_ICON ? `${c.label} (recommended)` : c.label}
              change={c.idea}
              spec={c.id}
              render={(size) => <IconMark concept={c} size={size} />}
            />
          ))}
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Round 3: abstract geometry</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GEO_VARIANTS.map((v) => (
            <Card
              key={v.id}
              id={v.id}
              label={v.label}
              change={v.change}
              spec={describe<GeoParams>(BASE_GEO, v.params)}
              render={(size) => <GeoMark params={v.params} size={size} />}
            />
          ))}
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Round 2: rounded page with TeX&apos;s lowered E</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LOGO_VARIANTS.map((v) => (
            <Card
              key={v.id}
              id={v.id}
              label={v.label}
              change={v.change}
              spec={describe<LogoParams>(BASE_LOGO, v.params)}
              render={(size) => <LogoMark params={v.params} size={size} />}
            />
          ))}
        </ul>
      </section>
    </main>
  );
}
