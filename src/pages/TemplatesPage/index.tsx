import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/Button';
import type { ForeignKeyOption } from '../../components/ForeignKeySelect';
import { Notice } from '../../components/Notice';
import { Panel } from '../../components/Panel';
import { TemplateForm } from '../../components/TemplateForm';
import { useCategories } from '../../hooks/useCategories';
import {
  useCreateTemplate,
  useDeleteTemplate,
  useTemplates,
  useUpdateTemplate
} from '../../hooks/useTemplates';
import type { TemplateFormValues } from '../../types/finance';
import { describeRequestError } from '../../utils/describeRequestError';
import styles from './TemplatesPage.module.css';

const EMPTY_FORM: TemplateFormValues = {
  purchaseName: '',
  categoryId: ''
};

export function TemplatesPage() {
  const templatesQuery = useTemplates();
  const categoriesQuery = useCategories();
  const createMutation = useCreateTemplate();
  const updateMutation = useUpdateTemplate();
  const deleteMutation = useDeleteTemplate();

  const [addFormKey, setAddFormKey] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);

  const templates = templatesQuery.data ?? [];
  const categoryOptions: ForeignKeyOption[] = (categoriesQuery.data ?? []).map((category) => {
    return { value: category.id, label: category.categoryName };
  });
  const mutationError = createMutation.error ?? updateMutation.error ?? deleteMutation.error;

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <h1 className={styles.title}>Templates</h1>
        <p className={styles.intro}>
          Save purchase names you reuse, such as Leche or Pan. When you assign a category to an account, you can add
          its templates as purchases at 0.00 and fill in the cost later.
        </p>
      </header>

      {categoriesQuery.isSuccess && categoryOptions.length === 0 && (
        <p className={styles.empty}>
          Create a category first. Every template belongs to one. <Link to="/categories">Go to categories</Link>
        </p>
      )}

      {categoryOptions.length > 0 && (
        <Panel id="add-template" title="Add a template">
          <TemplateForm
            key={addFormKey}
            id="new-template"
            initialValues={EMPTY_FORM}
            categoryOptions={categoryOptions}
            submitLabel="Add template"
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
      )}

      {mutationError ? (
        <Notice tone="error" label="Error" role="alert">
          {describeRequestError(mutationError, 'Could not save the template. Try again.')}
        </Notice>
      ) : null}

      <Panel id="template-list" title="Your templates" hideTitle>
        {(templatesQuery.isPending || categoriesQuery.isPending) && (
          <p role="status" className={styles.status}>
            Loading templates…
          </p>
        )}

        {templatesQuery.isError && (
          <Notice tone="error" label="Error" role="alert">
            {describeRequestError(templatesQuery.error, 'Could not load templates. Try again.')}
          </Notice>
        )}

        {templatesQuery.isSuccess && templates.length === 0 && (
          <p className={styles.empty}>No templates yet. Add the first one above.</p>
        )}

        {templates.length > 0 && (
          <ul className={styles.list}>
            {templates.map((template) => {
              return (
                <li key={template.id} className={styles.item}>
                  {editingId === template.id ? (
                    <TemplateForm
                      id={`template-${template.id}`}
                      initialValues={{
                        purchaseName: template.purchaseName,
                        categoryId: template.categoryId
                      }}
                      categoryOptions={categoryOptions}
                      submitLabel="Save template"
                      isSaving={updateMutation.isPending}
                      onSubmit={(values) => {
                        updateMutation.mutate(
                          { templateId: template.id, values },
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
                      <div className={styles.text}>
                        <span className={styles.name}>{template.purchaseName}</span>
                        <span className={styles.meta}>{template.categoryName}</span>
                      </div>
                      <div className={styles.actions}>
                        <Button
                          variant="text"
                          onClick={() => {
                            setConfirmingDeleteId(null);
                            setEditingId(template.id);
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="text"
                          onClick={() => {
                            setEditingId(null);
                            setConfirmingDeleteId(template.id);
                          }}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  )}

                  {confirmingDeleteId === template.id && (
                    <div className={styles.confirm}>
                      <Notice tone="alert" label="Confirm" role="alert">
                        Delete “{template.purchaseName}”? Purchases already added from this template stay on the
                        account.
                      </Notice>
                      <div className={styles.confirmActions}>
                        <Button
                          variant="danger"
                          disabled={deleteMutation.isPending}
                          onClick={() => {
                            deleteMutation.mutate(template.id, {
                              onSuccess: () => {
                                setConfirmingDeleteId(null);
                              }
                            });
                          }}
                        >
                          {deleteMutation.isPending ? 'Deleting…' : 'Delete template'}
                        </Button>
                        <Button
                          variant="secondary"
                          onClick={() => {
                            setConfirmingDeleteId(null);
                          }}
                        >
                          Keep template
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
