import { useState } from 'react';
import { useClearAccountPurchases, useDeletePurchase } from '../../hooks/usePurchases';
import type { Purchase, PurchaseGroup } from '../../types/finance';
import { categorySections } from '../../utils/categorySections';
import { formatShortDateTime } from '../../utils/dateTime';
import { absoluteAmount, formatAmount, isNegativeAmount, subtractAmounts, sumAmounts } from '../../utils/money';
import { AccountPlate } from '../AccountPlate';
import { Button } from '../Button';
import { ClearAccountPurchasesDialog } from '../ClearAccountPurchasesDialog';
import { DeletePurchaseDialog } from '../DeletePurchaseDialog';
import { EditPurchaseDialog } from '../EditPurchaseDialog';
import { Tag } from '../Tag';
import styles from './PurchaseGroupList.module.css';

interface PurchaseGroupListProps {
  periodId: string;
  groups: PurchaseGroup[];
  newPurchaseId: string | null;
  canClear: boolean;
  canEdit: boolean;
}

function countLabel(count: number): string {
  return count === 1 ? '1 purchase' : `${count} purchases`;
}

function purchasePrices(purchases: readonly Purchase[]): string[] {
  return purchases.map((purchase) => {
    return purchase.price;
  });
}

function AccountFigures({ limit, spent }: { limit: string; spent: string }) {
  const left = subtractAmounts(limit, spent);
  const overLimit = isNegativeAmount(left);

  return (
    <div className={styles.figures}>
      <div className={`${styles.cell} ${styles.limit}`}>
        <span className={styles.figureLabel}>Limit</span>
        <span className={styles.figureValue}>{formatAmount(limit)}</span>
      </div>
      <div className={styles.cell}>
        <span className={styles.figureLabel}>Spent</span>
        <span className={styles.figureValue}>{formatAmount(spent)}</span>
      </div>
      <div className={`${styles.cell} ${overLimit ? styles.over : styles.left}`}>
        <span className={styles.figureLabel}>{overLimit ? 'Over' : 'Left'}</span>
        <span className={styles.figureValue}>{formatAmount(overLimit ? absoluteAmount(left) : left)}</span>
      </div>
    </div>
  );
}

function CategoryHeader({ name, limit, spent }: { name: string; limit: string; spent: string }) {
  const left = subtractAmounts(limit, spent);
  const overLimit = isNegativeAmount(left);

  return (
    <div className={styles.categoryHeader}>
      <p className={styles.categoryName}>{name}</p>
      <dl className={styles.categoryFigures}>
        <div className={`${styles.categoryFigure} ${styles.limit}`}>
          <dt className={styles.figureLabel}>Limit</dt>
          <dd className={styles.categoryFigureValue}>{formatAmount(limit)}</dd>
        </div>
        <div className={styles.categoryFigure}>
          <dt className={styles.figureLabel}>Spent</dt>
          <dd className={styles.categoryFigureValue}>{formatAmount(spent)}</dd>
        </div>
        <div className={`${styles.categoryFigure} ${overLimit ? styles.over : styles.left}`}>
          <dt className={styles.figureLabel}>{overLimit ? 'Over' : 'Left'}</dt>
          <dd className={styles.categoryFigureValue}>{formatAmount(overLimit ? absoluteAmount(left) : left)}</dd>
        </div>
      </dl>
    </div>
  );
}

function PencilIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d="M4 16.5V20h3.5L18.8 8.7l-3.5-3.5L4 16.5zm15.7-9.8a1 1 0 0 0 0-1.4l-2-2a1 1 0 0 0-1.4 0l-1.6 1.6 3.5 3.5 1.5-1.7z"
        fill="currentColor"
      />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d="M9 3h6l1 2h4v2H4V5h4l1-2zm1 6h2v9h-2V9zm4 0h2v9h-2V9zM7 9h2v9H7V9zm-1 12h12a1 1 0 0 0 1-1V8H5v12a1 1 0 0 0 1 1z"
        fill="currentColor"
      />
    </svg>
  );
}

// One identical table module per account, stacked top to bottom like the monthly sheet.
// Purchases sit under category headers so the owner can read limit, spent, and left per category.
export function PurchaseGroupList({ periodId, groups, newPurchaseId, canClear, canEdit }: PurchaseGroupListProps) {
  const clearMutation = useClearAccountPurchases();
  const deleteMutation = useDeletePurchase();
  const [clearingId, setClearingId] = useState<string | null>(null);
  const [editingPurchase, setEditingPurchase] = useState<Purchase | null>(null);
  const [deletingPurchase, setDeletingPurchase] = useState<Purchase | null>(null);
  const clearing = groups.find((group) => {
    return group.accountId === clearingId;
  });
  const columnCount = canEdit ? 3 : 2;

  if (groups.length === 0) {
    return <p className={styles.empty}>No accounts in this period yet. Add one from Manage this period.</p>;
  }

  return (
    <div className={styles.groups}>
      {groups.map((group, index) => {
        const headingId = `account-${group.accountId}`;
        const showClear = canClear && group.purchases.length > 0;
        const spent = sumAmounts(purchasePrices(group.purchases));
        const sections = categorySections(group);

        return (
          <section key={group.accountId} className={styles.module} aria-labelledby={headingId}>
            <AccountPlate
              id={headingId}
              name={group.accountName}
              ribbonIndex={index}
              aside={
                <span className={styles.aside}>
                  <span className={styles.count}>{countLabel(group.purchases.length)}</span>
                  {showClear && (
                    <Button
                      variant="secondary"
                      onClick={() => {
                        clearMutation.reset();
                        setClearingId(group.accountId);
                      }}
                    >
                      Clear
                    </Button>
                  )}
                </span>
              }
            />
            <AccountFigures limit={group.accountLimit} spent={spent} />
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col" className={styles.itemHead}>
                    Item
                  </th>
                  <th scope="col" className={styles.costHead}>
                    Cost
                  </th>
                  {canEdit && (
                    <th scope="col" className={styles.editHead}>
                      <span className={styles.editHeadLabel}>Actions</span>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {sections.length === 0 ? (
                  <tr>
                    <td colSpan={columnCount} className={styles.none}>
                      No categories on this account yet. Assign one from Manage this period.
                    </td>
                  </tr>
                ) : (
                  sections.map((section) => {
                    const sectionSpent = sumAmounts(purchasePrices(section.purchases));

                    return (
                      <CategoryRows
                        key={section.categoryId}
                        sectionName={section.categoryName}
                        limit={section.categoryLimit}
                        spent={sectionSpent}
                        purchases={section.purchases}
                        columnCount={columnCount}
                        newPurchaseId={newPurchaseId}
                        canEdit={canEdit}
                        onEdit={(purchase) => {
                          setClearingId(null);
                          setDeletingPurchase(null);
                          setEditingPurchase(purchase);
                        }}
                        onDelete={(purchase) => {
                          deleteMutation.reset();
                          setClearingId(null);
                          setEditingPurchase(null);
                          setDeletingPurchase(purchase);
                        }}
                      />
                    );
                  })
                )}
              </tbody>
            </table>
          </section>
        );
      })}

      {clearing !== undefined && (
        <ClearAccountPurchasesDialog
          accountName={clearing.accountName}
          count={clearing.purchases.length}
          total={sumAmounts(purchasePrices(clearing.purchases))}
          isPending={clearMutation.isPending}
          error={clearMutation.error}
          onConfirm={() => {
            clearMutation.mutate(clearing.accountId, {
              onSuccess: () => {
                setClearingId(null);
              }
            });
          }}
          onClose={() => {
            setClearingId(null);
          }}
        />
      )}

      {editingPurchase !== null && (
        <EditPurchaseDialog
          periodId={periodId}
          purchase={editingPurchase}
          onClose={() => {
            setEditingPurchase(null);
          }}
        />
      )}

      {deletingPurchase !== null && (
        <DeletePurchaseDialog
          purchaseName={deletingPurchase.purchaseName}
          price={deletingPurchase.price}
          isPending={deleteMutation.isPending}
          error={deleteMutation.error}
          onConfirm={() => {
            deleteMutation.mutate(deletingPurchase.id, {
              onSuccess: () => {
                setDeletingPurchase(null);
              }
            });
          }}
          onClose={() => {
            setDeletingPurchase(null);
          }}
        />
      )}
    </div>
  );
}

interface CategoryRowsProps {
  sectionName: string;
  limit: string;
  spent: string;
  purchases: Purchase[];
  columnCount: number;
  newPurchaseId: string | null;
  canEdit: boolean;
  onEdit: (purchase: Purchase) => void;
  onDelete: (purchase: Purchase) => void;
}

function CategoryRows({
  sectionName,
  limit,
  spent,
  purchases,
  columnCount,
  newPurchaseId,
  canEdit,
  onEdit,
  onDelete
}: CategoryRowsProps) {
  return (
    <>
      <tr className={styles.categoryRow}>
        <th scope="colgroup" colSpan={columnCount} className={styles.categoryHeadCell}>
          <CategoryHeader name={sectionName} limit={limit} spent={spent} />
        </th>
      </tr>
      {purchases.length === 0 ? (
        <tr>
          <td colSpan={columnCount} className={styles.none}>
            No purchases in this category yet.
          </td>
        </tr>
      ) : (
        purchases.map((purchase) => {
          const isNew = purchase.id === newPurchaseId;

          return (
            <tr key={purchase.id} className={isNew ? styles.newRow : undefined}>
              <td className={styles.itemCell}>
                <span className={styles.name}>
                  {purchase.purchaseName}
                  {isNew && <Tag tone="new">New</Tag>}
                </span>
                <span className={styles.meta}>{formatShortDateTime(purchase.purchasedAt)}</span>
                {purchase.comments !== '' && <span className={styles.comment}>{purchase.comments}</span>}
              </td>
              <td className={styles.costCell}>{formatAmount(purchase.price)}</td>
              {canEdit && (
                <td className={styles.editCell}>
                  <div className={styles.rowActions}>
                    <Button
                      variant="text"
                      aria-label={`Edit ${purchase.purchaseName}`}
                      onClick={() => {
                        onEdit(purchase);
                      }}
                    >
                      <PencilIcon />
                    </Button>
                    <Button
                      variant="text"
                      aria-label={`Delete ${purchase.purchaseName}`}
                      onClick={() => {
                        onDelete(purchase);
                      }}
                    >
                      <TrashIcon />
                    </Button>
                  </div>
                </td>
              )}
            </tr>
          );
        })
      )}
    </>
  );
}
