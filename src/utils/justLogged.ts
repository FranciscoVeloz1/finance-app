type Listener = () => void;

// The purchase the owner just logged stays marked as new until they leave the home page.
let justLoggedPurchaseId: string | null = null;
const listeners = new Set<Listener>();

function emit(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function markJustLogged(purchaseId: string): void {
  justLoggedPurchaseId = purchaseId;
  emit();
}

export function clearJustLogged(): void {
  if (justLoggedPurchaseId === null) {
    return;
  }

  justLoggedPurchaseId = null;
  emit();
}

export function subscribeJustLogged(listener: Listener): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function getJustLogged(): string | null {
  return justLoggedPurchaseId;
}
