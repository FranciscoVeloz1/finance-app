import { z } from 'zod';
import { authorizedRequest } from './authClient';
import {
  templateSchema,
  templatesSchema,
  type PurchaseTemplate,
  type TemplateFormValues
} from '../types/finance';

const TEMPLATES_PATH = '/api/v1/finance/purchase-templates';

export function listTemplates(): Promise<PurchaseTemplate[]> {
  return authorizedRequest(TEMPLATES_PATH, { schema: templatesSchema });
}

export function createTemplate(values: TemplateFormValues): Promise<PurchaseTemplate> {
  return authorizedRequest(TEMPLATES_PATH, { method: 'POST', body: values, schema: templateSchema });
}

export function updateTemplate(templateId: string, values: TemplateFormValues): Promise<PurchaseTemplate> {
  return authorizedRequest(`${TEMPLATES_PATH}/${templateId}`, {
    method: 'PATCH',
    body: values,
    schema: templateSchema
  });
}

export function deleteTemplate(templateId: string): Promise<void> {
  return authorizedRequest(`${TEMPLATES_PATH}/${templateId}`, { method: 'DELETE', schema: z.void() });
}
