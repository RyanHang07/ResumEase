import { GEO_SOFTEN, geoGeometry, type GeoParams } from '@/lib/brand/geoLogo';
import { cn } from '@/lib/utils';

interface GeoMarkProps {
  params: GeoParams;
  size?: number;
  className?: string;
  /** Accessible name; leave empty when the visible title sits next to the mark. */
  title?: string;
}

/** Colors come from --logo-page (main) and --logo-flap (accent) in globals.css. */
export const GeoMark = ({ params, size = 32, className, title }: GeoMarkProps) => {
  const geometry = geoGeometry(params);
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
        {geometry.shapes.map(({ d, tone }) => {
          const color = tone === 'accent' ? 'var(--logo-flap)' : 'var(--logo-page)';
          return (
            <path
              key={d}
              d={d}
              fill={color}
              stroke={color}
              strokeWidth={GEO_SOFTEN}
              strokeLinejoin="round"
            />
          );
        })}
      </g>
    </svg>
  );
};
