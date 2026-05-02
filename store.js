// In-memory store (deterministic + simple)

const store = {
  merchants: new Map(),
  customers: new Map()
};

// Save context
export function saveContext(scope, context_id, payload) {
  if (!scope || !context_id) return;

  if (scope === "merchant") {
    store.merchants.set(context_id, payload);
  }

  if (scope === "customer") {
    store.customers.set(context_id, payload);
  }
}

// Get merchant
export function getMerchant(id) {
  return store.merchants.get(id) || null;
}

// Get customer
export function getCustomer(id) {
  return store.customers.get(id) || null;
}