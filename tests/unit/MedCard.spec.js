import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { createVuetify } from 'vuetify';
import { createI18n } from 'vue-i18n';
import * as components from 'vuetify/components';
import * as directives from 'vuetify/directives';
import { messages } from '../../src/i18n';
import MedCard from '../../src/modules/meds/components/MedCard.vue';

import * as dataService from '../../src/modules/common/utils/dataService';

const vuetify = createVuetify({ components, directives });
const i18n = createI18n({ legacy: false, locale: 'de', fallbackLocale: 'en', messages });

describe('MedCard.vue', () => {
  const defaultItem = {
    name: 'Ibuprofen',
    ingredient: 'Ibuprofenum',
    count: 20,
    dose: '1-0-1',
    packageSize: 50,
    color: '#1976D2',
    notes: 'Nach dem Essen'
  };

  const mountComponent = (props = {}) => {
    return mount(MedCard, {
      props: {
        item: defaultItem,
        deduction: 0,
        ...props
      },
      global: {
        plugins: [vuetify, i18n]
      }
    });
  };

  it('should render medication name and formatted schedule', () => {
    const wrapper = mountComponent();

    expect(wrapper.text()).toContain('Ibuprofen');
    expect(wrapper.text()).toContain('(Ibuprofenum)');
    expect(wrapper.text()).toContain('1-0-1');
  });

  it('should display count and pills unit in default pills display mode', async () => {
    await dataService.saveDisplayMode('pills');
    const wrapper = mountComponent();
    await new Promise((r) => setTimeout(r, 20));

    expect(wrapper.text()).toContain('20');
  });

  it('should display remaining days when display mode is set to days', async () => {
    await dataService.saveDisplayMode('days');
    const wrapper = mountComponent({
      item: { ...defaultItem, count: 20, dose: '2' } // 20 / 2 = 10 days
    });

    // Dispatch event to trigger setting update listener
    window.dispatchEvent(new Event('storage-display-mode-changed'));
    await new Promise((r) => setTimeout(r, 30));

    expect(wrapper.text()).toContain('10');
  });

  it('should emit edit event when clicking edit button after expanding', async () => {
    const wrapper = mountComponent();

    // Click card to expand
    await wrapper.findComponent(components.VCard).trigger('click');

    const editBtn = wrapper.findAllComponents(components.VBtn).find((btn) => btn.props('prependIcon') === 'mdi-pencil');
    expect(editBtn).toBeDefined();

    await editBtn.trigger('click');

    expect(wrapper.emitted('edit')).toBeDefined();
    expect(wrapper.emitted('edit').length).toBe(1);
  });

  it('should emit delete event when clicking delete button after expanding', async () => {
    const wrapper = mountComponent();

    // Click card to expand
    await wrapper.findComponent(components.VCard).trigger('click');

    const deleteBtn = wrapper
      .findAllComponents(components.VBtn)
      .find((btn) => btn.props('prependIcon') === 'mdi-delete');
    expect(deleteBtn).toBeDefined();

    await deleteBtn.trigger('click');

    expect(wrapper.emitted('delete')).toBeDefined();
    expect(wrapper.emitted('delete').length).toBe(1);
  });

  it('lets the edit and delete buttons wrap instead of overflowing a 412px phone at large scale', async () => {
    // At the large UI scale (22px root) both buttons need 352px of a 348px row
    const wrapper = mountComponent();
    await wrapper.findComponent(components.VCard).trigger('click');

    const buttons = wrapper
      .findAllComponents(components.VBtn)
      .filter((btn) => ['mdi-pencil', 'mdi-delete'].includes(btn.props('prependIcon')));
    expect(buttons).toHaveLength(2);
    const row = buttons[0].element.parentElement;
    expect(row.classList).toContain('flex-wrap');
    buttons.forEach((btn) => expect(btn.classes()).toContain('flex-grow-1'));
  });

  it('should display schedule chip for weekly and interval medications', () => {
    const weeklyWrapper = mountComponent({
      item: {
        ...defaultItem,
        schedule: { type: 'weekly', days: ['mo', 'fr'] }
      }
    });
    expect(weeklyWrapper.text()).toContain('Mo, Fr');

    const intervalWrapper = mountComponent({
      item: {
        ...defaultItem,
        schedule: { type: 'interval', intervalDays: 3 }
      }
    });
    expect(intervalWrapper.text()).toContain('Alle 3 Tage');
  });

  it('should render PillAvatar with shape and pillSize when shape is specified', () => {
    const wrapper = mountComponent({
      item: {
        ...defaultItem,
        shape: 'round-score',
        pillSize: 'small',
        color: 'deep-orange'
      }
    });

    const pillAvatar = wrapper.findComponent({ name: 'PillAvatar' });
    expect(pillAvatar.exists()).toBe(true);
    expect(pillAvatar.props('shape')).toBe('round-score');
    expect(pillAvatar.props('pillSize')).toBe('small');
    expect(pillAvatar.props('color')).toBe('deep-orange');
  });

  it('should render letter in PillAvatar when shape is letter or undefined', () => {
    const wrapper = mountComponent({
      item: {
        ...defaultItem,
        shape: 'letter'
      }
    });

    const pillAvatar = wrapper.findComponent({ name: 'PillAvatar' });
    expect(pillAvatar.exists()).toBe(true);
    expect(pillAvatar.text()).toBe('I');
  });

  it('flags a stored invalid dose on the card', () => {
    const wrapper = mountComponent({ item: { ...defaultItem, dose: '1/0-0-0' } });
    expect(wrapper.find('[data-testid="invalid-dose"]').text()).toContain(messages.de.med.doseInvalidStored);
  });

  it('does not flag a fraction', () => {
    const wrapper = mountComponent({ item: { ...defaultItem, dose: '1/2-0-0' } });
    expect(wrapper.find('[data-testid="invalid-dose"]').exists()).toBe(false);
  });
});
