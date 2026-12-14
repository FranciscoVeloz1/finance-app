import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { clearAccountPurchases, createPurchase, deletePurchase, listPurchases, updatePurchase } from '../api/purchases';
import type { PurchasePayload } from '../types/finance';
import { periodKeys } from './usePeriods';

export const purchaseKeys = {
  all: ['purchases'] as const,
  forPeriod: (periodId: string) => {
    return ['purchases', periodId] as const;
  }
};

// Every purchase moves what remains, so the period summary refreshes too.
function invalidatePurchaseQueries(queryClient: QueryClient): Promise<unknown> {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: purchaseKeys.all }),
    queryClient.invalidateQueries({ queryKey: periodKeys.all })
  ]);
}

export function usePurchases(periodId: string) {
  return useQuery({
    queryKey: purchaseKeys.forPeriod(periodId),
    queryFn: () => {
      return listPurchases(periodId);
    },
    enabled: periodId !== ''
  });
}

export function useCreatePurchase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: PurchasePayload) => {
      return createPurchase(payload);
    },
    onSuccess: () => {
      return invalidatePurchaseQueries(queryClient);
    }
  });
}

export function useUpdatePurchase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ purchaseId, payload }: { purchaseId: string; payload: PurchasePayload }) => {
      return updatePurchase(purchaseId, payload);
    },
    onSuccess: () => {
      return invalidatePurchaseQueries(queryClient);
    }
  });
}

export function useDeletePurchase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (purchaseId: string) => {
      return deletePurchase(purchaseId);
    },
    onSuccess: () => {
      return invalidatePurchaseQueries(queryClient);
    }
  });
}

export function useClearAccountPurchases() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (accountId: string) => {
      return clearAccountPurchases(accountId);
    },
    onSuccess: () => {
      return invalidatePurchaseQueries(queryClient);
    }
  });
}
