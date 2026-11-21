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
    await saveSelectedArea(nextArea);
  }

  return { area, selectArea };
}
