import { z } from 'zod';
import { authorizedRequest } from './authClient';
import { accountSchema, accountsSchema, type Account, type AccountFormValues } from '../types/finance';

const ACCOUNTS_PATH = '/api/v1/finance/accounts';

export function listAccounts(periodId: string): Promise<Account[]> {
  return authorizedRequest(`${ACCOUNTS_PATH}?periodId=${encodeURIComponent(periodId)}`, {
    schema: accountsSchema
  });
}

export function createAccount(values: AccountFormValues): Promise<Account> {
  return authorizedRequest(ACCOUNTS_PATH, { method: 'POST', body: values, schema: accountSchema });
}

export function updateAccount(accountId: string, values: AccountFormValues): Promise<Account> {
  return authorizedRequest(`${ACCOUNTS_PATH}/${accountId}`, {
    method: 'PATCH',
    body: values,
    schema: accountSchema
  });
}

export function deleteAccount(accountId: string): Promise<void> {
  return authorizedRequest(`${ACCOUNTS_PATH}/${accountId}`, { method: 'DELETE', schema: z.void() });
}
