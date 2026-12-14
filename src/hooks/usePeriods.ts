import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createPeriod,
  deletePeriod,
  getPeriod,
  listPeriods,
  savePrediction,
  updatePeriod
} from '../api/periods';
import type { PeriodPayload, PredictionFormValues } from '../types/finance';

export const periodKeys = {
  all: ['periods'] as const,
  detail: (periodId: string) => {
    return ['periods', periodId] as const;
  }
};

export function usePeriods() {
  return useQuery({
    queryKey: periodKeys.all,
    queryFn: () => {
      return listPeriods();
    }
  });
}

export function usePeriod(periodId: string) {
  return useQuery({
    queryKey: periodKeys.detail(periodId),
    queryFn: () => {
      return getPeriod(periodId);
    },
    enabled: periodId !== ''
  });
}

export function useCreatePeriod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: PeriodPayload) => {
      return createPeriod(payload);
    },
    onSuccess: () => {
      return queryClient.invalidateQueries({ queryKey: periodKeys.all });
    }
  });
}

export function useUpdatePeriod(periodId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: PeriodPayload) => {
      return updatePeriod(periodId, payload);
    },
    onSuccess: () => {
      return queryClient.invalidateQueries({ queryKey: periodKeys.all });
    }
  });
}

export function useSavePrediction(periodId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: PredictionFormValues) => {
      return savePrediction(periodId, values);
    },
    onSuccess: () => {
      return queryClient.invalidateQueries({ queryKey: periodKeys.all });
    }
  });
}

export function useDeletePeriod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (periodId: string) => {
      return deletePeriod(periodId);
    },
    onSuccess: () => {
      return queryClient.invalidateQueries({ queryKey: periodKeys.all });
    }
  });
}
