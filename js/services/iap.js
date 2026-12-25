// Store-compliant IAP catalog, billing mode resolver, and entitlement checks
import { PDF_RESOURCES } from '../data/academy.js';

export const IAP_CATALOG = [
  {
    sku: 'jp.japanlife.app.pro_monthly',
    itemType: 'subscription',
    itemId: 'pro_monthly',
    period: 'monthly',
    priceVndRef: 129000,
    priceJpyRef: 780,
  },
  {
    sku: 'jp.japanlife.app.pro_yearly',
    itemType: 'subscription',
    itemId: 'pro_yearly',
    period: 'yearly',
    priceVndRef: 990000,
    priceJpyRef: 5800,
  },
  {
    sku: 'jp.japanlife.app.course_n3',
    itemType: 'course',
    itemId: 'crs-n3',
    priceVndRef: 1490000,
    priceJpyRef: 8800,
  },
  {
    sku: 'jp.japanlife.app.course_jft',
    itemType: 'course',
    itemId: 'crs-jft',
    priceVndRef: 890000,
    priceJpyRef: 5300,
  },
  {
    sku: 'jp.japanlife.app.course_tokutei',
    itemType: 'course',
    itemId: 'crs-tokutei-food',
    priceVndRef: 1200000,
    priceJpyRef: 7200,
  },
  {
    sku: 'jp.japanlife.app.course_life',
    itemType: 'course',
    itemId: 'crs-life',
    priceVndRef: 590000,
    priceJpyRef: 3500,
  },
  {
    sku: 'jp.japanlife.app.exam_n2',
    itemType: 'exam',
    itemId: 'ex-paid-n2',
    priceVndRef: 490000,
    priceJpyRef: 2900,
  },
  {
    sku: 'jp.japanlife.app.exam_kaigo',
    itemType: 'exam',
    itemId: 'ex-paid-tokutei',
    priceVndRef: 390000,
    priceJpyRef: 2300,
  },
  {
    sku: 'jp.japanlife.app.pdf_keigo',
    itemType: 'pdf',
    itemId: 'pdf-4',
    priceVndRef: 99000,
    priceJpyRef: 600,
  },
];

const SKU_MAP = new Map(IAP_CATALOG.map((item) => [item.sku, item]));

export function getBillingMode() {
  const cfg = typeof window !== 'undefined' ? window.__JAPAN_LIFE_CONFIG__ : undefined;
  const rawMode = cfg?.billingMode;
  if (rawMode === 'iap') return 'iap';
  if (rawMode === 'web_demo' && cfg?.mobileBuild !== true) return 'web_demo';
  return 'v1_free';
}

export function isExternalPaymentAllowed() {
  const cfg = typeof window !== 'undefined' ? window.__JAPAN_LIFE_CONFIG__ : undefined;
  if (cfg?.mobileBuild === true) return false;
  return getBillingMode() === 'web_demo';
}

export function findSkuForItem(type, id) {
  return IAP_CATALOG.find((item) => item.itemType === type && item.itemId === id) || null;
}

/**
 * Checks real owned/free entitlement without applying v1_free global unlock.
 */
export function hasOwnedEntitlement(state, type, id) {
  if (!state || !type || !id) return false;
  if (state.entitlements?.proActive || state.proActive) return true;

  if (type === 'course') {
    if (Array.isArray(state.enrolledCourses) && state.enrolledCourses.includes(id)) return true;
    const course = Array.isArray(state.courses) ? state.courses.find((c) => c.id === id) : null;
    return Boolean(course && !course.price);
  }

  if (type === 'exam') {
    if (Array.isArray(state.unlockedExams) && state.unlockedExams.includes(id)) return true;
    const exam = Array.isArray(state.exams) ? state.exams.find((e) => e.id === id) : null;
    return Boolean(exam && !exam.paid);
  }

  if (type === 'pdf') {
    if (Array.isArray(state.unlockedPdfs) && state.unlockedPdfs.includes(id)) return true;
    const pdf = PDF_RESOURCES.find((p) => p.id === id);
    return Boolean(pdf && pdf.free);
  }

  if (type === 'subscription') {
    return Boolean(state.entitlements?.proActive || state.proActive);
  }

  return false;
}

/**
 * Effective entitlement check: in v1_free mode, all courses, exams, and PDFs are unlocked.
 */
export function hasEntitlement(state, type, id) {
  if (getBillingMode() === 'v1_free' && (type === 'course' || type === 'exam' || type === 'pdf')) {
    return true;
  }
  return hasOwnedEntitlement(state, type, id);
}

export async function purchaseProduct(sku) {
  const entry = SKU_MAP.get(sku);
  if (!entry) {
    return { ok: false, reason: 'unknown_sku', sku };
  }

  const mode = getBillingMode();
  if (mode === 'v1_free') {
    return { ok: true, mode: 'v1_free', sku, item: entry };
  }

  if (mode === 'web_demo') {
    return { ok: true, mode: 'web_demo', sku, item: entry };
  }

  const purchases = typeof window !== 'undefined' ? window.Capacitor?.Plugins?.Purchases : undefined;
  if (!purchases || (typeof purchases.purchaseProduct !== 'function' && typeof purchases.purchaseStoreProduct !== 'function')) {
    return { ok: false, mode: 'iap', reason: 'store_not_configured', sku };
  }

  try {
    const receipt = typeof purchases.purchaseProduct === 'function'
      ? await purchases.purchaseProduct({ productIdentifier: sku })
      : await purchases.purchaseStoreProduct({ product: { identifier: sku } });
    return { ok: true, mode: 'iap', sku, item: entry, receipt };
  } catch (err) {
    return {
      ok: false,
      mode: 'iap',
      sku,
      reason: err?.code || 'purchase_failed',
      error: String(err?.message || err),
    };
  }
}

export async function restorePurchases() {
  const mode = getBillingMode();
  const purchases = typeof window !== 'undefined' ? window.Capacitor?.Plugins?.Purchases : undefined;

  if (mode === 'iap' && purchases && typeof purchases.restorePurchases === 'function') {
    try {
      const res = await purchases.restorePurchases();
      const rawIds = Array.isArray(res?.activeSubscriptions) || Array.isArray(res?.allPurchasedProductIdentifiers)
        ? [
          ...(Array.isArray(res.activeSubscriptions) ? res.activeSubscriptions : []),
          ...(Array.isArray(res.allPurchasedProductIdentifiers) ? res.allPurchasedProductIdentifiers : []),
        ]
        : (Array.isArray(res?.restored) ? res.restored : []);
      const restored = rawIds
        .filter((id) => SKU_MAP.has(id))
        .map((id) => SKU_MAP.get(id));
      return { ok: true, mode: 'iap', restored };
    } catch (err) {
      return {
        ok: false,
        mode: 'iap',
        restored: [],
        reason: err?.code || 'restore_failed',
        error: String(err?.message || err),
      };
    }
  }

  return { ok: true, restored: [], mode };
}
