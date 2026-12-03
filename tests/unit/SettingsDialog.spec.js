import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { createVuetify } from 'vuetify';
import { createI18n } from 'vue-i18n';
import * as components from 'vuetify/components';
import * as directives from 'vuetify/directives';
import { messages } from '../../src/i18n';
import SettingsDialog from '../../src/modules/common/components/SettingsDialog.vue';
import * as dataService from '../../src/modules/common/utils/dataService';
import * as reminderService from '../../src/modules/common/utils/reminderService';

vi.mock('../../src/modules/common/utils/dataService', () => ({
  getSettings: vi.fn(),
  saveLocale: vi.fn(),
  saveTheme: vi.fn(),
  saveUiScale: vi.fn(),
  saveSortMode: vi.fn(),
  saveDisplayMode: vi.fn(),
  saveVaultDisplayMode: vi.fn(),
  saveYellowLimit: vi.fn(),
  saveRedLimit: vi.fn(),
  saveShowOverview: vi.fn(),
  getReminderSettings: vi.fn(),
  saveReminderSettings: vi.fn()
}));

vi.mock('../../src/modules/common/utils/biometricSessionService', () => ({
  clearAllBiometrics: vi.fn().mockResolvedValue(undefined)
}));

vi.mock('../../src/modules/common/utils/reminderService', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    isReminderSupported: vi.fn(),
    requestNotificationPermission: vi.fn().mockResolvedValue('granted'),
    registerPeriodicSync: vi.fn().mockResolvedValue(true),
    unregisterPeriodicSync: vi.fn().mockResolvedValue(true),
    sendTestNotification: vi.fn().mockResolvedValue(true),
    isMyMedsAndroidApp: vi.fn().mockReturnValue(false),
    sendToNativeScheduler: vi.fn()
  };
});

vi.mock('../../src/modules/common/utils/storagePersistenceService', () => ({
  isPersistenceSupported: vi.fn().mockReturnValue(true),
  isStoragePersisted: vi.fn().mockResolvedValue(false),
  requestPersistence: vi.fn().mockResolvedValue(true),
  getStorageEstimate: vi.fn().mockResolvedValue({
    supported: true,
    usage: 1048576,
    quota: 104857600,
    usageFormatted: '1 MB',
    quotaFormatted: '100 MB',
    percentUsed: 1
  })
}));

vi.mock('../../src/modules/common/utils/hapticService', () => ({
  isHapticsSupported: vi.fn().mockReturnValue(true),
  isHapticsEnabled: vi.fn().mockReturnValue(true),
  setHapticsEnabled: vi.fn()
}));

const vuetify = createVuetify({ components, directives });
const i18n = createI18n({ legacy: false, locale: 'de', fallbackLocale: 'en', messages });

describe('SettingsDialog.vue', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    document.body.innerHTML = '';
    dataService.getSettings.mockResolvedValue({
      locale: 'de',
      theme: 'light',
      uiScale: 'normal',
      sortMode: 'added',
      displayMode: 'pills',
      vaultDisplayMode: 'simple',
      yellowLimit: 21,
      redLimit: 7
    });
    dataService.getReminderSettings.mockResolvedValue({
      enabled: false,
      slots: [
        { id: 'morning', labelKey: 'reminders.morning', time: '08:00', enabled: true },
        { id: 'noon', labelKey: 'reminders.noon', time: '12:00', enabled: true },
        { id: 'evening', labelKey: 'reminders.evening', time: '18:00', enabled: true },
        { id: 'night', labelKey: 'reminders.night', time: '22:00', enabled: false }
      ],
      lastNotified: {}
    });
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  const mountComponent = (props = {}) => {
    return mount(SettingsDialog, {
      props: {
        modelValue: true,
        ...props
      },
      global: {
        plugins: [vuetify, i18n]
      },
      attachTo: document.body
    });
  };

  it('hides the reminders section when isReminderSupported is false', async () => {
    reminderService.isReminderSupported.mockReturnValue(false);

    const wrapper = mountComponent();
    await flushPromises();

    expect(document.body.textContent).not.toContain('Tägliche Erinnerungen');
    expect(document.body.textContent).not.toContain('Erhalte neutrale Einnahme-Erinnerungen');
    wrapper.unmount();
  });

  it('shows the reminders section when isReminderSupported is true', async () => {
    reminderService.isReminderSupported.mockReturnValue(true);

    const wrapper = mountComponent();
    await flushPromises();

    expect(document.body.textContent).toContain('Tägliche Erinnerungen');
    expect(document.body.textContent).toContain('Erhalte neutrale Einnahme-Erinnerungen');
    wrapper.unmount();
  });

  it('displays slots and allows adding a custom slot when reminders are enabled', async () => {
    reminderService.isReminderSupported.mockReturnValue(true);
    dataService.getReminderSettings.mockResolvedValue({
      enabled: true,
      slots: [
        { id: 'morning', labelKey: 'reminders.morning', time: '08:00', enabled: true },
        { id: 'noon', labelKey: 'reminders.noon', time: '12:00', enabled: true },
        { id: 'evening', labelKey: 'reminders.evening', time: '18:00', enabled: true },
        { id: 'night', labelKey: 'reminders.night', time: '22:00', enabled: false }
      ],
      lastNotified: {}
    });

    const wrapper = mountComponent();
    await flushPromises();

    // Standard slots are rendered
    expect(document.body.textContent).toContain('Morgens');
    expect(document.body.textContent).toContain('Mittags');
    expect(document.body.textContent).toContain('Abends');
    expect(document.body.textContent).toContain('Zur Nacht');
    expect(document.body.textContent).toContain('Weitere Uhrzeit hinzufügen');
    expect(document.body.textContent).toContain('Test-Benachrichtigung senden');

    wrapper.unmount();
  });

  it('saves reminder settings when toggling the switch and persists on reopen', async () => {
    reminderService.isReminderSupported.mockReturnValue(true);
    dataService.getReminderSettings.mockResolvedValue({
      enabled: false,
      slots: [{ id: 'morning', labelKey: 'reminders.morning', time: '08:00', enabled: true }],
      lastNotified: {}
    });

    const wrapper = mountComponent();
    await flushPromises();

    const switchInput = document.body.querySelector('.reminder-switch input');
    expect(switchInput).not.toBeNull();
    switchInput.click();
    await flushPromises();

    // Verify saveReminderSettings was called with enabled: true
    const calls = dataService.saveReminderSettings.mock.calls;
    const lastCallArg = calls[calls.length - 1][0];
    expect(lastCallArg.enabled).toBe(true);

    // Update mock to return what was saved
    dataService.getReminderSettings.mockResolvedValue(lastCallArg);

    // Close dialog
    await wrapper.setProps({ modelValue: false });
    await flushPromises();

    // Reopen dialog
    await wrapper.setProps({ modelValue: true });
    await flushPromises();

    const switchAfterReopen = document.body.querySelector('.reminder-switch input');
    expect(switchAfterReopen.checked).toBe(true);

    wrapper.unmount();
  });

  it('keeps switch disabled if notification permission is denied', async () => {
    reminderService.isReminderSupported.mockReturnValue(true);
    reminderService.requestNotificationPermission.mockResolvedValue('denied');
    dataService.getReminderSettings.mockResolvedValue({
      enabled: false,
      slots: [{ id: 'morning', labelKey: 'reminders.morning', time: '08:00', enabled: true }],
      lastNotified: {}
    });

    const wrapper = mountComponent();
    await flushPromises();

    const switchInput = document.body.querySelector('.reminder-switch input');
    expect(switchInput).not.toBeNull();
    switchInput.click();
    await flushPromises();

    // Last save call should have enabled: false
    const calls = dataService.saveReminderSettings.mock.calls;
    const lastCallArg = calls[calls.length - 1][0];
    expect(lastCallArg.enabled).toBe(false);

    wrapper.unmount();
  });

  it('displays battery optimization guidance when reminders are enabled', async () => {
    reminderService.isReminderSupported.mockReturnValue(true);
    dataService.getReminderSettings.mockResolvedValue({
      enabled: true,
      slots: [{ id: 'morning', labelKey: 'reminders.morning', time: '08:00', enabled: true }],
      lastNotified: {}
    });

    const wrapper = mountComponent();
    await flushPromises();

    expect(document.body.textContent).toContain('Wichtig für Android- / Pixel-Nutzer');
    expect(document.body.textContent).toContain('Nicht eingeschränkt');

    wrapper.unmount();
  });

  it('returns delivery to the web path when reminders are switched on outside the app', async () => {
    reminderService.isReminderSupported.mockReturnValue(true);
    reminderService.isMyMedsAndroidApp.mockReturnValue(false);
    reminderService.requestNotificationPermission.mockResolvedValue('granted');
    dataService.getReminderSettings.mockResolvedValue({
      enabled: false,
      slots: [{ id: 'morning', labelKey: 'reminders.morning', time: '08:00', enabled: true }],
      lastNotified: {},
      nativeTimes: ['08:00']
    });

    const wrapper = mountComponent();
    await flushPromises();
    document.body.querySelector('.reminder-switch input').click();
    await flushPromises();

    expect(reminderService.registerPeriodicSync).toHaveBeenCalled();
    expect(reminderService.sendToNativeScheduler).not.toHaveBeenCalled();
    const calls = dataService.saveReminderSettings.mock.calls;
    expect(calls[calls.length - 1][0]).toMatchObject({ enabled: true, nativeTimes: null });
    wrapper.unmount();
  });

  describe('native Android alarms (MyMeds app)', () => {
    const enabledSettings = (extra = {}) => ({
      enabled: true,
      slots: [
        { id: 'morning', labelKey: 'reminders.morning', time: '08:00', enabled: true },
        { id: 'night', labelKey: 'reminders.night', time: '22:00', enabled: false }
      ],
      lastNotified: {},
      ...extra
    });

    beforeEach(() => {
      reminderService.isReminderSupported.mockReturnValue(true);
      reminderService.isMyMedsAndroidApp.mockReturnValue(true);
      reminderService.requestNotificationPermission.mockResolvedValue('granted');
    });

    afterEach(() => {
      reminderService.isMyMedsAndroidApp.mockReturnValue(false);
    });

    it('offers the transfer instead of the battery hint while times are not handed over', async () => {
      dataService.getReminderSettings.mockResolvedValue(enabledSettings());
      const wrapper = mountComponent();
      await flushPromises();

      expect(document.body.textContent).toContain('Pünktliche Erinnerungen per Android-Wecker');
      expect(document.body.textContent).not.toContain('Wichtig für Android- / Pixel-Nutzer');
      expect(document.body.querySelector('.native-out-of-sync')).not.toBeNull();
      wrapper.unmount();
    });

    it('hands the enabled times to the native scheduler synchronously, stores them and stops periodic sync', async () => {
      dataService.getReminderSettings.mockResolvedValue(enabledSettings());
      const wrapper = mountComponent();
      await flushPromises();

      document.body.querySelector('.native-transfer-btn').click();
      // Synchronous within the click: Chrome opens intent:// only during the user gesture
      expect(reminderService.sendToNativeScheduler).toHaveBeenCalledWith(['08:00'], 'de');
      await flushPromises();

      expect(reminderService.unregisterPeriodicSync).toHaveBeenCalled();
      const calls = dataService.saveReminderSettings.mock.calls;
      expect(calls[calls.length - 1][0].nativeTimes).toEqual(['08:00']);
      expect(document.body.querySelector('.native-transfer-btn')).toBeNull();
      wrapper.unmount();
    });

    it('hides the transfer when the stored native times match', async () => {
      dataService.getReminderSettings.mockResolvedValue(enabledSettings({ nativeTimes: ['08:00'] }));
      const wrapper = mountComponent();
      await flushPromises();

      expect(document.body.querySelector('.native-transfer-btn')).toBeNull();
      wrapper.unmount();
    });

    it('cancels the native alarms synchronously when reminders are switched off', async () => {
      dataService.getReminderSettings.mockResolvedValue(enabledSettings({ nativeTimes: ['08:00'] }));
      const wrapper = mountComponent();
      await flushPromises();

      document.body.querySelector('.reminder-switch input').click();
      expect(reminderService.sendToNativeScheduler).toHaveBeenCalledWith([], 'de');
      await flushPromises();

      const calls = dataService.saveReminderSettings.mock.calls;
      expect(calls[calls.length - 1][0]).toMatchObject({ enabled: false, nativeTimes: [] });
      wrapper.unmount();
    });

    it('enables reminders and hides the web warning although the web permission is denied', async () => {
      reminderService.requestNotificationPermission.mockResolvedValue('denied');
      dataService.getReminderSettings.mockResolvedValue(enabledSettings({ enabled: false }));
      const wrapper = mountComponent();
      await flushPromises();

      expect(document.body.textContent).not.toContain('Benachrichtigungen sind im Browser oder System blockiert');
      document.body.querySelector('.reminder-switch input').click();
      await flushPromises();

      expect(reminderService.requestNotificationPermission).not.toHaveBeenCalled();
      const calls = dataService.saveReminderSettings.mock.calls;
      expect(calls[calls.length - 1][0].enabled).toBe(true);
      expect(reminderService.sendToNativeScheduler).toHaveBeenCalledWith(['08:00'], 'de');
      wrapper.unmount();
    });

    it('does not register the periodic sync when enabling inside the app', async () => {
      dataService.getReminderSettings.mockResolvedValue(enabledSettings({ enabled: false }));
      const wrapper = mountComponent();
      await flushPromises();

      document.body.querySelector('.reminder-switch input').click();
      await flushPromises();

      expect(reminderService.registerPeriodicSync).not.toHaveBeenCalled();
      wrapper.unmount();
    });

    it('hands the times to Android right away when reminders are switched on', async () => {
      dataService.getReminderSettings.mockResolvedValue(enabledSettings({ enabled: false }));
      const wrapper = mountComponent();
      await flushPromises();

      document.body.querySelector('.reminder-switch input').click();
      await flushPromises();

      expect(reminderService.sendToNativeScheduler).toHaveBeenCalledWith(['08:00'], 'de');
      const calls = dataService.saveReminderSettings.mock.calls;
      expect(calls[calls.length - 1][0]).toMatchObject({ enabled: true, nativeTimes: ['08:00'] });
      expect(document.body.querySelector('.native-transfer-btn')).toBeNull();
      wrapper.unmount();
    });

    it('hands a changed time slot to Android without the transfer button', async () => {
      dataService.getReminderSettings.mockResolvedValue(enabledSettings({ nativeTimes: ['08:00'] }));
      const wrapper = mountComponent();
      await flushPromises();
      expect(reminderService.sendToNativeScheduler).not.toHaveBeenCalled();

      // Second standard slot is "night" (22:00), switched off so far
      document.body.querySelectorAll('.v-checkbox input')[1].click();
      await flushPromises();

      expect(reminderService.sendToNativeScheduler).toHaveBeenCalledWith(['08:00', '22:00'], 'de');
      const calls = dataService.saveReminderSettings.mock.calls;
      expect(calls[calls.length - 1][0].nativeTimes).toEqual(['08:00', '22:00']);
      expect(document.body.querySelector('.native-transfer-btn')).toBeNull();
      wrapper.unmount();
    });
  });

  it('renders vaultDisplayMode section and calls saveVaultDisplayMode on change', async () => {
    const wrapper = mountComponent();
    await flushPromises();

    expect(document.body.textContent).toContain('Tresor-Ansicht');
    expect(document.body.textContent).toContain('Einfach (Kompakt & ruhig)');
    expect(document.body.textContent).toContain('Detailliert (Mit Zählern & Datumsangaben)');

    const radioInputs = Array.from(document.body.querySelectorAll('input[type="radio"]'));
    const comfortableRadio = radioInputs.find((input) => input.value === 'comfortable');
    expect(comfortableRadio).toBeDefined();

    comfortableRadio.click();
    await flushPromises();

    expect(dataService.saveVaultDisplayMode).toHaveBeenCalledWith('comfortable');
    wrapper.unmount();
  });

  it('renders storage persistence section, displays quota and allows requesting persistence', async () => {
    const storageService = await import('../../src/modules/common/utils/storagePersistenceService');
    storageService.isPersistenceSupported.mockReturnValue(true);
    storageService.isStoragePersisted.mockResolvedValue(false);

    const wrapper = mountComponent();
    await flushPromises();

    // Section title
    expect(document.body.textContent).toContain('Speicher & Persistenz');
    // Status unpersisted
    expect(document.body.textContent).toContain('Standard (Vom Browser verwaltet)');
    // Quota display
    expect(document.body.textContent).toContain('1 MB / 100 MB');

    // Request persistence button click
    const requestBtn = Array.from(document.body.querySelectorAll('button')).find((btn) =>
      btn.textContent.includes('Dauerhaften Schutz anfordern')
    );
    expect(requestBtn).toBeDefined();

    storageService.requestPersistence.mockResolvedValue(true);
    storageService.isStoragePersisted.mockResolvedValue(true);
    requestBtn.click();
    await flushPromises();

    expect(storageService.requestPersistence).toHaveBeenCalledTimes(1);
    expect(document.body.textContent).toContain('Dauerhaft geschützt (Persistent)');

    wrapper.unmount();
  });

  it('renders haptic feedback switch when supported and toggles setting', async () => {
    const hapticService = await import('../../src/modules/common/utils/hapticService');
    hapticService.isHapticsSupported.mockReturnValue(true);
    hapticService.isHapticsEnabled.mockReturnValue(true);

    const wrapper = mountComponent();
    await flushPromises();

    expect(document.body.textContent).toContain('Haptisches Feedback');
    expect(document.body.textContent).toContain('Dezente Vibration bei Barcode-Scans und Bestätigungen');

    const switchInput = document.body.querySelector('.haptic-switch input');
    expect(switchInput).not.toBeNull();
    switchInput.click();
    await flushPromises();

    expect(hapticService.setHapticsEnabled).toHaveBeenCalledWith(false);

    wrapper.unmount();
  });

  it('shows the overview card switch and saves a change for the med list', async () => {
    dataService.getSettings.mockResolvedValue({ ...(await dataService.getSettings()), showOverview: true });
    const listener = vi.fn();
    window.addEventListener('storage-overview-changed', listener);
    const wrapper = mountComponent();
    await flushPromises();

    expect(dataService.saveShowOverview).not.toHaveBeenCalled();
    const switchInput = document.body.querySelector('.overview-switch input');
    expect(switchInput).not.toBeNull();
    expect(switchInput.checked).toBe(true);
    switchInput.click();
    await flushPromises();

    expect(dataService.saveShowOverview).toHaveBeenCalledWith(false);
    expect(listener).toHaveBeenCalled();
    window.removeEventListener('storage-overview-changed', listener);
    wrapper.unmount();
  });
});
