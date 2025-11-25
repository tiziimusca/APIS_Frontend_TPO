export const CART_STORAGE_KEY = 'cart_state_v1';

export const loadCartFromStorage = () => {
  if (typeof window === 'undefined') return { items: [] };
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return { items: [] };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { items: [] };
    if (!Array.isArray(parsed.items)) return { items: [] };
    return { items: parsed.items };
  } catch {
    return { items: [] };
  }
};

export const saveCartToStorage = (state) => {
  if (typeof window === 'undefined') return;
  try {
    const data = JSON.stringify({ items: state.items });
    localStorage.setItem(CART_STORAGE_KEY, data);
  } catch {
  }
};
