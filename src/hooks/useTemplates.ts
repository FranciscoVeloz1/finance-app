import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createTemplate, deleteTemplate, listTemplates, updateTemplate } from '../api/templates';
import type { TemplateFormValues } from '../types/finance';

export const templateKeys = {
  all: ['purchase-templates'] as const
};

export function useTemplates() {
  return useQuery({
    queryKey: templateKeys.all,
    queryFn: () => {
      return listTemplates();
    }
  });
}

export function useCreateTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: TemplateFormValues) => {
      return createTemplate(values);
    },
    onSuccess: () => {
      return queryClient.invalidateQueries({ queryKey: templateKeys.all });
    }
  });
}

export function useUpdateTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ templateId, values }: { templateId: string; values: TemplateFormValues }) => {
      return updateTemplate(templateId, values);
    },
    onSuccess: () => {
      return queryClient.invalidateQueries({ queryKey: templateKeys.all });
    }
  });
}

export function useDeleteTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (templateId: string) => {
      return deleteTemplate(templateId);
    },
    onSuccess: () => {
      return queryClient.invalidateQueries({ queryKey: templateKeys.all });
    }
  });
}
