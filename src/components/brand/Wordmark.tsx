import { Old_Standard_TT } from 'next/font/google';
import { cn } from '@/lib/utils';

// A modern-face serif in the spirit of Computer Modern, LaTeX's default type
const texSerif = Old_Standard_TT({ subsets: ['latin'], weight: ['400', '700'] });

interface WordmarkProps {
  className?: string;
}

/**
 * "ResumEase" set the way TeX sets its own logo: the capital E drops below the
 * baseline and kerns in on both sides. The text stays one word for screen readers.
 */
export const Wordmark = ({ className }: WordmarkProps) => (
  <span className={cn(texSerif.className, 'inline-block whitespace-nowrap', className)}>
    Resum
    <span className="relative inline-block translate-y-[0.22em] -mx-[0.07em]">E</span>
    ase
  </span>
);
