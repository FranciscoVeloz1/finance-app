import type { Account, Purchase, PurchaseFormValues, PurchasePayload } from '../types/finance';
import { fromLocalInputValue, toLocalInputValue } from './dateTime';
import { readLastPurchaseChoice } from './lastPurchaseChoice';

interface OptionLike {
  value: string;
}

export function categoryOptionsForAccount(account: Account | undefined): OptionLike[] {
  if (account === undefined) {
    return [];
  }

  return account.categories.map((assignment) => {
    return { value: assignment.categoryId };
  });
}

export function toPurchaseFormValues(purchase: Purchase): PurchaseFormValues {
  return {
    accountId: purchase.accountId,
    categoryId: purchase.categoryId,
    purchaseName: purchase.purchaseName,
    price: purchase.price,
    purchasedAt: toLocalInputValue(purchase.purchasedAt),
    comments: purchase.comments
  };
}

export function toPurchasePayload(values: PurchaseFormValues): PurchasePayload {
  return {
    accountId: values.accountId,
    categoryId: values.categoryId,
    purchaseName: values.purchaseName,
    price: values.price,
    purchasedAt: fromLocalInputValue(values.purchasedAt),
    comments: values.comments
  };
}

function pickChoice(
  options: readonly OptionLike[],
  remembered: string | undefined
): string {
  if (options.length === 1) {
    return options[0]?.value ?? '';
  }

  const stillExists = options.some((option) => {
    return option.value === remembered;
  });

  return stillExists && remembered !== undefined ? remembered : '';
}

// New purchases default to now, and to the account and category used last, so the common case is an amount and a name.
export function newPurchaseFormValues(accounts: readonly Account[], now: Date = new Date()): PurchaseFormValues {
  const last = readLastPurchaseChoice();
  const accountOptions = accounts.map((account) => {
    return { value: account.id };
  });
  const accountId = pickChoice(accountOptions, last?.accountId);
  const account = accounts.find((candidate) => {
    return candidate.id === accountId;
  });

  return {
    accountId,
    categoryId: pickChoice(categoryOptionsForAccount(account), last?.categoryId),
    purchaseName: '',
    price: '',
    purchasedAt: toLocalInputValue(now.toISOString()),
    comments: ''
  };
}
