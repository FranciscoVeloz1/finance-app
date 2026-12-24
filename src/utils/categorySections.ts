import type { AccountCategory, Purchase, PurchaseGroup } from '../types/finance';

export interface CategorySection {
  categoryId: string;
  categoryName: string;
  categoryLimit: string;
  purchases: Purchase[];
}

function purchasesForCategory(purchases: readonly Purchase[], categoryId: string): Purchase[] {
  return purchases.filter((purchase) => {
    return purchase.categoryId === categoryId;
  });
}

function leftoverSections(group: PurchaseGroup, assignedIds: ReadonlySet<string>): CategorySection[] {
  const leftovers: CategorySection[] = [];
  const seen = new Set<string>();

  for (const purchase of group.purchases) {
    if (assignedIds.has(purchase.categoryId) || seen.has(purchase.categoryId)) {
      continue;
    }

    seen.add(purchase.categoryId);
    leftovers.push({
      categoryId: purchase.categoryId,
      categoryName: purchase.categoryName,
      categoryLimit: '0.00',
      purchases: purchasesForCategory(group.purchases, purchase.categoryId)
    });
  }

  return leftovers;
}

function byCategoryName(left: { categoryName: string }, right: { categoryName: string }): number {
  return left.categoryName.localeCompare(right.categoryName);
}

// Assigned categories stay visible even with no purchases, so an unused limit is still on the sheet.
export function categorySections(group: PurchaseGroup): CategorySection[] {
  const assignedIds = new Set(
    group.categories.map((assignment: AccountCategory) => {
      return assignment.categoryId;
    })
  );
  const assigned = group.categories.map((assignment) => {
    return {
      categoryId: assignment.categoryId,
      categoryName: assignment.categoryName,
      categoryLimit: assignment.categoryLimit,
      purchases: purchasesForCategory(group.purchases, assignment.categoryId)
    };
  });

  return [...assigned, ...leftoverSections(group, assignedIds)].toSorted(byCategoryName);
}
