import { ICON_SOFTEN, type IconConcept, type IconTone } from '@/lib/brand/iconConcepts';
import { cn } from '@/lib/utils';

interface IconMarkProps {
  concept: IconConcept;
  size?: number;
  className?: string;
  /** Accessible name; leave empty when the visible title sits next to the mark. */
  title?: string;
}

const TONE_VAR: Record<IconTone, string> = {
  main: 'var(--logo-page)',
  accent: 'var(--logo-flap)',
  ink: 'var(--logo-ink)',
};

export const IconMark = ({ concept, size = 32, className, title }: IconMarkProps) => (
  <svg
    viewBox="0 0 64 64"
    width={size}
    height={size}
    className={cn('shrink-0', className)}
    role={title ? 'img' : undefined}
    aria-label={title || undefined}
    aria-hidden={title ? undefined : true}
  >
    {concept.shapes.map(({ d, tone, stroke }) =>
      stroke ? (
        <path
          key={d}
          d={d}
          fill="none"
          stroke={TONE_VAR[tone]}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          key={d}
          d={d}
          fill={TONE_VAR[tone]}
          stroke={TONE_VAR[tone]}
          strokeWidth={ICON_SOFTEN}
          strokeLinejoin="round"
        />
      )
    )}
  </svg>
);
