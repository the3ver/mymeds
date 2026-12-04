import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { installBackHandler, closeTopOverlay } from '../../src/modules/common/utils/backService';

// Fake CloseWatcher: back() fires onclose of the newest live watcher, like Chrome on Android
let watchers = [];
class FakeCloseWatcher {
  constructor() {
    this.onclose = null;
    watchers.push(this);
  }
  destroy() {
    watchers = watchers.filter((w) => w !== this);
  }
}
/** @returns {boolean} true if a watcher consumed the back press, false if the app would exit */
function back() {
  const top = watchers.at(-1);
  if (!top) return false;
  top.destroy();
  top.onclose?.();
  return true;
}

const ANDROID_UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36';

describe('installBackHandler', () => {
  beforeEach(() => {
    watchers = [];
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const install = (steps, onExitHint = vi.fn()) =>
    installBackHandler(steps, { onExitHint, Watcher: FakeCloseWatcher, userAgent: ANDROID_UA });

  it('runs the first step that handles back and keeps the app open', () => {
    const second = vi.fn(() => true);
    const onExitHint = vi.fn();
    install([() => false, second, () => true], onExitHint);

    expect(back()).toBe(true);
    expect(second).toHaveBeenCalledOnce();
    expect(onExitHint).not.toHaveBeenCalled();
    expect(watchers).toHaveLength(1);
  });

  it('shows the exit hint when no step handles back, and lets a second back exit', () => {
    const onExitHint = vi.fn();
    install([() => false], onExitHint);

    expect(back()).toBe(true);
    expect(onExitHint).toHaveBeenCalledOnce();
    expect(back()).toBe(false);
  });

  it('guards against exit again once the exit window has passed', () => {
    const onExitHint = vi.fn();
    install([() => false], onExitHint);

    back();
    vi.advanceTimersByTime(2000);

    expect(back()).toBe(true);
    expect(onExitHint).toHaveBeenCalledTimes(2);
  });

  it('removes its watcher when uninstalled', () => {
    const uninstall = install([() => false]);
    uninstall();
    expect(watchers).toHaveLength(0);

    back();
    vi.advanceTimersByTime(2000);
    expect(watchers).toHaveLength(0);
  });

  it('does nothing outside Android or without CloseWatcher', () => {
    installBackHandler([() => true], {
      onExitHint: vi.fn(),
      Watcher: FakeCloseWatcher,
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0'
    });
    installBackHandler([() => true], { onExitHint: vi.fn(), Watcher: undefined, userAgent: ANDROID_UA });

    expect(watchers).toHaveLength(0);
  });
});

describe('closeTopOverlay', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('sends Escape when a menu or dialog is open', () => {
    document.body.innerHTML = '<div class="v-overlay v-menu v-overlay--active"></div>';
    const keys = [];
    const onKey = (/** @type {KeyboardEvent} */ e) => keys.push(e.key);
    window.addEventListener('keydown', onKey);

    expect(closeTopOverlay()).toBe(true);
    window.removeEventListener('keydown', onKey);
    expect(keys).toEqual(['Escape']);
  });

  it('ignores snackbars and tooltips', () => {
    document.body.innerHTML =
      '<div class="v-overlay v-snackbar v-overlay--active"></div><div class="v-overlay v-tooltip v-overlay--active"></div>';
    expect(closeTopOverlay()).toBe(false);
  });
});
