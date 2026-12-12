import { Comparison } from '@/games/wow/classic/hooks/useComparison.ts';
import './compare-actions.css';

/** o7gg's buttons under the table: start picking two characters, then compare them. */
export function CompareActions({ comparison }: Readonly<{ comparison: Comparison }>) {
  const { isPicking, pair, start, stop, open } = comparison;

  return (
    <div className="compare-actions">
      <button type="button" onClick={isPicking ? stop : start}>
        {isPicking ? 'Cancel' : 'Compare Characters'}
      </button>
      {pair && (
        <button type="button" className="compare-actions-go" onClick={open}>
          Compare
        </button>
      )}
    </div>
  );
}
