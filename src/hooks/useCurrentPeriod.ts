import { useQuery } from '@tanstack/react-query';
import { getCurrentPeriodPurchases } from '../api/periods';

// Lives under the periods prefix, so period and purchase mutations refresh the home view too.
export const currentPeriodKeys = {
  current: ['periods', 'current'] as const
};

export function useCurrentPeriodPurchases() {
  return useQuery({
    queryKey: currentPeriodKeys.current,
    queryFn: () => {
      return getCurrentPeriodPurchases();
    }
  });
}
