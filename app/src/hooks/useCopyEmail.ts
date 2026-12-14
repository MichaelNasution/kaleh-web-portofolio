import { useCallback, useEffect, useRef, useState } from 'react';
import { profileData } from '../data/profile';

export type CopyEmailState = 'idle' | 'copied' | 'failed';

/**
 * Menyalin alamat email publik ke clipboard dengan state umpan balik
 * yang otomatis kembali ke idle setelah 2,2 detik.
 */
export function useCopyEmail() {
  const email = profileData.email.trim();
  const [state, setState] = useState<CopyEmailState>('idle');
  const timerRef = useRef<number>(0);

  const copy = useCallback(async () => {
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      setState('copied');
    } catch {
      setState('failed');
    }
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setState('idle');
    }, 2200);
  }, [email]);

  useEffect(() => {
    return () => window.clearTimeout(timerRef.current);
  }, []);

  return {
    email,
    available: Boolean(email),
    state,
    copy,
  };
}
