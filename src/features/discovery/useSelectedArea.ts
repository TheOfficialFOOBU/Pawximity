import { useEffect, useRef, useState } from 'react';

import { getSelectedArea, saveSelectedArea } from './area-store';

export function useSelectedArea() {
  const [area, setArea] = useState('All Philippines');
  const changed = useRef(false);

  useEffect(() => {
    getSelectedArea().then((savedArea) => {
      if (!changed.current) setArea(savedArea);
    }).catch(() => {});
  }, []);

  async function selectArea(nextArea: string) {
    changed.current = true;
    setArea(nextArea);
    try {
      await saveSelectedArea(nextArea);
    } catch {
      // Keep the in-memory selection usable when local persistence is unavailable.
    }
  }

  return { area, selectArea };
}
