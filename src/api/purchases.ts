import { z } from 'zod';
import { authorizedRequest } from './authClient';
import {
  purchaseSchema,
  purchasesSchema,
  type Purchase,
  type PurchasePayload
} from '../types/finance';

const PURCHASES_PATH = '/api/v1/finance/purchases';
const ACCOUNTS_PATH = '/api/v1/finance/accounts';

export function listPurchases(periodId: string): Promise<Purchase[]> {
  return authorizedRequest(`${PURCHASES_PATH}?periodId=${encodeURIComponent(periodId)}`, {
    schema: purchasesSchema
  });
}

export function createPurchase(payload: PurchasePayload): Promise<Purchase> {
  return authorizedRequest(PURCHASES_PATH, { method: 'POST', body: payload, schema: purchaseSchema });
}

export function updatePurchase(purchaseId: string, payload: PurchasePayload): Promise<Purchase> {
  return authorizedRequest(`${PURCHASES_PATH}/${purchaseId}`, {
    method: 'PATCH',
    body: payload,
    schema: purchaseSchema
  });
}

export function deletePurchase(purchaseId: string): Promise<void> {
  return authorizedRequest(`${PURCHASES_PATH}/${purchaseId}`, { method: 'DELETE', schema: z.void() });
}

export function clearAccountPurchases(accountId: string): Promise<void> {
  return authorizedRequest(`${ACCOUNTS_PATH}/${accountId}/purchases`, { method: 'DELETE', schema: z.void() });
}
