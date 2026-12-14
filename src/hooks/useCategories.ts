import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createCategory, deleteCategory, listCategories, renameCategory } from '../api/categories';
import type { CategoryFormValues } from '../types/finance';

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

export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: CategoryFormValues) => {
      return createCategory(values);
    },
    onSuccess: () => {
      return queryClient.invalidateQueries({ queryKey: categoryKeys.all });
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
      return queryClient.invalidateQueries({ queryKey: categoryKeys.all });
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
      return queryClient.invalidateQueries({ queryKey: categoryKeys.all });
    }
  });
}
