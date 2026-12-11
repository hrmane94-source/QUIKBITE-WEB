import type { MenuCategory, MenuItem } from '../config/siteConfig';

export type AppRoute =
  | 'home'
  | 'about'
  | 'terms'
  | 'privacy'
  | 'refund-policy';

export interface TraySummary {
  itemCount: number;
  subtotalInr: number;
  estimatedPrepMins: number;
  selectedItems: Array<{
    item: MenuItem;
    quantity: number;
    lineTotalInr: number;
  }>;
}

export interface ContactFormInput {
  name: string;
  contactInfo: string;
  topic: string;
  message: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactFormInput, string>>;
}

export function filterMenuItems(
  items: MenuItem[],
  category: MenuCategory,
): MenuItem[] {
  if (category === 'All') {
    return items;
  }
  return items.filter((item) => item.category === category);
}

export function updateTrayQuantity(
  quantities: Record<string, number>,
  itemId: string,
  delta: number,
): Record<string, number> {
  const current = quantities[itemId] ?? 0;
  const next = Math.max(0, Math.min(10, current + delta));
  const updated = { ...quantities };
  if (next === 0) {
    delete updated[itemId];
  } else {
    updated[itemId] = next;
  }
  return updated;
}

export function calculateTrayTotals(
  quantities: Record<string, number>,
  items: MenuItem[],
): TraySummary {
  let itemCount = 0;
  let subtotalInr = 0;
  let maxPrepMins = 0;
  const selectedItems: TraySummary['selectedItems'] = [];

  for (const item of items) {
    const qty = quantities[item.id] ?? 0;
    if (qty > 0) {
      const lineTotalInr = item.priceInr * qty;
      itemCount += qty;
      subtotalInr += lineTotalInr;
      maxPrepMins = Math.max(maxPrepMins, item.prepMins);
      selectedItems.push({
        item,
        quantity: qty,
        lineTotalInr,
      });
    }
  }

  return {
    itemCount,
    subtotalInr,
    estimatedPrepMins: maxPrepMins,
    selectedItems,
  };
}

export function validateContactForm(
  input: ContactFormInput,
): ContactValidationResult {
  const errors: Partial<Record<keyof ContactFormInput, string>> = {};
  const trimmedName = input.name.trim();
  const trimmedContact = input.contactInfo.trim();
  const trimmedMessage = input.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your full name (at least 2 characters).';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const indianPhoneRegex = /^(\+91[\s-]?)?[6-9]\d{9}$/;
  if (
    !emailRegex.test(trimmedContact) &&
    !indianPhoneRegex.test(trimmedContact.replace(/\s+/g, ''))
  ) {
    errors.contactInfo =
      'Enter a valid campus email or 10-digit Indian mobile number.';
  }

  if (!input.topic.trim()) {
    errors.topic = 'Please choose an inquiry topic.';
  }

  if (trimmedMessage.length < 10) {
    errors.message = 'Please share at least 10 characters describing your query.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function parseRouteFromHash(hash: string): {
  route: AppRoute;
  sectionAnchor: string | null;
} {
  const normalized = hash.replace(/^#\/?/, '').trim().toLowerCase();

  if (normalized === 'about') {
    return { route: 'about', sectionAnchor: null };
  }
  if (normalized === 'terms') {
    return { route: 'terms', sectionAnchor: null };
  }
  if (normalized === 'privacy') {
    return { route: 'privacy', sectionAnchor: null };
  }
  if (normalized === 'refund-policy') {
    return { route: 'refund-policy', sectionAnchor: null };
  }

  if (normalized === 'live-demo') {
    return { route: 'home', sectionAnchor: 'simulator' };
  }

  if (
    normalized === 'menu' ||
    normalized === 'how-it-works' ||
    normalized === 'simulator' ||
    normalized === 'contact' ||
    normalized === 'faq'
  ) {
    return { route: 'home', sectionAnchor: normalized };
  }

  return { route: 'home', sectionAnchor: normalized === 'home' ? 'top' : null };
}
