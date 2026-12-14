import { useSyncExternalStore } from 'react';
import { getJustLogged, subscribeJustLogged } from '../utils/justLogged';

export function useJustLogged(): string | null {
  return useSyncExternalStore(subscribeJustLogged, getJustLogged);
}
