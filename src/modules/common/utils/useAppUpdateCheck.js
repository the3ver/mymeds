import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { checkForAppUpdates, applyUpdateAndReload } from './updateService';
import { showSnackbar } from './snackbarService';
import packageJson from '../../../../package.json';

/**
 * Manual app update check, reported via the global snackbar.
 * Independent of vault lock state.
 */
export function useAppUpdateCheck() {
  const { t } = useI18n();
  const isCheckingUpdates = ref(false);
  const appVersion = packageJson.version;

  async function checkUpdates() {
    if (isCheckingUpdates.value) return;
    isCheckingUpdates.value = true;

    const [res] = await Promise.all([checkForAppUpdates(), new Promise((resolve) => setTimeout(resolve, 400))]);
    isCheckingUpdates.value = false;

    if (res.status === 'update_ready') {
      showSnackbar({
        text: t('updates.updateReady'),
        color: 'primary',
        timeout: -1,
        actionText: t('updates.reloadNow'),
        onAction: () => applyUpdateAndReload(res.registration)
      });
    } else if (res.status === 'update_found') {
      showSnackbar({ text: t('updates.updateFound'), color: 'info' });
    } else if (res.status === 'offline') {
      showSnackbar({ text: t('updates.offline'), color: 'warning' });
    } else if (res.status === 'error') {
      showSnackbar({ text: t('updates.error'), color: 'error' });
    } else {
      showSnackbar({ text: t('updates.upToDate', { version: appVersion }), color: 'success' });
    }
  }

  return { isCheckingUpdates, checkUpdates, appVersion };
}
