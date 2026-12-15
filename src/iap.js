// Apple in-app subscriptions for the iPhone app (StoreKit 2 via @capgo/native-purchases).
// The website never loads this file's plugin: every function returns early off the iPhone.
import { isNative } from './native';

export const APPLE_PRODUCTS = {
  monthly: 'com.hopeverse365.app.premium.monthly',
  annual: 'com.hopeverse365.app.premium.annual',
};
const OUR_IDS = Object.values(APPLE_PRODUCTS);

async function plugin() {
  const mod = await import('@capgo/native-purchases');
  return mod;
}

// True when this Apple ID has a Premium subscription (or free trial) running right now,
// false when it has none, and null when the App Store couldn't be asked.
export async function hasAppleEntitlement() {
  if (!isNative) return false;
  try {
    const { NativePurchases, PURCHASE_TYPE } = await plugin();
    const { purchases } = await NativePurchases.getPurchases({
      productType: PURCHASE_TYPE.SUBS,
      onlyCurrentEntitlements: true,
    });
    const now = Date.now();
    return (purchases || []).some((p) => OUR_IDS.includes(p.productIdentifier)
      && (p.isActive === true || (p.expirationDate && new Date(p.expirationDate).getTime() > now)));
  } catch (e) {
    return null;
  }
}

// Whether this Apple ID can still get the 7-day free trial: true, false, or null if unknown.
export async function appleTrialEligible() {
  if (!isNative) return null;
  try {
    const { NativePurchases, PURCHASE_TYPE } = await plugin();
    const { products } = await NativePurchases.getProducts({ productIdentifiers: OUR_IDS, productType: PURCHASE_TYPE.SUBS });
    const p = (products || []).find((x) => x.identifier === APPLE_PRODUCTS.annual) || (products || [])[0];
    if (!p || p.introEligibility == null) return null;
    if (p.introEligibility === 1) return false;
    if (p.introEligibility === 2) return true;
    return null;
  } catch (e) {
    return null;
  }
}

// Shows Apple's own payment sheet. Resolves 'active', 'cancelled' or 'error'.
export async function buyApple(plan) {
  if (!isNative) return 'error';
  try {
    const { NativePurchases, PURCHASE_TYPE } = await plugin();
    await NativePurchases.purchaseProduct({
      productIdentifier: APPLE_PRODUCTS[plan] || APPLE_PRODUCTS.annual,
      productType: PURCHASE_TYPE.SUBS,
      quantity: 1,
    });
    return (await hasAppleEntitlement()) === true ? 'active' : 'error';
  } catch (e) {
    const msg = String((e && (e.message || e.code)) || '').toLowerCase();
    return msg.includes('cancel') ? 'cancelled' : 'error';
  }
}

// Apple's "Restore Purchases": syncs with the App Store, then checks again.
export async function restoreApple() {
  if (!isNative) return false;
  try {
    const { NativePurchases } = await plugin();
    await NativePurchases.restorePurchases();
  } catch (e) {}
  return hasAppleEntitlement();
}

// Opens Apple's page where people cancel or change their subscription.
export async function manageAppleSubscription() {
  if (!isNative) return;
  try {
    const { NativePurchases } = await plugin();
    await NativePurchases.manageSubscriptions();
  } catch (e) {}
}
