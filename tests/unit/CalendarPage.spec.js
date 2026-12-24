import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createVuetify } from 'vuetify';
import { createI18n } from 'vue-i18n';
import * as components from 'vuetify/components';
import * as directives from 'vuetify/directives';
import { messages } from '../../src/i18n';
import CalendarPage from '../../src/modules/calendar/components/CalendarPage.vue';
import { snackbarState, triggerSnackbarAction, dismissSnackbar } from '../../src/modules/common/utils/snackbarService';

const vuetify = createVuetify({ components, directives });
const i18n = createI18n({ legacy: false, locale: 'de', fallbackLocale: 'en', messages });

describe('CalendarPage.vue', () => {
  // Mid-quarter: "today + 15 days" must not cross into the next quarter on any run date
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-05-15T10:00:00'));
  });
  afterEach(() => vi.useRealTimers());

  const sampleEntries = [
    { title: 'Zukunftstermin', date: '2026-11-20', type: 'doctor', doctor: 'Dr. Z' },
    { title: 'Vergangener Termin', date: '2026-01-10', type: 'vaccination', agent: 'BioNTech' },
    { title: 'Notiz', date: '2026-05-15', type: 'note', notes: 'Blutdruck gut' }
  ];

  const mountComponent = (props = {}) => {
    return mount(CalendarPage, {
      props: {
        initialEntries: sampleEntries,
        ...props
      },
      global: {
        plugins: [vuetify, i18n],
        stubs: {
          EntryTypeDialog: true,
          CalendarEntryDialog: true,
          ConfirmDialog: true,
          FilterDialog: true
        }
      }
    });
  };

  it('should render all calendar entries sorted newest first', () => {
    const wrapper = mountComponent();

    expect(wrapper.text()).toContain('Zukunftstermin');
    expect(wrapper.text()).toContain('Vergangener Termin');
    expect(wrapper.text()).toContain('Notiz');
  });

  it('should show the time after the date in the entry subtitle', () => {
    const wrapper = mountComponent({
      initialEntries: [{ title: 'Kardiologe', date: '2026-11-20', time: '09:30', type: 'doctor' }]
    });
    expect(wrapper.text()).toMatch(/20\.11\.2026, 09:30/);
  });

  it('should include "separator-today" in grouped entries', () => {
    const wrapper = mountComponent();
    const todaySeparator = wrapper.find('#separator-today');

    expect(todaySeparator.exists()).toBe(true);
  });

  it('should calculate and display virtual quarter headers', () => {
    const wrapper = mountComponent();

    // With entries in Jan (Q1) and Nov (Q4), quarters between them should be present
    expect(wrapper.text()).toContain('Q1/2026');
    expect(wrapper.text()).toContain('Q4/2026');
  });

  it('should date virtual quarter headers on the local first day of the quarter', () => {
    const wrapper = mountComponent();

    const quarterDates = wrapper.vm.groupedEntries
      .filter((item) => item.type === 'quarter')
      .map((item) => item.data.date);

    expect(quarterDates).toContain('2026-07-01');
    expect(quarterDates).not.toContain('2026-06-30');
  });

  it('should expose methods to open filter and type dialogs', () => {
    const wrapper = mountComponent();

    expect(typeof wrapper.vm.openFilterDialog).toBe('function');
    expect(typeof wrapper.vm.openTypeDialog).toBe('function');

    wrapper.vm.openFilterDialog();
    expect(wrapper.vm.filterDialog).toBe(true);

    wrapper.vm.openTypeDialog();
    expect(wrapper.vm.typeDialog).toBe(true);
  });

  it('should show confirmation dialog before deleting an entry and only delete upon confirmation', async () => {
    const wrapper = mountComponent();
    expect(wrapper.vm.entries.length).toBe(3);

    // Call delete request for index 0
    wrapper.vm.requestDeleteEntry(0);
    await wrapper.vm.$nextTick();

    // Dialog should be open, entry should NOT be deleted yet
    expect(wrapper.vm.confirmDeleteDialog).toBe(true);
    expect(wrapper.vm.entries.length).toBe(3);

    // Confirm deletion
    wrapper.vm.confirmDelete();
    await wrapper.vm.$nextTick();

    // Dialog closed and entry deleted
    expect(wrapper.vm.confirmDeleteDialog).toBe(false);
    expect(wrapper.vm.entries.length).toBe(2);
  });

  it('should render referral status chip on doctor entry card when needsReferral is true', () => {
    const entries = [
      {
        title: 'Kardiologe Termin',
        date: '2026-11-20',
        type: 'doctor',
        doctor: 'Dr. Herz',
        location: 'Herzzentrum',
        needsReferral: true,
        referralStatus: 'needed'
      },
      {
        title: 'Routine Kontrolltermin',
        date: '2026-11-22',
        type: 'doctor',
        doctor: 'Dr. Check',
        needsReferral: false
      }
    ];

    const wrapper = mountComponent({ initialEntries: entries });
    const text = wrapper.text();
    expect(text).toContain('Kardiologe Termin');
    expect(text).toContain('Zu besorgen');
  });

  it('should dynamically show submitted referral status on all appointments for the same location and quarter', () => {
    const entries = [
      {
        title: 'Nierenambulanz Termin 1',
        date: '2026-10-05',
        type: 'doctor',
        doctor: 'Dr. A',
        location: 'Nierenambulanz FFM',
        needsReferral: true,
        referralStatus: 'submitted'
      },
      {
        title: 'Nierenambulanz Termin 2',
        date: '2026-11-20',
        type: 'doctor',
        doctor: 'Dr. B',
        location: 'Nierenambulanz FFM',
        needsReferral: true,
        referralStatus: 'needed'
      }
    ];

    const wrapper = mountComponent({ initialEntries: entries });
    const entry0 = wrapper.find('#entry-0');
    const entry1 = wrapper.find('#entry-1');
    expect(entry0.text()).toContain('Abgegeben');
    expect(entry1.text()).toContain('Abgegeben');
  });

  it('should render referral banner when future doctor visits need a referral', () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 5);
    const futureDateStr = futureDate.toISOString().split('T')[0];

    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 5);
    const pastDateStr = pastDate.toISOString().split('T')[0];

    const entries = [
      {
        title: 'Zukunft Facharzt',
        date: futureDateStr,
        type: 'doctor',
        needsReferral: true,
        referralStatus: 'needed'
      },
      {
        title: 'Vergangenheit Facharzt',
        date: pastDateStr,
        type: 'doctor',
        needsReferral: true,
        referralStatus: 'needed'
      }
    ];

    const wrapper = mountComponent({ initialEntries: entries });
    const banner = wrapper.find('.referral-alert-banner');
    expect(banner.exists()).toBe(true);
    expect(banner.text()).toContain('Für 1 anstehenden Arzttermin muss noch eine Überweisung besorgt werden.');
  });

  it('should not render referral banner when all upcoming referrals are present or submitted', () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 5);
    const futureDateStr = futureDate.toISOString().split('T')[0];

    const entries = [
      {
        title: 'Zukunft Facharzt 1',
        date: futureDateStr,
        type: 'doctor',
        needsReferral: true,
        referralStatus: 'present'
      },
      {
        title: 'Zukunft Facharzt 2',
        date: futureDateStr,
        type: 'doctor',
        needsReferral: true,
        referralStatus: 'submitted'
      }
    ];

    const wrapper = mountComponent({ initialEntries: entries });
    const banner = wrapper.find('.referral-alert-banner');
    expect(banner.exists()).toBe(false);
  });

  it('should filter entries to only upcoming appointments requiring a referral when open_referrals filter is active', async () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 10);
    const futureDateStr = futureDate.toISOString().split('T')[0];

    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 10);
    const pastDateStr = pastDate.toISOString().split('T')[0];

    const entries = [
      {
        title: 'Anstehend ohne Überweisung',
        date: futureDateStr,
        type: 'doctor',
        needsReferral: true,
        referralStatus: 'needed'
      },
      {
        title: 'Anstehend mit Überweisung',
        date: futureDateStr,
        type: 'doctor',
        needsReferral: true,
        referralStatus: 'present'
      },
      {
        title: 'Vergangen ohne Überweisung',
        date: pastDateStr,
        type: 'doctor',
        needsReferral: true,
        referralStatus: 'needed'
      },
      {
        title: 'Anstehende Impfung',
        date: futureDateStr,
        type: 'vaccination'
      }
    ];

    const wrapper = mountComponent({ initialEntries: entries });
    expect(wrapper.text()).toContain('Anstehend ohne Überweisung');
    expect(wrapper.text()).toContain('Anstehend mit Überweisung');
    expect(wrapper.text()).toContain('Vergangen ohne Überweisung');
    expect(wrapper.text()).toContain('Anstehende Impfung');

    wrapper.vm.filterTypes = ['open_referrals'];
    await wrapper.vm.$nextTick();

    expect(wrapper.text()).toContain('Anstehend ohne Überweisung');
    expect(wrapper.text()).not.toContain('Anstehend mit Überweisung');
    expect(wrapper.text()).not.toContain('Vergangen ohne Überweisung');
    expect(wrapper.text()).not.toContain('Anstehende Impfung');

    expect(wrapper.text()).toContain('Offene Überweisungen');

    wrapper.vm.clearFilter();
    await wrapper.vm.$nextTick();
    expect(wrapper.text()).toContain('Anstehend mit Überweisung');
  });

  it('should not show appointment under open_referrals if covered by another submitted referral in same quarter and location', async () => {
    const futureDate1 = new Date();
    futureDate1.setDate(futureDate1.getDate() + 5);
    const futureDateStr1 = futureDate1.toISOString().split('T')[0];

    const futureDate2 = new Date();
    futureDate2.setDate(futureDate2.getDate() + 15);
    const futureDateStr2 = futureDate2.toISOString().split('T')[0];

    const entries = [
      {
        title: 'Praxisbesuch 1',
        date: futureDateStr1,
        type: 'doctor',
        location: 'Gemeinschaftspraxis',
        needsReferral: true,
        referralStatus: 'submitted'
      },
      {
        title: 'Praxisbesuch 2',
        date: futureDateStr2,
        type: 'doctor',
        location: 'Gemeinschaftspraxis',
        needsReferral: true,
        referralStatus: 'needed'
      }
    ];

    const wrapper = mountComponent({ initialEntries: entries });
    wrapper.vm.filterTypes = ['open_referrals'];
    await wrapper.vm.$nextTick();

    expect(wrapper.text()).not.toContain('Praxisbesuch 1');
    expect(wrapper.text()).not.toContain('Praxisbesuch 2');
  });

  it('should union doctor type filter with open_referrals, and narrow correctly with open_referrals alone', async () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 5);
    const futureDateStr = futureDate.toISOString().split('T')[0];

    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 5);
    const pastDateStr = pastDate.toISOString().split('T')[0];

    const entries = [
      {
        title: 'Arzttermin mit fehlender Überweisung',
        date: futureDateStr,
        type: 'doctor',
        needsReferral: true,
        referralStatus: 'needed'
      },
      {
        title: 'Arzttermin mit vorhandener Überweisung',
        date: futureDateStr,
        type: 'doctor',
        needsReferral: true,
        referralStatus: 'present'
      },
      {
        title: 'Vergangener Arzttermin',
        date: pastDateStr,
        type: 'doctor',
        needsReferral: true,
        referralStatus: 'needed'
      }
    ];

    const wrapper = mountComponent({ initialEntries: entries });

    // Union: doctor OR open_referrals -> all 3 match doctor type
    wrapper.vm.filterTypes = ['doctor', 'open_referrals'];
    await wrapper.vm.$nextTick();

    expect(wrapper.text()).toContain('Arzttermin mit fehlender Überweisung');
    expect(wrapper.text()).toContain('Arzttermin mit vorhandener Überweisung');
    expect(wrapper.text()).toContain('Vergangener Arzttermin');

    // open_referrals alone -> only future entries with needed referral
    wrapper.vm.filterTypes = ['open_referrals'];
    await wrapper.vm.$nextTick();

    expect(wrapper.text()).toContain('Arzttermin mit fehlender Überweisung');
    expect(wrapper.text()).not.toContain('Arzttermin mit vorhandener Überweisung');
    expect(wrapper.text()).not.toContain('Vergangener Arzttermin');
  });

  it('should render a closable filter chip for open_referrals that removes the filter when closed', async () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 5);
    const futureDateStr = futureDate.toISOString().split('T')[0];

    const entries = [
      {
        title: 'Anstehend mit Überweisung',
        date: futureDateStr,
        type: 'doctor',
        needsReferral: true,
        referralStatus: 'present'
      },
      {
        title: 'Anstehend ohne Überweisung',
        date: futureDateStr,
        type: 'doctor',
        needsReferral: true,
        referralStatus: 'needed'
      }
    ];

    const wrapper = mountComponent({ initialEntries: entries });
    wrapper.vm.filterTypes = ['open_referrals'];
    await wrapper.vm.$nextTick();

    const chip = wrapper.find('.open-referrals-filter-chip');
    expect(chip.exists()).toBe(true);
    expect(chip.text()).toContain('Offene Überweisungen');

    // Call removeFilter or trigger click:close
    wrapper.vm.removeFilter('open_referrals');
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.filterTypes).not.toContain('open_referrals');
    expect(wrapper.text()).toContain('Anstehend mit Überweisung');
  });

  it('should maintain true originalIndex so deleting a filtered entry deletes the correct item', async () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 5);
    const futureDateStr = futureDate.toISOString().split('T')[0];

    const entries = [
      {
        title: 'Entry 0 - Regular Doctor',
        date: futureDateStr,
        type: 'doctor',
        needsReferral: false
      },
      {
        title: 'Entry 1 - Open Referral',
        date: futureDateStr,
        type: 'doctor',
        needsReferral: true,
        referralStatus: 'needed'
      },
      {
        title: 'Entry 2 - Regular Note',
        date: futureDateStr,
        type: 'note'
      }
    ];

    const wrapper = mountComponent({ initialEntries: entries });
    wrapper.vm.filterTypes = ['open_referrals'];
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.sortedEntries.length).toBe(1);
    expect(wrapper.vm.sortedEntries[0].title).toBe('Entry 1 - Open Referral');
    expect(wrapper.vm.sortedEntries[0].originalIndex).toBe(1);

    // Delete the filtered item
    wrapper.vm.requestDeleteEntry(wrapper.vm.sortedEntries[0].originalIndex);
    wrapper.vm.confirmDelete();
    await wrapper.vm.$nextTick();

    // Verify Entry 1 was deleted, and Entry 0 and Entry 2 are retained in entries
    expect(wrapper.vm.entries.map((e) => e.title)).toEqual(['Entry 0 - Regular Doctor', 'Entry 2 - Regular Note']);
  });

  it('should combine open_referrals with type filters as union: show entries matching either condition', async () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 5);
    const futureDateStr = futureDate.toISOString().split('T')[0];

    const entries = [
      {
        title: 'Arzttermin mit fehlender Überweisung',
        date: futureDateStr,
        type: 'doctor',
        needsReferral: true,
        referralStatus: 'needed'
      },
      {
        title: 'Impfung Zukunft',
        date: futureDateStr,
        type: 'vaccination'
      }
    ];

    const wrapper = mountComponent({ initialEntries: entries });
    wrapper.vm.filterTypes = ['vaccination', 'open_referrals'];
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.sortedEntries.length).toBe(2);
    expect(wrapper.text()).toContain('Impfung Zukunft');
    expect(wrapper.text()).toContain('Arzttermin mit fehlender Überweisung');
  });

  it('passes primary confirm color to export confirmation dialog and avoids duplicate referral chips when expanded', async () => {
    const entries = [
      {
        title: 'Facharzt Kontrolle',
        date: '2026-11-20',
        type: 'doctor',
        doctor: 'Dr. Test',
        needsReferral: true,
        referralStatus: 'needed'
      }
    ];
    const wrapper = mountComponent({ initialEntries: entries });

    // ConfirmDialog stubs: first is exportDialog, second is confirmDeleteDialog
    const confirmDialogs = wrapper.findAllComponents({ name: 'ConfirmDialog' });
    expect(confirmDialogs.length).toBe(2);
    expect(confirmDialogs[0].props('confirmColor')).toBe('primary');

    // Expand the doctor entry card
    await wrapper.find('#entry-0').trigger('click');
    await wrapper.vm.$nextTick();

    const statusChips = wrapper
      .find('#entry-0')
      .findAllComponents(components.VChip)
      .filter((chip) => chip.text().includes('Zu besorgen'));
    expect(statusChips.length).toBe(1);
  });

  it('renders all inline wrapped filter chips and offers undo snackbar after confirming entry deletion', async () => {
    dismissSnackbar();
    const wrapper = mountComponent({
      initialEntries: [
        { title: 'Termin A', date: '2026-11-20', type: 'doctor', doctor: 'Dr. Z' },
        { title: 'Termin B', date: '2026-01-10', type: 'vaccination', agent: 'BioNTech' },
        { title: 'Notiz C', date: '2026-05-15', type: 'note', notes: 'Blutdruck gut' }
      ]
    });
    const filters = wrapper.find('[data-testid="calendar-inline-filters"]');
    expect(filters.exists()).toBe(true);
    expect(filters.text()).toContain('Alle');
    expect(filters.text()).toContain('Offene Überweisungen');
    expect(filters.text()).toContain('Arzttermin');
    expect(filters.text()).toContain('Impfung');
    expect(filters.text()).toContain('Erkrankung');
    expect(filters.text()).toContain('Notiz');

    wrapper.vm.requestDeleteEntry(0);
    wrapper.vm.confirmDelete();
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.entries.length).toBe(2);
    expect(snackbarState.open).toBe(true);
    expect(snackbarState.actionText).toBe('Rückgängig');

    triggerSnackbarAction();
    await wrapper.vm.$nextTick();
    expect(wrapper.vm.entries.length).toBe(3);
  });

  it('shows edit and delete buttons in the entry detail bottom sheet when tapping an entry', async () => {
    document.body.innerHTML = '';
    const wrapper = mountComponent();
    await wrapper.find('#entry-0').trigger('click');
    await wrapper.vm.$nextTick();

    expect(document.body.querySelector('[data-testid="calendar-detail-edit-btn"]')).not.toBeNull();
    expect(document.body.querySelector('[data-testid="calendar-detail-delete-btn"]')).not.toBeNull();
  });
});
