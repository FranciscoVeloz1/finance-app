import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { createAccount, deleteAccount, listAccounts, updateAccount } from '../api/accounts';
import type { AccountFormValues } from '../types/finance';
import { periodKeys } from './usePeriods';
import { purchaseKeys } from './usePurchases';
import { currentPeriodKeys } from './useCurrentPeriod';

export const accountKeys = {
  all: ['accounts'] as const,
  forPeriod: (periodId: string) => {
    return ['accounts', periodId] as const;
  }
};

// Account changes move allocation, assigned limits, and which categories a purchase may use.
function invalidateAccountQueries(queryClient: QueryClient): Promise<unknown> {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: accountKeys.all }),
    queryClient.invalidateQueries({ queryKey: periodKeys.all }),
    queryClient.invalidateQueries({ queryKey: purchaseKeys.all }),
    queryClient.invalidateQueries({ queryKey: currentPeriodKeys.current })
  ]);
}

export function useAccounts(periodId: string) {
  return useQuery({
    queryKey: accountKeys.forPeriod(periodId),
    queryFn: () => {
      return listAccounts(periodId);
    },
    enabled: periodId !== ''
  });
}

export function useCreateAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: AccountFormValues) => {
      return createAccount(values);
    },
    onSuccess: () => {
      return invalidateAccountQueries(queryClient);
    }
  });
}

export function useUpdateAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ accountId, values }: { accountId: string; values: AccountFormValues }) => {
      return updateAccount(accountId, values);
    },
    onSuccess: () => {
      return invalidateAccountQueries(queryClient);
    }
  });
}

export function useDeleteAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (accountId: string) => {
      return deleteAccount(accountId);
    },
    onSuccess: () => {
      return invalidateAccountQueries(queryClient);
    }
  });
}
