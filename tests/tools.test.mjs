import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { WEATHER_CITIES } from '../js/data/life.js';
import { shindoScaleInfo } from '../js/services/api.js';
import { buildTrashScheduleIcs, buildVisaExpiryIcs } from '../js/utils/ics.js';

describe('47-prefecture weather dataset', () => {
  it('contains all 47 unique Japanese prefectures with valid Japan coordinates', () => {
    assert.equal(WEATHER_CITIES.length, 47);
    const ids = new Set();
    for (const c of WEATHER_CITIES) {
      assert.ok(c.id && !ids.has(c.id), `Duplicate or empty city id: ${c.id}`);
      ids.add(c.id);
      assert.ok(c.lat >= 24 && c.lat <= 46, `Invalid Japan latitude for ${c.id}: ${c.lat}`);
      assert.ok(c.lng >= 122 && c.lng <= 146, `Invalid Japan longitude for ${c.id}: ${c.lng}`);
      assert.ok(Array.isArray(c.daily) && c.daily.length === 7, `Expected 7-day fallback for ${c.id}`);
      assert.ok(Array.isArray(c.hourly) && c.hourly.length === 8, `Expected 8-slot hourly fallback for ${c.id}`);
    }
  });
});

describe('shindoScaleInfo()', () => {
  it('maps JMA intensity codes to accurate labels and severity levels', () => {
    assert.equal(shindoScaleInfo(70).label, '7');
    assert.equal(shindoScaleInfo(70).level, 'extreme');
    assert.equal(shindoScaleInfo(65).label, '6+');
    assert.equal(shindoScaleInfo(60).label, '6-');
    assert.equal(shindoScaleInfo(55).label, '5+');
    assert.equal(shindoScaleInfo(50).label, '5-');
    assert.equal(shindoScaleInfo(45).label, '4');
    assert.equal(shindoScaleInfo(30).label, '3');
    assert.equal(shindoScaleInfo(20).label, '2');
    assert.equal(shindoScaleInfo(10).label, '1');
    assert.equal(shindoScaleInfo(-1).label, '—');
  });
});

describe('RFC 5545 .ics calendar generator', () => {
  it('builds valid recurring garbage schedule .ics with alarms and escaped text', () => {
    const ics = buildTrashScheduleIcs('Shinjuku-ku', [
      { type: 'Burnable; paper, bags', days: ['Thứ 2', 'Thứ 5'], note: 'Before 08:00', bags: 'Clear' },
    ]);
    assert.match(ics, /^BEGIN:VCALENDAR\r\n/);
    assert.match(ics, /END:VCALENDAR\r\n$/);
    assert.match(ics, /RRULE:FREQ=WEEKLY;BYDAY=MO,TH/);
    assert.match(ics, /BEGIN:VALARM/);
    assert.match(ics, /Burnable\\; paper\\, bags/);
  });

  it('builds 4 visa expiry reminder events and rejects invalid dates', () => {
    assert.equal(buildVisaExpiryIcs('invalid-date'), null);
    assert.equal(buildVisaExpiryIcs(''), null);

    const ics = buildVisaExpiryIcs('2027-06-30', 'Engineer/Specialist');
    const eventCount = (ics.match(/BEGIN:VEVENT/g) || []).length;
    assert.equal(eventCount, 4);
    assert.match(ics, /DTSTART;VALUE=DATE:20270630/);
    assert.match(ics, /DTSTART;VALUE=DATE:20270401/); // 90 days before
    assert.match(ics, /DTSTART;VALUE=DATE:20270531/); // 30 days before
    assert.match(ics, /DTSTART;VALUE=DATE:20270623/); // 7 days before
  });
});
