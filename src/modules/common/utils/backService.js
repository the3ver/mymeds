// Android back gesture handling. Without it the TWA has no history entries,
// so every back press closes the whole app, even with a menu open.
// One CloseWatcher catches back; after it fires, a fresh one is allowed without
// user activation because no other watcher exists.

const EXIT_WINDOW_MS = 2000;

// Vuetify closes the global-top overlay on a window Escape keydown and respects `persistent`.
// Snackbars and tooltips stay out: they are no navigation level.
const OPEN_OVERLAY = '.v-overlay--active:not(.v-snackbar):not(.v-tooltip)';

/** @returns {boolean} true if an open menu or dialog got the close request */
export function closeTopOverlay() {
  if (!document.querySelector(OPEN_OVERLAY)) return false;
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  return true;
}

/**
 * Catch the Android back gesture. Each back runs the first step that returns true.
 * If none does, onExitHint runs and a second back within 2 s leaves the app.
 * @param {Array<() => boolean>} steps
 * @param {object} options
 * @param {() => void} options.onExitHint
 * @param {any} [options.Watcher] CloseWatcher constructor
 * @param {string} [options.userAgent]
 * @returns {() => void} uninstall
 */
export function installBackHandler(
  steps,
  { onExitHint, Watcher = globalThis.CloseWatcher, userAgent = globalThis.navigator?.userAgent ?? '' }
) {
  if (typeof Watcher !== 'function' || !/Android/i.test(userAgent)) return () => {};

  let watcher = null;
  let timer = null;

  const arm = () => {
    timer = null;
    watcher = new Watcher();
    watcher.onclose = onBack;
  };

  function onBack() {
    watcher = null;
    if (steps.some((step) => step())) {
      arm();
      return;
    }
    onExitHint();
    timer = setTimeout(arm, EXIT_WINDOW_MS);
  }

  arm();
  return () => {
    clearTimeout(timer);
    watcher?.destroy();
    watcher = null;
  };
}
