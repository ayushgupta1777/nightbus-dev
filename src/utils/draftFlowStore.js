// ==================== src/utils/draftFlowStore.js ====================
// Preserves multi-step booking & creation drafts in sessionStorage across Back/Forward steps,
// clearing automatically only when completed or when returning fully to Home (`/`).

const STORAGE_PREFIX = 'nb_draft_';

const getStore = () => {
  try {
    return typeof window !== 'undefined' ? window.sessionStorage : null;
  } catch {
    return null;
  }
};

export const loadFlowDraft = (key, fallback = null) => {
  const store = getStore();
  if (!store) return fallback;
  try {
    const raw = store.getItem(`${STORAGE_PREFIX}${key}`);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
};

export const saveFlowDraft = (key, data) => {
  const store = getStore();
  if (!store) return;
  try {
    store.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors cleanly
  }
};

export const clearFlowDraft = (key) => {
  const store = getStore();
  if (!store) return;
  try {
    store.removeItem(`${STORAGE_PREFIX}${key}`);
  } catch {}
};

export const clearFlowDraftsByPrefix = (prefix) => {
  const store = getStore();
  if (!store) return;
  try {
    const fullPrefix = `${STORAGE_PREFIX}${prefix}`;
    const keysToRemove = [];
    for (let i = 0; i < store.length; i += 1) {
      const k = store.key(i);
      if (k && k.startsWith(fullPrefix)) keysToRemove.push(k);
    }
    keysToRemove.forEach((k) => store.removeItem(k));
  } catch {}
};

export const clearCustomerFlowDrafts = () => {
  clearFlowDraft('search');
  clearFlowDraftsByPrefix('seats_');
  clearFlowDraft('passengers');
  clearFlowDraftsByPrefix('yatra_');
  clearFlowDraft('rental_charter');
};

export const clearAllFlowDrafts = () => {
  clearFlowDraftsByPrefix('');
};
