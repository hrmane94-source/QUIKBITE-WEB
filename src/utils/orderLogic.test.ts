import test from 'node:test';
import assert from 'node:assert/strict';
import { MENU_ITEMS } from '../config/siteConfig';
import {
  calculateTrayTotals,
  filterMenuItems,
  parseRouteFromHash,
  updateTrayQuantity,
  validateContactForm,
} from './orderLogic';

test('filterMenuItems returns all items for All and filters specific categories', () => {
  const all = filterMenuItems(MENU_ITEMS, 'All');
  assert.equal(all.length, 13);

  const southIndian = filterMenuItems(MENU_ITEMS, 'Breakfast & South Indian');
  assert.equal(southIndian.length, 4);
  assert.ok(southIndian.every((i) => i.category === 'Breakfast & South Indian'));
});

test('updateTrayQuantity increments, decrements, clamps at 0..10, and cleans zero keys', () => {
  let tray: Record<string, number> = {};
  tray = updateTrayQuantity(tray, 'mumbai-vada-pav', 1);
  tray = updateTrayQuantity(tray, 'cutting-masala-chai', 2);
  assert.equal(tray['mumbai-vada-pav'], 1);
  assert.equal(tray['cutting-masala-chai'], 2);

  tray = updateTrayQuantity(tray, 'mumbai-vada-pav', -1);
  assert.equal('mumbai-vada-pav' in tray, false);

  tray = updateTrayQuantity(tray, 'cutting-masala-chai', 25);
  assert.equal(tray['cutting-masala-chai'], 10);
});

test('calculateTrayTotals computes accurate INR subtotal, count, and max prep minutes', () => {
  const summary = calculateTrayTotals(
    {
      'mumbai-vada-pav': 2, // 2 * 15 = 30
      'cutting-masala-chai': 1, // 1 * 12 = 12
      'masala-dosa': 1, // 1 * 50 = 50
    },
    MENU_ITEMS,
  );

  assert.equal(summary.itemCount, 4);
  assert.equal(summary.subtotalInr, 92);
  assert.equal(summary.estimatedPrepMins, 10);
  assert.equal(summary.selectedItems.length, 3);
});

test('validateContactForm enforces name, email or Indian mobile, topic, and message length', () => {
  const bad = validateContactForm({
    name: 'A',
    contactInfo: 'invalid',
    topic: '',
    message: 'short',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.name);
  assert.ok(bad.errors.contactInfo);
  assert.ok(bad.errors.topic);
  assert.ok(bad.errors.message);

  const okEmail = validateContactForm({
    name: 'Rohan Patil',
    contactInfo: 'rohan@adcet.in',
    topic: 'Canteen Order Issue',
    message: 'Need help verifying my token #QB-104 at counter.',
  });
  assert.equal(okEmail.valid, true);

  const okPhone = validateContactForm({
    name: 'Sneha Deshmukh',
    contactInfo: '+91 9876543210',
    topic: 'Campus Partnership',
    message: 'Interested in setting up QuickBite at our hostel counter.',
  });
  assert.equal(okPhone.valid, true);
});

test('parseRouteFromHash routes dedicated legal pages and home section anchors cleanly', () => {
  assert.deepEqual(parseRouteFromHash('#about'), { route: 'about', sectionAnchor: null });
  assert.deepEqual(parseRouteFromHash('#/terms'), { route: 'terms', sectionAnchor: null });
  assert.deepEqual(parseRouteFromHash('#privacy'), { route: 'privacy', sectionAnchor: null });
  assert.deepEqual(parseRouteFromHash('#refund-policy'), {
    route: 'refund-policy',
    sectionAnchor: null,
  });
  assert.deepEqual(parseRouteFromHash('#menu'), { route: 'home', sectionAnchor: 'menu' });
  assert.deepEqual(parseRouteFromHash('#simulator'), {
    route: 'home',
    sectionAnchor: 'simulator',
  });
  assert.deepEqual(parseRouteFromHash('#live-demo'), {
    route: 'home',
    sectionAnchor: 'simulator',
  });
  assert.deepEqual(parseRouteFromHash(''), { route: 'home', sectionAnchor: null });
});
