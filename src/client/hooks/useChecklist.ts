// Which tasks are ticked off. Kept in this browser only; it survives a reload and is reset when a new plan is saved.
import { useCallback, useState } from 'react';
import { loadChecked, saveChecked } from '../lib/storage';

export function useChecklist(): { done: ReadonlySet<number>; toggle: (index: number) => void } {
  const [done, setDone] = useState<ReadonlySet<number>>(() => new Set(loadChecked()));
  const toggle = useCallback((index: number) => {
    setDone((current) => {
      const next = new Set(current);
      if (!next.delete(index)) next.add(index);
      saveChecked([...next]);
      return next;
    });
  }, []);
  return { done, toggle };
}
