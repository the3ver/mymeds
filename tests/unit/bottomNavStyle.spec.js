import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// jsdom has no layout engine, so these tests pin the CSS rules that keep the
// bottom nav badges visible when the root font size grows (UI scale, Android
// display size). Vuetify gives the nav a fixed 56px height with overflow hidden
// and places the badge 1.25rem - 12px above the icon, so with larger fonts the
// rem-sized content outgrows the nav and the badge top gets clipped.
const css = readFileSync(join(__dirname, '../../src/style.css'), 'utf8');

function rule(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return css.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{([^}]*)\\}`))?.[1] ?? '';
}

function remValue(body, property) {
  const m = body.match(new RegExp(`(?:^|[;\\s])${property}:\\s*(-?[\\d.]+)rem`));
  return m ? parseFloat(m[1]) : NaN;
}

const NAV = '.m3-bottom-nav';
const NAV_BTN = '.m3-bottom-nav .v-bottom-navigation__content > .v-btn';
const NAV_BADGE = '.m3-bottom-nav .v-badge__badge';

describe('bottom nav style', () => {
  it('lets the nav grow with its content instead of Vuetify fixed 56px height', () => {
    expect(rule(NAV)).toMatch(/(?:^|[;\s])height:\s*auto\s*!important/);
    expect(rule(NAV)).toMatch(/min-height:\s*56px/);
    expect(rule(NAV_BTN)).toMatch(/(?:^|[;\s])height:\s*auto\s*!important/);
    expect(rule(NAV_BTN)).toMatch(/min-height:\s*56px/);
  });

  it('keeps the badge overhang (rem) smaller than the button padding (rem), so the badge stays inside at any font size', () => {
    const badge = rule(NAV_BADGE);
    expect(badge).toMatch(/bottom:\s*auto\s*!important/);
    const overhang = -remValue(badge, 'top');
    const padding = remValue(rule(NAV_BTN), 'padding-block');
    expect(overhang).toBeGreaterThan(0);
    expect(padding).toBeGreaterThan(overhang);
  });
});
