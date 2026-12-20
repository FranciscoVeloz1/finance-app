import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { createCategory, deleteCategory, listCategories, renameCategory } from '../api/categories';
import type { CategoryFormValues } from '../types/finance';
import { accountKeys } from './useAccounts';
import { currentPeriodKeys } from './useCurrentPeriod';
import { purchaseKeys } from './usePurchases';

export const categoryKeys = {
  all: ['categories'] as const
};

export function useCategories() {
  return useQuery({
    queryKey: categoryKeys.all,
    queryFn: () => {
      return listCategories();
    }
  });
}

function invalidateCategoryQueries(queryClient: QueryClient): Promise<unknown> {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: categoryKeys.all }),
    queryClient.invalidateQueries({ queryKey: accountKeys.all }),
    queryClient.invalidateQueries({ queryKey: purchaseKeys.all }),
    queryClient.invalidateQueries({ queryKey: currentPeriodKeys.current })
  ]);
}

export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: CategoryFormValues) => {
      return createCategory(values);
    },
    onSuccess: () => {
      return invalidateCategoryQueries(queryClient);
    }
  });
}

export function useRenameCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ categoryId, values }: { categoryId: string; values: CategoryFormValues }) => {
      return renameCategory(categoryId, values);
    },
    onSuccess: () => {
      return invalidateCategoryQueries(queryClient);
    }
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (categoryId: string) => {
      return deleteCategory(categoryId);
    },
    onSuccess: () => {
      return invalidateCategoryQueries(queryClient);
    }
  });
}
