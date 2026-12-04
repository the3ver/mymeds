import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ref } from 'vue';
import { mount } from '@vue/test-utils';
import { createVuetify } from 'vuetify';
import { createI18n } from 'vue-i18n';
import { messages } from '../../src/i18n';
import App from '../../src/App.vue';
import * as components from 'vuetify/components';
import { state as appState } from '../../src/app-state';
import * as dataService from '../../src/modules/common/utils/dataService';
import { getLatestChangelog } from '../../src/modules/common/utils/changelog';
import * as updateService from '../../src/modules/common/utils/updateService';
import { snackbarState } from '../../src/modules/common/utils/snackbarService';

vi.mock('../../src/modules/common/utils/updateService', async (importOriginal) => ({
  ...(await importOriginal()),
  checkForAppUpdates: vi.fn().mockResolvedValue({ supported: true, status: 'up_to_date' })
}));

vi.mock('../../src/modules/common/utils/storagePersistenceService', () => ({
  autoRequestPersistence: vi.fn().mockResolvedValue(true)
}));

// Minimal DOM mocks
if (typeof global.window === 'undefined') global.window = {};
if (typeof global.document === 'undefined') {
  global.document = {
    body: { setAttribute: () => {}, removeAttribute: () => {} },
    querySelector: () => {},
    getElementById: () => null,
    createElement: () => ({ style: {}, appendChild: () => {}, getBoundingClientRect: () => ({}) })
  };
}
global.visualViewport = { addEventListener: () => {}, removeEventListener: () => {} };

const vuetify = createVuetify({ components });
const i18n = createI18n({ legacy: false, locale: 'en', fallbackLocale: 'en', messages });

const flushPromises = () => new Promise(setImmediate);

describe('App.vue', () => {
  beforeEach(() => {
    // Reset state before each test
    appState.isLocked = true;
    appState.decryptedData = null;
  });

  const mountApp = () => {
    return mount(App, {
      global: {
        plugins: [vuetify, i18n],
        stubs: {
          // Stub child components to isolate App.vue's logic
          DatabaseListPage: {
            template: '<div data-testid="db-list-page"></div>'
          },
          MainPage: {
            template: '<div data-testid="main-page"></div>'
          }
        }
      }
    });
  };

  it('should display DatabaseListPage when state is locked', async () => {
    // 1. Arrange
    appState.isLocked = true;
    const wrapper = mountApp();
    await flushPromises();

    // 2. Assert
    expect(wrapper.find('[data-testid="db-list-page"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="main-page"]').exists()).toBe(false);
  });

  it('should display MainPage when state is unlocked', async () => {
    // 1. Arrange
    appState.isLocked = false;
    // Provide minimal data to prevent errors in MainPage rendering
    appState.decryptedData = { meds: [], calendar: [], version: 1 };

    const wrapper = mountApp();
    await flushPromises();

    // 2. Assert
    expect(wrapper.find('[data-testid="db-list-page"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="main-page"]').exists()).toBe(true);
  });

  it('should show WelcomeDialog with isExistingUser=false when no databases exist and disclaimer not accepted', async () => {
    vi.spyOn(dataService, 'getSettings').mockResolvedValue({ disclaimerAccepted: false });
    vi.spyOn(dataService, 'getDatabaseList').mockResolvedValue([]);
    const wrapper = mountApp();
    await flushPromises();

    const welcomeComponent = wrapper.findComponent({ name: 'WelcomeDialog' });
    expect(welcomeComponent.exists()).toBe(true);
    expect(welcomeComponent.props('modelValue')).toBe(true);
    expect(welcomeComponent.props('isExistingUser')).toBe(false);
  });

  it('should show WelcomeDialog with isExistingUser=true when existing databases exist and disclaimer not accepted', async () => {
    vi.spyOn(dataService, 'getSettings').mockResolvedValue({ disclaimerAccepted: false });
    vi.spyOn(dataService, 'getDatabaseList').mockResolvedValue([{ id: 1, name: 'Mein Tresor' }]);
    const wrapper = mountApp();
    await flushPromises();

    const welcomeComponent = wrapper.findComponent({ name: 'WelcomeDialog' });
    expect(welcomeComponent.exists()).toBe(true);
    expect(welcomeComponent.props('modelValue')).toBe(true);
    expect(welcomeComponent.props('isExistingUser')).toBe(true);
  });

  it('does not show WhatsNewDialog again once the latest changelog version was seen', async () => {
    // The dialog stores the latest changelog version on close; a later app
    // release without its own changelog entry must not reopen it.
    vi.spyOn(dataService, 'getSettings').mockResolvedValue({
      disclaimerAccepted: true,
      lastSeenChangelogVersion: getLatestChangelog().version
    });
    vi.spyOn(dataService, 'getDatabaseList').mockResolvedValue([{ id: 1, name: 'Mein Tresor' }]);
    const wrapper = mountApp();
    await flushPromises();

    const whatsNew = wrapper.findComponent({ name: 'WhatsNewDialog' });
    expect(whatsNew.props('modelValue')).toBe(false);
  });

  it('shows WhatsNewDialog when a newer changelog entry exists than the one seen', async () => {
    vi.spyOn(dataService, 'getSettings').mockResolvedValue({
      disclaimerAccepted: true,
      lastSeenChangelogVersion: '1.0.0'
    });
    vi.spyOn(dataService, 'getDatabaseList').mockResolvedValue([{ id: 1, name: 'Mein Tresor' }]);
    const wrapper = mountApp();
    await flushPromises();

    const whatsNew = wrapper.findComponent({ name: 'WhatsNewDialog' });
    expect(whatsNew.props('modelValue')).toBe(true);
  });

  it('triggers autoRequestPersistence in background on mount', async () => {
    const storageService = await import('../../src/modules/common/utils/storagePersistenceService');
    mountApp();
    await flushPromises();
    expect(storageService.autoRequestPersistence).toHaveBeenCalled();
  });

  it('provides aria-labels on top-bar action buttons and displays active vault name when unlocked', async () => {
    appState.isLocked = true;
    const lockedWrapper = mountApp();
    await flushPromises();

    expect(lockedWrapper.find('[data-testid="locked-sync-btn"]').attributes('aria-label')).toBeTruthy();
    expect(lockedWrapper.find('[data-testid="locked-theme-btn"]').attributes('aria-label')).toBeTruthy();
    expect(lockedWrapper.find('[data-testid="locked-help-btn"]').attributes('aria-label')).toBeTruthy();
    expect(lockedWrapper.find('[data-testid="locked-settings-btn"]').attributes('aria-label')).toBeTruthy();

    appState.isLocked = false;
    appState.activeDatabaseName = 'Mein Tresor';
    appState.decryptedData = { meds: [], calendar: [], version: 1 };
    const unlockedWrapper = mountApp();
    await flushPromises();

    expect(unlockedWrapper.find('[data-testid="app-bar-title"]').text()).toBe('Mein Tresor');
    expect(unlockedWrapper.find('[data-testid="lock-vault-btn"]').attributes('aria-label')).toBeTruthy();
  });

  it('lets the user check for app updates while all vaults are locked', async () => {
    appState.isLocked = true;
    updateService.checkForAppUpdates.mockClear();
    const wrapper = mountApp();
    await flushPromises();

    const btn = wrapper.find('[data-testid="locked-check-updates-btn"]');
    expect(btn.exists()).toBe(true);
    expect(btn.attributes('aria-label')).toBe(messages.en.updates.check);

    await btn.trigger('click');
    await new Promise((resolve) => setTimeout(resolve, 450));
    await flushPromises();

    expect(updateService.checkForAppUpdates).toHaveBeenCalledTimes(1);
    expect(snackbarState.open).toBe(true);
    expect(snackbarState.color).toBe('success');
  });
});

describe('App.vue Android back gesture', () => {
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
  const back = async () => {
    const top = watchers.at(-1);
    if (!top) return false;
    top.destroy();
    top.onclose?.();
    await flushPromises();
    return true;
  };

  const MainPageStub = {
    setup(_, { expose }) {
      const activeTab = ref('meds');
      const medFabMenuOpen = ref(false);
      expose({ activeTab, medFabMenuOpen });
      return { activeTab, medFabMenuOpen };
    },
    template: '<div data-testid="main-page">{{ activeTab }}</div>'
  };

  const mountApp = () =>
    mount(App, {
      global: {
        plugins: [vuetify, i18n],
        stubs: { DatabaseListPage: { template: '<div data-testid="db-list-page"></div>' }, MainPage: MainPageStub }
      }
    });

  const unlock = () => {
    appState.isLocked = false;
    appState.activeDatabaseId = 'db1';
    appState.decryptedData = { meds: [], calendar: [], version: 1 };
  };

  beforeEach(() => {
    watchers = [];
    globalThis.CloseWatcher = FakeCloseWatcher;
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Linux; Android 14) Chrome/131.0');
    vi.spyOn(dataService, 'saveAndLockDatabase').mockResolvedValue(undefined);
    // No welcome or what's-new dialog on start, so back reaches the app levels
    vi.spyOn(dataService, 'getSettings').mockResolvedValue({
      disclaimerAccepted: true,
      lastSeenChangelogVersion: getLatestChangelog().version
    });
    appState.isLocked = true;
    snackbarState.open = false;
  });
  afterEach(() => {
    delete globalThis.CloseWatcher;
    vi.restoreAllMocks();
  });

  it('asks for a second back before leaving the vault list', async () => {
    mountApp();
    await flushPromises();

    expect(await back()).toBe(true);
    expect(snackbarState.open).toBe(true);
    expect(snackbarState.text).toBe(messages.en.app.backAgainToExit);
    expect(await back()).toBe(false);
  });

  it('closes the FAB menu, then returns to the meds tab, then locks the vault', async () => {
    unlock();
    const wrapper = mountApp();
    await flushPromises();
    const main = wrapper.findComponent(MainPageStub).vm;
    main.activeTab = 'calendar';
    main.medFabMenuOpen = true;

    await back();
    expect(main.medFabMenuOpen).toBe(false);
    expect(main.activeTab).toBe('calendar');

    await back();
    expect(main.activeTab).toBe('meds');
    expect(appState.isLocked).toBe(false);

    await back();
    expect(appState.isLocked).toBe(true);
    expect(snackbarState.open).toBe(false);
  });

  it('closes an open dialog before anything else', async () => {
    vi.spyOn(dataService, 'getSettings').mockResolvedValue({ disclaimerAccepted: false });
    vi.spyOn(dataService, 'getDatabaseList').mockResolvedValue([]);
    const wrapper = mountApp();
    await flushPromises();
    const welcome = wrapper.findComponent({ name: 'WelcomeDialog' });
    expect(welcome.props('modelValue')).toBe(true);
    const escapes = [];
    const onKey = (e) => e.key === 'Escape' && escapes.push(e);
    window.addEventListener('keydown', onKey);

    await back();
    window.removeEventListener('keydown', onKey);

    expect(escapes).toHaveLength(1);
    expect(snackbarState.open).toBe(false);
  });

  it('removes its watcher on unmount', async () => {
    const wrapper = mountApp();
    await flushPromises();
    wrapper.unmount();
    expect(watchers).toHaveLength(0);
  });
});
