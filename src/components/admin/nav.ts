'use client';
import { useEffect, useState } from 'react';

export const go = (hash: string) => {
  window.location.hash = hash;
};

export function useRoute() {
  const [hash, setHash] = useState('');
  useEffect(() => {
    const f = () => {
      setHash(window.location.hash || '#/');
      window.scrollTo(0, 0);
    };
    f();
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  return hash.replace(/^#/, '') || '/';
}
