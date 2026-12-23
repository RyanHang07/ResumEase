import { EDGE_SOFTEN, LOGO_STROKE, logoGeometry, type LogoParams } from '@/lib/brand/logo';
import { cn } from '@/lib/utils';

interface LogoMarkProps {
  params: LogoParams;
  size?: number;
  className?: string;
  /** Accessible name; leave empty when a visible wordmark sits next to the mark. */
  title?: string;
}

/**
 * Colors come from --logo-page, --logo-flap and --logo-ink (globals.css),
 * so the mark follows the light and dark theme on its own.
 */
export const LogoMark = ({ params, size = 32, className, title }: LogoMarkProps) => {
  const geometry = logoGeometry(params);
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={cn('shrink-0', className)}
      role={title ? 'img' : undefined}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
    >
      <g transform={geometry.transform}>
        <path
          d={geometry.page}
          fill="var(--logo-page)"
          stroke="var(--logo-page)"
          strokeWidth={EDGE_SOFTEN}
          strokeLinejoin="round"
        />
        <path
          d={geometry.flap}
          fill="var(--logo-flap)"
          stroke="var(--logo-flap)"
          strokeWidth={EDGE_SOFTEN}
          strokeLinejoin="round"
        />
        {geometry.strokes.map(({ d, weight }) => (
          <path
            key={d}
            d={d}
            fill="none"
            stroke="var(--logo-ink)"
            strokeWidth={LOGO_STROKE * weight}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </g>
    </svg>
  );
};
