import { useState } from 'react';
import { Button } from '../../components/Button';
import { CategoryForm } from '../../components/CategoryForm';
import { Notice } from '../../components/Notice';
import { Panel } from '../../components/Panel';
import {
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  useRenameCategory
} from '../../hooks/useCategories';
import { describeRequestError } from '../../utils/describeRequestError';
import styles from './CategoriesPage.module.css';

export function CategoriesPage() {
  const categoriesQuery = useCategories();
  const createMutation = useCreateCategory();
  const renameMutation = useRenameCategory();
  const deleteMutation = useDeleteCategory();

  const [addFormKey, setAddFormKey] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);

  const categories = categoriesQuery.data ?? [];
  const mutationError = createMutation.error ?? renameMutation.error ?? deleteMutation.error;

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <h1 className={styles.title}>Categories</h1>
        <p className={styles.intro}>
          Name the kinds of spending you track, such as Groceries or Rent. Assign them to an account when you add or
          edit that account.
        </p>
      </header>

      <Panel id="add-category" title="Add a category">
        <CategoryForm
          key={addFormKey}
          id="new-category"
          initialName=""
          submitLabel="Add category"
          isSaving={createMutation.isPending}
          onCancel={undefined}
          onSubmit={(values) => {
            createMutation.mutate(values, {
              onSuccess: () => {
                setAddFormKey((current) => {
                  return current + 1;
                });
              }
            });
          }}
        />
      </Panel>

      {mutationError ? (
        <Notice tone="error" label="Error" role="alert">
          {describeRequestError(mutationError, 'Could not save the category. Try again.')}
        </Notice>
      ) : null}

      <Panel id="category-list" title="Your categories" hideTitle>
        {categoriesQuery.isPending && (
          <p role="status" className={styles.status}>
            Loading categories…
          </p>
        )}

        {categoriesQuery.isError && (
          <Notice tone="error" label="Error" role="alert">
            {describeRequestError(categoriesQuery.error, 'Could not load categories. Try again.')}
          </Notice>
        )}

        {categoriesQuery.isSuccess && categories.length === 0 && (
          <p className={styles.empty}>No categories yet. Add the first one above.</p>
        )}

        {categories.length > 0 && (
          <ul className={styles.list}>
            {categories.map((category) => {
              return (
                <li key={category.id} className={styles.item}>
                  {editingId === category.id ? (
                    <CategoryForm
                      id={`category-${category.id}`}
                      initialName={category.categoryName}
                      submitLabel="Save name"
                      isSaving={renameMutation.isPending}
                      onSubmit={(values) => {
                        renameMutation.mutate(
                          { categoryId: category.id, values },
                          {
                            onSuccess: () => {
                              setEditingId(null);
                            }
                          }
                        );
                      }}
                      onCancel={() => {
                        setEditingId(null);
                      }}
                    />
                  ) : (
                    <div className={styles.row}>
                      <span className={styles.name}>{category.categoryName}</span>
                      <div className={styles.actions}>
                        <Button
                          variant="text"
                          onClick={() => {
                            setConfirmingDeleteId(null);
                            setEditingId(category.id);
                          }}
                        >
                          Rename
                        </Button>
                        <Button
                          variant="text"
                          onClick={() => {
                            setEditingId(null);
                            setConfirmingDeleteId(category.id);
                          }}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  )}

                  {confirmingDeleteId === category.id && (
                    <div className={styles.confirm}>
                      <Notice tone="alert" label="Confirm" role="alert">
                        Delete “{category.categoryName}”? A category that purchases or templates still use cannot be
                        deleted.
                      </Notice>
                      <div className={styles.confirmActions}>
                        <Button
                          variant="danger"
                          disabled={deleteMutation.isPending}
                          onClick={() => {
                            deleteMutation.mutate(category.id, {
                              onSuccess: () => {
                                setConfirmingDeleteId(null);
                              }
                            });
                          }}
                        >
                          {deleteMutation.isPending ? 'Deleting…' : 'Delete category'}
                        </Button>
                        <Button
                          variant="secondary"
                          onClick={() => {
                            setConfirmingDeleteId(null);
                          }}
                        >
                          Keep category
                        </Button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </div>
  );
}
