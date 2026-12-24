import { z } from 'zod';
import { amountPattern } from '../utils/money';

export const predictionSchema = z.object({
  expectedExpenditure: z.string(),
  actualExpenditure: z.string()
});

export const allocationSchema = z.object({
  accountBalanceSum: z.string(),
  exceedsBudget: z.boolean()
});

export const periodSchema = z.object({
  id: z.string(),
  periodName: z.string(),
  reportPeriodBegin: z.string(),
  reportPeriodEnd: z.string(),
  periodBudget: z.string(),
  archived: z.boolean(),
  archivedAt: z.string().nullable(),
  prediction: predictionSchema.nullable(),
  allocation: allocationSchema,
  createdAt: z.string(),
  updatedAt: z.string()
});

export const periodsSchema = z.array(periodSchema);

export const periodPayloadSchema = z.object({
  periodName: z.string(),
  reportPeriodBegin: z.string(),
  reportPeriodEnd: z.string(),
  periodBudget: z.string()
});

export const periodFormSchema = z
  .object({
    periodName: z.string().trim().min(1, 'Name the period.').max(80, 'Keep the name under 80 characters.'),
    reportPeriodBegin: z.string().min(1, 'Choose when the period starts.'),
    reportPeriodEnd: z.string().min(1, 'Choose when the period ends.'),
    periodBudget: z.string().trim().regex(amountPattern, 'Enter an amount such as 3000 or 3000.50.')
  })
  .refine(
    (value) => {
      return Date.parse(value.reportPeriodEnd) > Date.parse(value.reportPeriodBegin);
    },
    {
      message: 'The end must be after the start.',
      path: ['reportPeriodEnd']
    }
  );

export const predictionFormSchema = z.object({
  expectedExpenditure: z.string().trim().regex(amountPattern, 'Enter an amount such as 3000 or 3000.50.')
});

export const accountCategorySchema = z.object({
  categoryId: z.string(),
  categoryName: z.string(),
  categoryLimit: z.string()
});

export const accountSchema = z.object({
  id: z.string(),
  periodId: z.string(),
  name: z.string(),
  balance: z.string(),
  accountLimit: z.string(),
  categories: z.array(accountCategorySchema),
  createdAt: z.string(),
  updatedAt: z.string()
});

export const accountsSchema = z.array(accountSchema);

export const accountCategoryFormSchema = z.object({
  categoryId: z.string().min(1),
  categoryLimit: z.string().trim().regex(amountPattern, 'Enter an amount such as 2000 or 2000.00.'),
  applyTemplates: z.boolean()
});

export const accountFormSchema = z.object({
  periodId: z.string().min(1, 'Choose a period.'),
  name: z.string().trim().min(1, 'Name the account.').max(80, 'Keep the name under 80 characters.'),
  balance: z.string().trim().regex(amountPattern, 'Enter an amount such as 1500 or 1500.25.'),
  categories: z.array(accountCategoryFormSchema)
});

export const categorySchema = z.object({
  id: z.string(),
  categoryName: z.string(),
  createdAt: z.string(),
  updatedAt: z.string()
});

export const categoriesSchema = z.array(categorySchema);

export const categoryFormSchema = z.object({
  categoryName: z.string().trim().min(1, 'Name the category.').max(60, 'Keep the name under 60 characters.')
});

export const templateSchema = z.object({
  id: z.string(),
  purchaseName: z.string(),
  categoryId: z.string(),
  categoryName: z.string(),
  createdAt: z.string(),
  updatedAt: z.string()
});

export const templatesSchema = z.array(templateSchema);

export const templateFormSchema = z.object({
  purchaseName: z.string().trim().min(1, 'Name the purchase.').max(120, 'Keep the name under 120 characters.'),
  categoryId: z.string().min(1, 'Choose a category.')
});

export type Category = z.infer<typeof categorySchema>;
export type CategoryFormValues = z.infer<typeof categoryFormSchema>;
export type PurchaseTemplate = z.infer<typeof templateSchema>;
export type TemplateFormValues = z.infer<typeof templateFormSchema>;
export type Prediction = z.infer<typeof predictionSchema>;
export type Period = z.infer<typeof periodSchema>;
export type PeriodPayload = z.infer<typeof periodPayloadSchema>;
export type PeriodFormValues = z.infer<typeof periodFormSchema>;
export type PredictionFormValues = z.infer<typeof predictionFormSchema>;
export const purchaseSchema = z.object({
  id: z.string(),
  accountId: z.string(),
  accountName: z.string(),
  periodId: z.string(),
  categoryId: z.string(),
  categoryName: z.string(),
  purchaseName: z.string(),
  price: z.string(),
  purchasedAt: z.string(),
  comments: z.string(),
  createdAt: z.string(),
  updatedAt: z.string()
});

export const purchasesSchema = z.array(purchaseSchema);

export const purchaseFormSchema = z.object({
  accountId: z.string().min(1, 'Choose an account.'),
  categoryId: z.string().min(1, 'Choose a category.'),
  purchaseName: z.string().trim().min(1, 'Name the purchase.').max(120, 'Keep the name under 120 characters.'),
  price: z.string().trim().regex(amountPattern, 'Enter an amount such as 42 or 42.50.'),
  purchasedAt: z
    .string()
    .min(1, 'Choose when it happened.')
    .refine(
      (value) => {
        return !Number.isNaN(Date.parse(value));
      },
      'Choose a valid date and time.'
    ),
  comments: z.string().trim().max(500, 'Keep comments under 500 characters.')
});

export const purchasePayloadSchema = z.object({
  accountId: z.string(),
  categoryId: z.string(),
  purchaseName: z.string(),
  price: z.string(),
  purchasedAt: z.string(),
  comments: z.string()
});

export type Purchase = z.infer<typeof purchaseSchema>;
export type PurchaseFormValues = z.infer<typeof purchaseFormSchema>;
export type PurchasePayload = z.infer<typeof purchasePayloadSchema>;

export const purchaseGroupSchema = z.object({
  accountId: z.string(),
  accountName: z.string(),
  accountLimit: z.string(),
  categories: z.array(accountCategorySchema),
  purchases: purchasesSchema
});

export const currentPeriodPurchasesSchema = z.object({
  period: periodSchema.nullable(),
  groups: z.array(purchaseGroupSchema)
});

export type PurchaseGroup = z.infer<typeof purchaseGroupSchema>;
export type CurrentPeriodPurchases = z.infer<typeof currentPeriodPurchasesSchema>;

export type AccountCategory = z.infer<typeof accountCategorySchema>;
export type Account = z.infer<typeof accountSchema>;
export type AccountFormValues = z.infer<typeof accountFormSchema>;
export type AccountCategoryFormValues = z.infer<typeof accountCategoryFormSchema>;
