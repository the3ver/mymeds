import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';

// Android draws the notification badge (status bar small icon) from the alpha
// channel only. An opaque image therefore shows up as a plain white square.
const ROOT = join(__dirname, '../..');
const BADGE = 'notification-badge.png';
const NOTIFYING_FILES = ['src/sw.js', 'src/modules/common/utils/reminderService.js'];

function readPng(path) {
  const buf = readFileSync(path);
  let offset = 8;
  let header;
  const idat = [];
  while (offset < buf.length) {
    const length = buf.readUInt32BE(offset);
    const type = buf.toString('ascii', offset + 4, offset + 8);
    const data = buf.subarray(offset + 8, offset + 8 + length);
    if (type === 'IHDR') header = { width: data.readUInt32BE(0), bitDepth: data[8], colorType: data[9] };
    if (type === 'IDAT') idat.push(data);
    offset += 12 + length;
  }
  return { ...header, pixels: inflateSync(Buffer.concat(idat)) };
}

describe('notification badge', () => {
  it.each(NOTIFYING_FILES)('%s uses the transparent badge image', (file) => {
    const badges = [...readFileSync(join(ROOT, file), 'utf8').matchAll(/badge:\s*'([^']+)'/g)].map((m) => m[1]);
    expect(badges.length).toBeGreaterThan(0);
    for (const badge of badges) expect(badge.endsWith(`/${BADGE}`)).toBe(true);
  });

  it('is the monochrome icon of the Android app, so native reminders use it too', () => {
    // Without monochromeIconUrl Bubblewrap builds ic_notification_icon from the opaque app icon
    const twa = JSON.parse(readFileSync(join(ROOT, 'twa-manifest.json'), 'utf8'));
    expect(twa.monochromeIconUrl).toBe(`https://the3ver.github.io/mymeds/${BADGE}`);
    // The Android build serves dist/ locally before the release is live
    const workflow = readFileSync(join(ROOT, '.github/workflows/build-twa.yml'), 'utf8');
    expect(workflow).toContain(`s|https://the3ver.github.io/mymeds/${BADGE}|http://localhost:8080/${BADGE}|g`);
  });

  it('is an RGBA PNG with a transparent background', () => {
    const path = join(ROOT, 'public', BADGE);
    expect(existsSync(path)).toBe(true);
    const png = readPng(path);
    expect(png.colorType).toBe(6);
    expect(png.bitDepth).toBe(8);
    // First pixel of the first row: filter byte, then R G B A. Every PNG filter
    // leaves the first pixel of the first row unchanged.
    expect(png.pixels[4]).toBe(0);
  });
});
