import { BRACES_STROKES, type MarkTone } from '@/lib/brand/appIcon';
import { cn } from '@/lib/utils';

const TONE_VAR: Record<MarkTone, string> = {
  main: 'var(--logo-page)',
  accent: 'var(--logo-flap)',
};

interface BrandMarkProps {
  size?: number;
  className?: string;
  /** Accessible name; leave empty when the visible ResumEase title sits next to it. */
  title?: string;
}

/** The braces mark; colors follow the light and dark theme through --logo-* vars. */
export const BrandMark = ({ size = 32, className, title }: BrandMarkProps) => (
  <svg
    viewBox="0 0 64 64"
    width={size}
    height={size}
    className={cn('shrink-0', className)}
    role={title ? 'img' : undefined}
    aria-label={title || undefined}
    aria-hidden={title ? undefined : true}
  >
    {BRACES_STROKES.map(({ d, tone, width }) => (
      <path
        key={d}
        d={d}
        fill="none"
        stroke={TONE_VAR[tone]}
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ))}
  </svg>
);
