import { z } from 'zod';
import { authorizedRequest } from './authClient';
import {
  categoriesSchema,
  categorySchema,
  type Category,
  type CategoryFormValues
} from '../types/finance';

const CATEGORIES_PATH = '/api/v1/finance/categories';

export function listCategories(): Promise<Category[]> {
  return authorizedRequest(CATEGORIES_PATH, { schema: categoriesSchema });
}

export function createCategory(values: CategoryFormValues): Promise<Category> {
  return authorizedRequest(CATEGORIES_PATH, { method: 'POST', body: values, schema: categorySchema });
}

export function renameCategory(categoryId: string, values: CategoryFormValues): Promise<Category> {
  return authorizedRequest(`${CATEGORIES_PATH}/${categoryId}`, {
    method: 'PATCH',
    body: values,
    schema: categorySchema
  });
}

export function deleteCategory(categoryId: string): Promise<void> {
  return authorizedRequest(`${CATEGORIES_PATH}/${categoryId}`, { method: 'DELETE', schema: z.void() });
}
