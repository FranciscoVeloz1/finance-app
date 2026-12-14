import { z } from 'zod';
import { authorizedRequest } from './authClient';
import {
  currentPeriodPurchasesSchema,
  periodSchema,
  periodsSchema,
  type CurrentPeriodPurchases,
  type Period,
  type PeriodPayload,
  type PredictionFormValues
} from '../types/finance';

const PERIODS_PATH = '/api/v1/finance/periods';

export function listPeriods(): Promise<Period[]> {
  return authorizedRequest(PERIODS_PATH, { schema: periodsSchema });
}

export function getCurrentPeriodPurchases(): Promise<CurrentPeriodPurchases> {
  return authorizedRequest(`${PERIODS_PATH}/current/purchases`, { schema: currentPeriodPurchasesSchema });
}

export function getPeriod(periodId: string): Promise<Period> {
  return authorizedRequest(`${PERIODS_PATH}/${periodId}`, { schema: periodSchema });
}

export function createPeriod(payload: PeriodPayload): Promise<Period> {
  return authorizedRequest(PERIODS_PATH, { method: 'POST', body: payload, schema: periodSchema });
}

export function updatePeriod(periodId: string, payload: PeriodPayload): Promise<Period> {
  return authorizedRequest(`${PERIODS_PATH}/${periodId}`, {
    method: 'PATCH',
    body: payload,
    schema: periodSchema
  });
}

export function savePrediction(periodId: string, payload: PredictionFormValues): Promise<Period> {
  return authorizedRequest(`${PERIODS_PATH}/${periodId}/prediction`, {
    method: 'PUT',
    body: payload,
    schema: periodSchema
  });
}

export function deletePeriod(periodId: string): Promise<void> {
  return authorizedRequest(`${PERIODS_PATH}/${periodId}`, { method: 'DELETE', schema: z.void() });
}
