import { z } from 'zod';

const STORAGE_KEY = 'finance:last-purchase:v1';

const lastChoiceSchema = z.object({
  accountId: z.string(),
  categoryId: z.string()
});

export type LastPurchaseChoice = z.infer<typeof lastChoiceSchema>;

export function readLastPurchaseChoice(): LastPurchaseChoice | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (raw === null) {
      return null;
    }

    const parsed = lastChoiceSchema.safeParse(JSON.parse(raw));

    return parsed.success ? parsed.data : null;
  } catch {
    // Blocked storage or a malformed value: there is simply no remembered choice.
    return null;
  }
}

export function saveLastPurchaseChoice(choice: LastPurchaseChoice): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(choice));
  } catch {
    // Storage unavailable: logging still works, it just will not remember.
    return;
  }
}
