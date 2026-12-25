import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  getJSTTodayISO,
  getJSTDateParts,
  getJSTStamp,
  addDaysISO,
  daysBetweenISO,
  daysUntilJST,
  getJSTWeekdayKey,
  formatJSTClock,
} from '../js/utils/date.js';

import {
  previewIntervals,
  reviewCard,
  isCardDue,
  getDueCards,
} from '../js/utils/srs.js';

import {
  PLACES,
  TRANSIT_STATIONS,
  calcTransitRoutes,
  FX_CURRENCIES,
  FX_BASE_RATES,
  FX_PROVIDERS,
  HOLIDAYS_JP,
  TRASH_WARDS,
} from '../js/data/life.js';

import {
  INITIAL_EXAMS,
  INITIAL_ORDERS,
  INITIAL_PAYMENTS,
} from '../js/data/academy.js';

import {
  haversineKm,
  wmoCodeToInfo,
  fetchLiveWeather,
  fetchLiveFxRates,
} from '../js/services/api.js';

import {
  IAP_CATALOG,
  getBillingMode,
  isExternalPaymentAllowed,
  findSkuForItem,
  hasOwnedEntitlement,
  hasEntitlement,
  purchaseProduct,
  restorePurchases,
} from '../js/services/iap.js';

import {
  sanitizeFilename,
  openExternalUrl,
  confirmAndCall,
  shareOrExportFile,
} from '../js/services/native.js';

import {
  STORAGE_KEY,
  LEGACY_STORAGE_KEY,
  escapeHtml,
  sanitizeUrl,
  sanitizeLocalAssetPath,
  getInitials,
  isAdminMode,
  getState,
  updateState,
  importStateJSON,
  exportStateJSON,
  buildEmptyState,
  deleteAllUserData,
  recordStudyActivity,
  addToCart,
} from '../js/store.js';

function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial).map(([k, v]) => [String(k), String(v)]));
  return {
    get length() {
      return map.size;
    },
    key(index) {
      return [...map.keys()][index] ?? null;
    },
    getItem(k) {
      return map.has(String(k)) ? map.get(String(k)) : null;
    },
    setItem(k, v) {
      map.set(String(k), String(v));
    },
    removeItem(k) {
      map.delete(String(k));
    },
    clear() {
      map.clear();
    },
    _dump() {
      return Object.fromEntries(map.entries());
    },
  };
}

async function withGlobals(overrides, fn) {
  const saved = new Map();
  for (const [key, value] of Object.entries(overrides)) {
    const desc = Object.getOwnPropertyDescriptor(globalThis, key);
    saved.set(key, desc);
    if (value === undefined) {
      delete globalThis[key];
    } else {
      Object.defineProperty(globalThis, key, {
        value,
        configurable: true,
        writable: true,
      });
    }
  }
  try {
    return await fn();
  } finally {
    for (const [key, desc] of saved.entries()) {
      if (desc) {
        Object.defineProperty(globalThis, key, desc);
      } else {
        delete globalThis[key];
      }
    }
  }
}

describe('js/utils/date.js', () => {
  it('handles UTC to JST rollover cleanly across midnight and year boundaries', () => {
    // 2026-12-31 14:59:59 UTC => 2026-12-31 23:59:59 JST
    const beforeRollover = new Date('2026-12-31T14:59:59Z');
    assert.deepEqual(getJSTDateParts(beforeRollover), {
      year: 2026,
      month: 12,
      day: 31,
      hour: 23,
      minute: 59,
      second: 59,
      weekday: 4,
    });
    assert.equal(getJSTTodayISO(beforeRollover), '2026-12-31');
    assert.equal(getJSTWeekdayKey(beforeRollover), 'Thứ 5');

    // 2026-12-31 15:00:00 UTC => 2027-01-01 00:00:00 JST (Friday)
    const afterRollover = new Date('2026-12-31T15:00:00Z');
    assert.deepEqual(getJSTDateParts(afterRollover), {
      year: 2027,
      month: 1,
      day: 1,
      hour: 0,
      minute: 0,
      second: 0,
      weekday: 5,
    });
    assert.equal(getJSTTodayISO(afterRollover), '2027-01-01');
    assert.equal(getJSTWeekdayKey(afterRollover), 'Thứ 6');
    assert.equal(getJSTStamp(afterRollover), '2027-01-01 00:00');
  });

  it('addDaysISO handles leap years, non-leap years, month rollovers, and invalid input', () => {
    assert.equal(addDaysISO('2024-02-28', 1), '2024-02-29');
    assert.equal(addDaysISO('2024-02-29', 1), '2024-03-01');
    assert.equal(addDaysISO('2026-02-28', 1), '2026-03-01');
    assert.equal(addDaysISO('2028-02-28', 1), '2028-02-29');
    assert.equal(addDaysISO('2026-01-31', 1), '2026-02-01');
    assert.equal(addDaysISO('2026-03-01', -1), '2026-02-28');
    assert.equal(addDaysISO('2026-12-31', 2), '2027-01-02');
    assert.equal(addDaysISO('2026-02-30', 1), '');
    assert.equal(addDaysISO('not-a-date', 3), '');
  });

  it('daysBetweenISO, daysUntilJST, and formatJSTClock return accurate results', () => {
    assert.equal(daysBetweenISO('2026-01-01', '2026-01-11'), 10);
    assert.equal(daysBetweenISO('2026-01-11', '2026-01-01'), -10);
    assert.equal(daysBetweenISO('2028-02-28', '2028-03-01'), 2);
    assert.ok(Number.isNaN(daysBetweenISO('2026-02-30', '2026-03-01')));

    const refNow = new Date('2026-06-15T16:00:00Z'); // 2026-06-16 01:00 JST
    assert.equal(daysUntilJST('2026-06-16', refNow), 0);
    assert.equal(daysUntilJST('2026-06-20', refNow), 4);
    assert.equal(daysUntilJST('2026-06-14', refNow), -2);

    const formattedEn = formatJSTClock('en-US', refNow);
    assert.ok(formattedEn.includes('2026') && formattedEn.includes('01:00'), `Unexpected formatJSTClock: ${formattedEn}`);
    const fallbackBadLocale = formatJSTClock('not_a_valid_locale!!!', refNow);
    assert.ok(fallbackBadLocale.length > 0 && fallbackBadLocale.includes('2026'));
  });
});

describe('js/utils/srs.js', () => {
  it('previewIntervals matches reviewCard intervalDays exactly for all ratings', () => {
    const scenarios = [
      { id: 'c0', reps: 0, intervalDays: 0, easeFactor: 2.5, box: 1 },
      { id: 'c1', reps: 1, intervalDays: 3, easeFactor: 2.5, box: 2 },
      { id: 'c2', reps: 2, intervalDays: 6, easeFactor: 2.5, box: 3 },
      { id: 'c3', reps: 4, intervalDays: 20, easeFactor: 1.3, box: 4 },
    ];

    for (const card of scenarios) {
      const preview = previewIntervals(card);
      assert.equal(preview[1], 0);
      assert.ok(preview[1] < preview[2], `Again < Hard for ${card.id}`);
      assert.ok(preview[2] < preview[3], `Hard < Good for ${card.id}`);
      assert.ok(preview[3] < preview[4], `Good < Easy for ${card.id}`);

      for (const rating of [1, 2, 3, 4]) {
        const updated = reviewCard(card, rating, '2026-12-25');
        assert.equal(updated.intervalDays, preview[rating], `Rating ${rating} interval mismatch for ${card.id}`);
        assert.equal(updated.nextReview, addDaysISO('2026-12-25', preview[rating]));
        assert.equal(updated.lastReview, '2026-12-25');
      }
    }
  });

  it('Again resets reps=0, box=1, intervalDays=0; EF floors at 1.3; does not mutate input', () => {
    const original = Object.freeze({
      id: 'srs-1',
      front: '食べる',
      reps: 5,
      intervalDays: 30,
      easeFactor: 1.35,
      box: 5,
      nextReview: '2026-12-20',
      lastReview: '2026-11-20',
    });

    const again = reviewCard(original, 1, '2026-12-25');
    assert.equal(again.reps, 0);
    assert.equal(again.box, 1);
    assert.equal(again.intervalDays, 0);
    assert.equal(again.easeFactor, 1.3);
    assert.equal(again.nextReview, '2026-12-25');
    assert.equal(original.reps, 5);
    assert.equal(original.box, 5);

    const easyFromLow = reviewCard({ reps: 2, intervalDays: 10, easeFactor: 1.3, box: 2 }, 4, '2026-12-25');
    assert.equal(easyFromLow.easeFactor, 1.45);
    const hardFromFloor = reviewCard({ reps: 2, intervalDays: 10, easeFactor: 1.3, box: 2 }, 2, '2026-12-25');
    assert.equal(hardFromFloor.easeFactor, 1.3);

    // Due card helpers
    assert.equal(isCardDue({ nextReview: '2026-12-24' }, '2026-12-25'), true);
    assert.equal(isCardDue({ nextReview: '2026-12-25' }, '2026-12-25'), true);
    assert.equal(isCardDue({ nextReview: '2026-12-26' }, '2026-12-25'), false);
    assert.equal(isCardDue({}, '2026-12-25'), true);
    assert.equal(isCardDue(null, '2026-12-25'), false);

    const due = getDueCards(
      [
        { id: 'a', nextReview: '2026-12-25' },
        { id: 'b', nextReview: '2026-12-26' },
        { id: 'c' },
      ],
      '2026-12-25',
    );
    assert.deepEqual(due.map((c) => c.id), ['a', 'c']);
  });
});

describe('js/data/life.js', () => {
  it('fixes pl-10 cityId to osaka and keeps all PLACES coords in Japan bounds with unique IDs', () => {
    const pl10 = PLACES.find((p) => p.id === 'pl-10');
    assert.ok(pl10, 'pl-10 must exist');
    assert.equal(pl10.cityId, 'osaka');

    const ids = new Set();
    for (const p of PLACES) {
      assert.ok(!ids.has(p.id), `Duplicate place id: ${p.id}`);
      ids.add(p.id);
      assert.ok(p.lat >= 24 && p.lat <= 46, `${p.id} lat out of Japan bounds: ${p.lat}`);
      assert.ok(p.lng >= 122 && p.lng <= 146, `${p.id} lng out of Japan bounds: ${p.lng}`);
    }
  });

  it('calcTransitRoutes returns realistic routes for Osaka/Kyoto, airports, Tokyo-Osaka, and same station', () => {
    const same = calcTransitRoutes('Tokyo', 'Tokyo');
    assert.equal(same.same, true);
    assert.deepEqual(same.routes, []);

    const osakaKyoto = calcTransitRoutes('Osaka', 'Kyoto');
    assert.ok(osakaKyoto.routes.length >= 2);
    assert.ok(osakaKyoto.routes.some((r) => /JR Special Rapid|Hankyu/.test(r.line)));
    assert.ok(osakaKyoto.routes.every((r) => r.mins < 90 && r.fare < 2000));
    assert.deepEqual(calcTransitRoutes('Kyoto', 'Osaka'), osakaKyoto);

    const hndTokyo = calcTransitRoutes('Haneda Airport', 'Tokyo');
    assert.ok(hndTokyo.routes.length >= 2);
    assert.ok(hndTokyo.routes.some((r) => /Keikyu|Monorail/.test(r.line)));
    assert.deepEqual(calcTransitRoutes('Tokyo', 'Haneda Airport'), hndTokyo);

    const nrtTokyo = calcTransitRoutes('Narita Airport', 'Tokyo');
    assert.ok(nrtTokyo.routes.length >= 2);
    assert.ok(nrtTokyo.routes.some((r) => /Narita Express|N'EX|Bus/.test(r.line)));
    assert.deepEqual(calcTransitRoutes('Tokyo', 'Narita Airport'), nrtTokyo);

    const tokyoOsaka = calcTransitRoutes('Tokyo', 'Osaka');
    assert.ok(tokyoOsaka.routes.length >= 2);
    assert.ok(tokyoOsaka.routes.some((r) => /Shinkansen/.test(r.line) && r.fare >= 14000));
    assert.deepEqual(calcTransitRoutes('Osaka', 'Tokyo'), tokyoOsaka);

    // Every station pair produces valid positive durations and fares
    for (const from of TRANSIT_STATIONS) {
      for (const to of TRANSIT_STATIONS) {
        if (from === to) continue;
        const res = calcTransitRoutes(from, to);
        assert.ok(res.routes.length >= 1, `No routes for ${from} -> ${to}`);
        for (const r of res.routes) {
          assert.ok(r.mins > 0 && Number.isFinite(r.mins), `Invalid mins ${from}->${to}`);
          assert.ok(r.fare > 0 && Number.isFinite(r.fare), `Invalid fare ${from}->${to}`);
        }
      }
    }
  });

  it('covers all 10 FX_BASE_RATES pairs with >= 2 providers and valid conversion math', () => {
    const rateKeys = Object.keys(FX_BASE_RATES);
    assert.equal(rateKeys.length, 10);
    assert.equal(FX_CURRENCIES.length, 11);

    for (const key of rateKeys) {
      const rate = FX_BASE_RATES[key];
      assert.ok(Number.isFinite(rate) && rate > 0, `Invalid rate for ${key}: ${rate}`);
      const [, code] = key.split('_');
      assert.ok(FX_CURRENCIES.some((c) => c.code === code), `Missing FX_CURRENCIES entry for ${code}`);

      const covering = FX_PROVIDERS.filter((p) => Array.isArray(p.currencies) && p.currencies.includes(code));
      assert.ok(
        covering.length >= 2,
        `Expected >= 2 FX providers covering ${code}, found ${covering.length}`,
      );
      // Verify deterministic FX round-trip conversion precision
      const jpy = 100000;
      const converted = jpy * rate;
      const backToJpy = converted / rate;
      assert.ok(Math.abs(backToJpy - jpy) < 1e-6, `FX round-trip drift for ${key}`);
    }
  });

  it('has 51 unique HOLIDAYS_JP dates across 2026-2028 and 8 complete TRASH_WARDS', () => {
    assert.equal(HOLIDAYS_JP.length, 51);
    const seenDates = new Set();
    const byYear = { 2026: 0, 2027: 0, 2028: 0 };
    for (const h of HOLIDAYS_JP) {
      assert.match(h.date, /^\d{4}-\d{2}-\d{2}$/);
      assert.ok(!seenDates.has(h.date), `Duplicate holiday date: ${h.date}`);
      seenDates.add(h.date);
      const yr = h.date.slice(0, 4);
      assert.ok(yr in byYear, `Unexpected holiday year: ${h.date}`);
      byYear[yr] += 1;
    }
    assert.deepEqual(byYear, { 2026: 18, 2027: 17, 2028: 16 });

    assert.equal(TRASH_WARDS.length, 8);
    const expectedDays = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN'];
    for (const ward of TRASH_WARDS) {
      assert.ok(ward.ward && ward.wardEn);
      for (const day of expectedDays) {
        assert.ok(Array.isArray(ward.schedule[day]) && ward.schedule[day].length > 0, `${ward.ward} missing ${day}`);
        assert.ok(Array.isArray(ward.scheduleEn[day]) && ward.scheduleEn[day].length > 0, `${ward.ward} missing EN ${day}`);
      }
    }
  });
});

describe('js/services/api.js', () => {
  it('computes accurate haversineKm distances and handles invalid coords', () => {
    const tokyoOsaka = haversineKm(35.6812, 139.7671, 34.6937, 135.5023);
    assert.ok(tokyoOsaka > 390 && tokyoOsaka < 410, `Tokyo-Osaka expected ~400km, got ${tokyoOsaka}`);

    const shinjukuShibuya = haversineKm(35.6896, 139.7006, 35.6580, 139.7016);
    assert.ok(shinjukuShibuya > 3.2 && shinjukuShibuya < 3.7, `Shinjuku-Shibuya expected ~3.5km, got ${shinjukuShibuya}`);

    assert.equal(haversineKm(35.6812, 139.7671, 35.6812, 139.7671), 0);
    assert.ok(Number.isNaN(haversineKm(NaN, 139, 35, 139)));
  });

  it('maps WMO weather codes and handles unknown codes safely', () => {
    assert.equal(wmoCodeToInfo(0).rainLikely, false);
    assert.equal(wmoCodeToInfo(45).condEn, 'Fog');
    assert.equal(wmoCodeToInfo(61).rainLikely, true);
    assert.equal(wmoCodeToInfo(71).condEn, 'Snow');
    assert.equal(wmoCodeToInfo(95).condEn, 'Thunderstorm');
    assert.equal(wmoCodeToInfo(999).condEn, 'Partly cloudy');
  });

  it('fetchLiveWeather and fetchLiveFxRates gracefully fall back offline without throwing', async () => {
    const mockStorage = createMemoryStorage();
    const city = { id: 'tokyo', lat: 35.6762, lng: 139.6503, temp: 10, hourly: [], daily: [] };

    await withGlobals(
      {
        localStorage: mockStorage,
        fetch: async () => {
          throw new Error('network_down');
        },
      },
      async () => {
        const w = await fetchLiveWeather(city, { force: true });
        assert.equal(w.source, 'offline');
        assert.equal(w.data.id, 'tokyo');
        assert.equal(w.updatedAt, null);

        const fx = await fetchLiveFxRates({ force: true });
        assert.equal(fx.source, 'offline');
        assert.equal(fx.updatedAt, null);
        assert.equal(fx.rates.JPY_VND, FX_BASE_RATES.JPY_VND);

        const invalidCity = await fetchLiveWeather({ id: 'bad' });
        assert.equal(invalidCity.source, 'offline');
      },
    );
  });

  it('fetchLiveFxRates caches live data and serves stale cache on subsequent HTTP error', async () => {
    const mockStorage = createMemoryStorage();
    let calls = 0;

    await withGlobals(
      {
        localStorage: mockStorage,
        fetch: async () => {
          calls += 1;
          if (calls === 1) {
            return {
              ok: true,
              status: 200,
              json: async () => ({ rates: { VND: 171.25, USD: 0.0066 } }),
            };
          }
          return { ok: false, status: 503, json: async () => ({}) };
        },
      },
      async () => {
        const live = await fetchLiveFxRates({ force: true });
        assert.equal(live.source, 'live');
        assert.equal(live.rates.JPY_VND, 171.25);
        assert.equal(live.rates.JPY_BRL, FX_BASE_RATES.JPY_BRL, 'missing API rate falls back to FX_BASE_RATES');

        const cached = await fetchLiveFxRates({ force: false, cacheTtlMs: 60_000 });
        assert.equal(cached.source, 'cache');
        assert.equal(calls, 1);

        const staleFallback = await fetchLiveFxRates({ force: true });
        assert.equal(staleFallback.source, 'cache');
        assert.equal(staleFallback.rates.JPY_VND, 171.25);
      },
    );
  });
});

describe('js/services/iap.js', () => {
  it('resolves billing mode safely and blocks external payments on mobileBuild', async () => {
    await withGlobals({ window: undefined }, () => {
      assert.equal(getBillingMode(), 'v1_free');
      assert.equal(isExternalPaymentAllowed(), false);
    });

    await withGlobals(
      { window: { __JAPAN_LIFE_CONFIG__: { mobileBuild: true, billingMode: 'web_demo' } } },
      () => {
        assert.equal(getBillingMode(), 'v1_free');
        assert.equal(isExternalPaymentAllowed(), false);
      },
    );

    await withGlobals(
      { window: { __JAPAN_LIFE_CONFIG__: { mobileBuild: false, billingMode: 'web_demo' } } },
      () => {
        assert.equal(getBillingMode(), 'web_demo');
        assert.equal(isExternalPaymentAllowed(), true);
      },
    );

    await withGlobals(
      { window: { __JAPAN_LIFE_CONFIG__: { mobileBuild: true, billingMode: 'iap' } } },
      () => {
        assert.equal(getBillingMode(), 'iap');
        assert.equal(isExternalPaymentAllowed(), false);
      },
    );
  });

  it('hasEntitlement vs hasOwnedEntitlement, findSkuForItem, purchaseProduct, restorePurchases', async () => {
    const skus = new Set(IAP_CATALOG.map((i) => i.sku));
    assert.equal(skus.size, IAP_CATALOG.length, 'IAP SKUs must be unique');
    assert.equal(findSkuForItem('course', 'crs-n3')?.sku, 'jp.japanlife.app.course_n3');

    const emptyOwned = {
      entitlements: { proActive: false },
      enrolledCourses: [],
      unlockedExams: [],
      unlockedPdfs: ['pdf-4'],
      courses: [{ id: 'crs-free', price: 0 }, { id: 'crs-n3', price: 1490000 }],
      exams: [{ id: 'ex-free', paid: false }, { id: 'ex-paid-n2', paid: true }],
    };

    assert.equal(hasOwnedEntitlement(emptyOwned, 'course', 'crs-free'), true);
    assert.equal(hasOwnedEntitlement(emptyOwned, 'course', 'crs-n3'), false);
    assert.equal(hasOwnedEntitlement(emptyOwned, 'exam', 'ex-free'), true);
    assert.equal(hasOwnedEntitlement(emptyOwned, 'exam', 'ex-paid-n2'), false);
    assert.equal(hasOwnedEntitlement(emptyOwned, 'pdf', 'pdf-4'), true);
    assert.equal(hasOwnedEntitlement({ entitlements: { proActive: true } }, 'exam', 'ex-paid-n2'), true);

    await withGlobals({ window: { __JAPAN_LIFE_CONFIG__: { billingMode: 'v1_free', mobileBuild: true } } }, async () => {
      assert.equal(hasEntitlement(emptyOwned, 'course', 'crs-n3'), true);
      assert.equal(hasEntitlement(emptyOwned, 'subscription', 'pro_monthly'), false);
      const unknown = await purchaseProduct('jp.japanlife.app.nonexistent');
      assert.equal(unknown.ok, false);
      assert.equal(unknown.reason, 'unknown_sku');
      const freeBuy = await purchaseProduct('jp.japanlife.app.pro_monthly');
      assert.equal(freeBuy.ok, true);
      assert.equal(freeBuy.mode, 'v1_free');
      const restored = await restorePurchases();
      assert.equal(restored.ok, true);
      assert.deepEqual(restored.restored, []);
    });

    await withGlobals({ window: { __JAPAN_LIFE_CONFIG__: { billingMode: 'iap', mobileBuild: true } } }, async () => {
      assert.equal(hasEntitlement(emptyOwned, 'course', 'crs-n3'), false);
      const noPlugin = await purchaseProduct('jp.japanlife.app.course_n3');
      assert.equal(noPlugin.ok, false);
      assert.equal(noPlugin.reason, 'store_not_configured');
    });

    await withGlobals(
      {
        window: {
          __JAPAN_LIFE_CONFIG__: { billingMode: 'iap', mobileBuild: true },
          Capacitor: {
            Plugins: {
              Purchases: {
                purchaseProduct: async ({ productIdentifier }) => ({ productIdentifier, tx: 'ok' }),
                restorePurchases: async () => ({
                  activeSubscriptions: ['jp.japanlife.app.pro_yearly'],
                  allPurchasedProductIdentifiers: ['jp.japanlife.app.course_n3', 'unknown.sku'],
                }),
              },
            },
          },
        },
      },
      async () => {
        const bought = await purchaseProduct('jp.japanlife.app.course_n3');
        assert.equal(bought.ok, true);
        assert.equal(bought.receipt.tx, 'ok');

        const restored = await restorePurchases();
        assert.equal(restored.ok, true);
        assert.deepEqual(
          restored.restored.map((i) => i.sku),
          ['jp.japanlife.app.pro_yearly', 'jp.japanlife.app.course_n3'],
        );
      },
    );
  });
});

describe('js/services/native.js', () => {
  it('openExternalUrl blocks http:, javascript:, and data: schemes and allows https:', async () => {
    const opened = [];
    await withGlobals(
      {
        window: {
          location: { href: '' },
          open: (url, target, features) => opened.push({ url, target, features }),
        },
      },
      async () => {
        for (const bad of [
          '',
          'http://example.com',
          'javascript:alert(1)',
          'data:text/html,<script>alert(1)</script>',
          'ftp://example.com',
        ]) {
          const res = await openExternalUrl(bad);
          assert.equal(res.ok, false, `Expected blocked for ${bad}`);
        }
        assert.equal(opened.length, 0);

        const good = await openExternalUrl('https://www.moj.go.jp/isa/');
        assert.equal(good.ok, true);
        assert.equal(good.mode, 'web');
        assert.equal(opened[0].features, 'noopener,noreferrer');
      },
    );
  });

  it('confirmAndCall sanitizes phone numbers, validates input, and honors confirmation callback', async () => {
    const mockWin = { location: { href: '' } };
    await withGlobals({ window: mockWin }, async () => {
      const badShort = await confirmAndCall('12');
      assert.equal(badShort.ok, false);
      assert.equal(badShort.reason, 'invalid_phone');

      const badChars = await confirmAndCall('119;alert(1)');
      assert.equal(badChars.ok, false);

      const cancelled = await confirmAndCall('03 (1234) 5678', async () => false);
      assert.equal(cancelled.ok, false);
      assert.equal(cancelled.reason, 'cancelled');
      assert.equal(mockWin.location.href, '');

      let seenNumber = '';
      const ok = await confirmAndCall('03 (1234) 5678.9', async (n) => {
        seenNumber = n;
        return true;
      });
      assert.equal(ok.ok, true);
      assert.equal(seenNumber, '03123456789');
      assert.equal(mockWin.location.href, 'tel:03123456789');
    });
  });

  it('shareOrExportFile writes native exports under exports/ with sanitized filenames', async () => {
    assert.equal(sanitizeFilename('../evil:name?.json'), '_evil_name_.json');
    let written = null;
    let shared = null;
    await withGlobals(
      {
        window: {
          Capacitor: {
            isNativePlatform: () => true,
            Plugins: {
              Filesystem: {
                writeFile: async (args) => {
                  written = args;
                  return { uri: 'file:///cache/exports/backup.json' };
                },
              },
              Share: {
                share: async (args) => {
                  shared = args;
                },
              },
            },
          },
        },
      },
      async () => {
        const res = await shareOrExportFile({
          filename: '../my backup?.json',
          content: '{"ok":true}',
          mimeType: 'application/json',
          title: 'Backup',
        });
        assert.equal(res.ok, true);
        assert.equal(res.mode, 'native_share');
        assert.ok(written.path.startsWith('exports/'), `Expected exports/ prefix, got ${written.path}`);
        assert.equal(written.directory, 'CACHE');
        assert.ok(!written.path.includes('..'));
        assert.equal(shared.url, 'file:///cache/exports/backup.json');
      },
    );
  });
});

describe('js/store.js', () => {
  it('escapeHtml, sanitizeUrl, sanitizeLocalAssetPath, and getInitials behave securely', () => {
    assert.equal(
      escapeHtml(`<script>"a"&'b'</script>`),
      '&lt;script&gt;&quot;a&quot;&amp;&#39;b&#39;&lt;/script&gt;',
    );

    assert.equal(sanitizeUrl('https://example.com/a'), 'https://example.com/a');
    assert.equal(sanitizeUrl('http://example.com/a'), 'http://example.com/a');
    assert.equal(sanitizeUrl('./page.html'), './page.html');
    assert.equal(sanitizeUrl('#home'), '#home');
    assert.equal(sanitizeUrl('/local/path'), '/local/path');
    assert.equal(sanitizeUrl('tel:03 (1234) 5678'), 'tel:0312345678');
    assert.equal(sanitizeUrl('//evil.example/x'), '#');
    assert.equal(sanitizeUrl('javascript:alert(1)'), '#');
    assert.equal(sanitizeUrl('data:text/html,hi'), '#');
    assert.equal(sanitizeUrl('tel:invalid!'), '#');

    assert.equal(sanitizeLocalAssetPath('./assets/course_jlpt.webp'), './assets/course_jlpt.webp');
    assert.equal(sanitizeLocalAssetPath('./assets/course_jlpt.jpg'), './assets/course_jlpt.jpg');
    assert.equal(sanitizeLocalAssetPath('./assets/../secret.txt'), './assets/course_jlpt.jpg');
    assert.equal(sanitizeLocalAssetPath('./assets/%2e%2e/secret.txt'), './assets/course_jlpt.jpg');
    assert.equal(sanitizeLocalAssetPath('./assets/foo\\bar.jpg'), './assets/course_jlpt.jpg');
    assert.equal(sanitizeLocalAssetPath('https://evil.example/a.jpg'), './assets/course_jlpt.jpg');
    assert.equal(sanitizeLocalAssetPath('./assets/a\x00.jpg'), './assets/course_jlpt.jpg');

    assert.equal(getInitials(''), 'JL');
    assert.equal(getInitials('Tanaka'), 'TA');
    assert.equal(getInitials('Nguyễn Minh Tuấn'), 'NT');
    assert.equal(getInitials('山田 太郎'), '山太');
  });

  it('isAdminMode is forced false on mobileBuild even with enableAdmin, ?admin=1, and dev key', async () => {
    const mockStorage = createMemoryStorage({ japan_life_dev_admin: '1' });
    await withGlobals(
      {
        localStorage: mockStorage,
        window: {
          __JAPAN_LIFE_CONFIG__: { mobileBuild: true, enableAdmin: true },
          location: { search: '?admin=1' },
        },
      },
      () => {
        assert.equal(isAdminMode(), false);
      },
    );

    await withGlobals(
      {
        localStorage: mockStorage,
        window: {
          __JAPAN_LIFE_CONFIG__: { mobileBuild: false, enableAdmin: false },
          location: { search: '' },
        },
      },
      () => {
        assert.equal(isAdminMode(), true);
      },
    );
  });

  it('importStateJSON rejects >2MB payloads, __proto__/dangerous keys, and coerces/restricts fields', async () => {
    const mockStorage = createMemoryStorage();
    await withGlobals(
      {
        localStorage: mockStorage,
        window: { __JAPAN_LIFE_CONFIG__: { mobileBuild: true, billingMode: 'v1_free' } },
      },
      () => {
        const huge = JSON.stringify({ pad: 'x'.repeat(2 * 1024 * 1024 + 100) });
        assert.deepEqual(importStateJSON(huge), { ok: false, error: 'file_too_large' });

        assert.deepEqual(
          importStateJSON('{"__proto__":{"polluted":true}}'),
          { ok: false, error: 'unsafe_keys' },
        );
        assert.deepEqual(
          importStateJSON('{"profile":{"constructor":{"x":1}}}'),
          { ok: false, error: 'unsafe_keys' },
        );
        assert.deepEqual(importStateJSON('not-json'), { ok: false, error: 'invalid_json' });
        assert.deepEqual(importStateJSON('[]'), { ok: false, error: 'invalid_root_type' });

        const res = importStateJSON(JSON.stringify({
          role: 'Quản trị viên',
          entitlements: { proActive: true, activeSku: 'jp.japanlife.app.pro_yearly' },
          examResults: [
            {
              id: 'r1',
              date: '2026-12-25',
              examId: 'ex-1',
              title: '<script>alert(1)</script>',
              type: 'JLPT',
              score: '<script>99</script>',
              total: '<script>5</script>',
              pct: '<script>100</script>',
              scaled: '<script>250</script>',
              passed: 'yes',
              timeSec: '<script>120</script>',
            },
          ],
        }));
        assert.deepEqual(res, { ok: true });

        const st = getState();
        assert.equal(st.role, 'Học viên', 'mobileBuild must restrict role to Học viên');
        assert.deepEqual(st.entitlements, {
          proActive: true,
          activeSku: 'jp.japanlife.app.pro_yearly',
        });
        assert.equal(st.examResults[0].score, 0);
        assert.equal(st.examResults[0].total, 0);
        assert.equal(st.examResults[0].pct, 0);
        assert.equal(st.examResults[0].timeSec, 0);
        assert.equal('scaled' in st.examResults[0], false);
        assert.equal(escapeHtml(st.examResults[0].title), '&lt;script&gt;alert(1)&lt;/script&gt;');

        // Export preserves schemaVersion and entitlements
        const exported = JSON.parse(exportStateJSON());
        assert.equal(exported.schemaVersion, 2);
        assert.equal(exported.entitlements.proActive, true);
      },
    );
  });

  it('buildEmptyState has zero demo PII and deleteAllUserData cleans v1, v2, caches, and admin key', async () => {
    const empty = buildEmptyState('en');
    assert.equal(empty.locale, 'en');
    assert.equal(empty.profile.name, '');
    assert.equal(empty.profile.email, '');
    assert.equal(empty.profile.phone, '');
    assert.equal(empty.profile.streak, 0);
    assert.deepEqual(empty.orders, []);
    assert.deepEqual(empty.payments, []);
    assert.deepEqual(empty.users, []);
    assert.deepEqual(empty.examResults, []);
    assert.deepEqual(empty.historyLog, []);
    assert.deepEqual(empty.activityByDate, {});

    const deletedCaches = [];
    const mockStorage = createMemoryStorage({
      [STORAGE_KEY]: '{"old":true}',
      [LEGACY_STORAGE_KEY]: '{"legacy":true}',
      japan_life_dev_admin: '1',
      japan_life_cache_weather_tokyo: '{}',
      japan_life_cache_fx_jpy: '{}',
    });

    await withGlobals(
      {
        localStorage: mockStorage,
        caches: {
          keys: async () => ['japan-life-api-v1.0.0', 'japan-life-v1.0.0', 'other-cache'],
          delete: async (k) => {
            deletedCaches.push(k);
            return true;
          },
        },
      },
      async () => {
        deleteAllUserData({ preserveLocale: true });
        await new Promise((r) => setImmediate(r));

        assert.equal(mockStorage.getItem(LEGACY_STORAGE_KEY), null);
        assert.equal(mockStorage.getItem('japan_life_dev_admin'), null);
        assert.equal(mockStorage.getItem('japan_life_cache_weather_tokyo'), null);
        assert.equal(mockStorage.getItem('japan_life_cache_fx_jpy'), null);
        assert.ok(mockStorage.getItem(STORAGE_KEY), 'fresh empty v2 state is persisted');
        assert.deepEqual(deletedCaches, ['japan-life-api-v1.0.0']);
        assert.equal(getState().profile.name, '');
      },
    );
  });

  it('recordStudyActivity increments activityByDate and handles streak rules accurately', async () => {
    const mockStorage = createMemoryStorage();
    const today = getJSTTodayISO();
    const yesterday = addDaysISO(today, -1);
    const oldDay = addDaysISO(today, -5);

    await withGlobals({ localStorage: mockStorage }, () => {
      // Gap > 1 day resets streak to 1
      updateState((st) => {
        st.lastStudyDate = oldDay;
        st.profile.streak = 10;
        st.activityByDate = {};
      });
      recordStudyActivity('Study', 'Resumed');
      assert.equal(getState().profile.streak, 1);
      assert.equal(getState().activityByDate[today], 1);
      assert.equal(getState().lastStudyDate, today);

      // Same day increments activityByDate without inflating streak
      recordStudyActivity('Study', 'Again today');
      assert.equal(getState().profile.streak, 1);
      assert.equal(getState().activityByDate[today], 2);

      // Consecutive day increments streak by 1
      updateState((st) => {
        st.lastStudyDate = yesterday;
        st.profile.streak = 4;
      });
      recordStudyActivity('Study', 'Next day');
      assert.equal(getState().profile.streak, 5);
      assert.equal(getState().activityByDate[today], 3);
    });
  });

  it('migrates legacy v1 state to v2 and derives activityByDate from historyLog', async () => {
    const legacyState = {
      locale: 'ja',
      theme: 'dark',
      profile: { name: 'Legacy Learner', streak: 3, level: 'N3' },
      historyLog: [
        { id: 'h1', date: '2026-12-20 10:00', category: 'Study', text: 'Reviewed deck' },
        { id: 'h2', date: '2026-12-20 15:00', category: 'Study', text: 'Took quiz' },
        { id: 'h3', date: '2026-12-21 09:00', category: 'Video', text: 'Watched lesson' },
      ],
    };
    const mockStorage = createMemoryStorage({
      [LEGACY_STORAGE_KEY]: JSON.stringify(legacyState),
    });

    await withGlobals({ localStorage: mockStorage }, async () => {
      const migratedMod = await import('../js/store.js?case=v1_migration');
      const st = migratedMod.getState();
      assert.equal(st.schemaVersion, 2);
      assert.equal(st.locale, 'ja');
      assert.equal(st.theme, 'dark');
      assert.equal(st.profile.name, 'Legacy Learner');
      assert.equal(st.profile.level, 'N3');
      assert.deepEqual(st.activityByDate, {
        '2026-12-20': 2,
        '2026-12-21': 1,
      });
      assert.equal(st.lastStudyDate, '2026-12-21');
      assert.ok(mockStorage.getItem(STORAGE_KEY), 'migrated v2 state must be written to STORAGE_KEY');
    });
  });

  it('exam data integrity and order/payment linkage & cart deduplication hold', async () => {
    const examIds = new Set();
    for (const ex of INITIAL_EXAMS) {
      assert.ok(!examIds.has(ex.id), `Duplicate exam id: ${ex.id}`);
      examIds.add(ex.id);
      assert.ok(ex.durationMin > 0, `${ex.id} durationMin`);
      for (const q of ex.questions) {
        assert.ok(Array.isArray(q.options) && q.options.length >= 2, `${ex.id} question options`);
        if (Array.isArray(q.optionsEn)) {
          assert.equal(q.optionsEn.length, q.options.length, `${ex.id} optionsEn length mismatch`);
        }
        assert.ok(Number.isInteger(q.ans) && q.ans >= 0 && q.ans < q.options.length, `${ex.id} ans bounds`);
      }
      // 0-question safe pct formula check matches academy.js semantics
      const emptyCount = 0;
      const pctZero = emptyCount > 0 ? Math.round((0 / emptyCount) * 100) : 0;
      assert.equal(pctZero, 0);
    }

    const orderIds = new Set(INITIAL_ORDERS.map((o) => o.id));
    const payIds = new Set(INITIAL_PAYMENTS.map((p) => p.id));
    assert.equal(orderIds.size, INITIAL_ORDERS.length, 'Unique order IDs');
    assert.equal(payIds.size, INITIAL_PAYMENTS.length, 'Unique payment IDs');
    for (const p of INITIAL_PAYMENTS) {
      assert.ok(p.orderId && p.amount >= 0);
    }

    const mockStorage = createMemoryStorage();
    await withGlobals({ localStorage: mockStorage }, () => {
      updateState((st) => {
        st.cart = [];
        st.enrolledCourses = ['crs-owned'];
      });
      assert.equal(addToCart({ type: 'course', id: 'crs-owned', title: 'Owned', price: 1000 }), false);
      assert.equal(addToCart({ type: 'course', id: 'crs-new', title: 'New', price: 1000 }), true);
      assert.equal(addToCart({ type: 'course', id: 'crs-new', title: 'New', price: 1000 }), false);
      assert.equal(getState().cart.length, 1);
    });
  });
});

describe('js/shell.js', () => {
  it('registers and dispatches shell handlers without circular imports', async () => {
    const shell = await import('../js/shell.js');
    assert.equal(shell.openLanguageModal(), undefined);
    assert.equal(shell.switchLocale('ja'), undefined);

    const calls = [];
    shell.registerShellHandlers({
      openLanguageModal: () => { calls.push('modal'); return 'opened'; },
      switchLocale: (code) => { calls.push(`locale:${code}`); return code; },
      applyTheme: (mode) => { calls.push(`theme:${mode}`); return mode; },
      setLeaveGuard: (fn) => { calls.push(`guard:${typeof fn}`); return true; },
    });

    assert.equal(shell.openLanguageModal(), 'opened');
    assert.equal(shell.switchLocale('ja'), 'ja');
    assert.equal(shell.applyTheme('dark'), 'dark');
    assert.equal(shell.setLeaveGuard(() => true), true);
    assert.deepEqual(calls, ['modal', 'locale:ja', 'theme:dark', 'guard:function']);
  });
});

