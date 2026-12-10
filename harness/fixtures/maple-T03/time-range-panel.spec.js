import { mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import Picker from '../../picker/Picker.vue'
import DateRangePicker from '../DateRangePicker.vue'

for (const useSeconds of [false, true]) {
  it(`edits the selected time in one ${useSeconds ? 3 : 2}-column wheel and preserves dates`, async () => {
    const suffix = useSeconds ? ':00' : ''
    const wrapper = mount(DateRangePicker, {
      attachTo: document.body,
      props: {
        rangeGrouping: 'endpoint',
        showTime: true,
        timeFields: useSeconds ? ['hour', 'minute', 'second'] : ['hour', 'minute'],
        format: useSeconds ? 'YYYY-MM-DD HH:mm:ss' : 'YYYY-MM-DD HH:mm',
        valueFormat: useSeconds ? 'YYYY-MM-DD HH:mm:ss' : 'YYYY-MM-DD HH:mm',
        modelValue: [`2026-10-20 09:30${suffix}`, `2026-10-25 18:00${suffix}`],
      },
    })
    expect(wrapper.findAll('.mp-date-range-picker__summary-label').map((label) => label.text())).toEqual([
      '开始时间',
      '结束时间',
    ])
    const quick = wrapper.get('.mp-date-range-picker__quick-time').getComponent(Picker)
    expect(quick.props('columns')).toHaveLength(1)
    expect(quick.props('columns')[0].map((option) => option.text)).toContain('09:30')
    const summary = wrapper.get('.mp-date-range-picker__summaries').element
    expect(summary.parentElement.firstElementChild).toBe(summary)
    await wrapper.get('.mp-date-range-picker__view-toggle').trigger('click')
    expect(wrapper.get('.mp-date-range-picker__datetime-picker').text()).not.toMatch(/开始|结束/)
    const picker = wrapper.getComponent(Picker)
    expect(wrapper.findAllComponents(Picker)).toHaveLength(1)
    expect(picker.props('columns')).toHaveLength(useSeconds ? 3 : 2)
    const values = useSeconds ? ['10', '15', '12'] : ['10', '15']
    picker.vm.$emit('change', values)
    await wrapper.vm.$nextTick()
    const updated = [`2026-10-20 10:15${useSeconds ? ':12' : ''}`, `2026-10-25 18:00${suffix}`]
    expect(wrapper.emitted('update:modelValue').at(-1)[0]).toEqual(updated)
    await wrapper.setProps({ modelValue: updated })
    const summaries = wrapper.findAll('.mp-date-range-picker__summary')
    expect(summaries).toHaveLength(2)
    for (const [index, summary] of summaries.entries()) {
      expect(summary.get('.mp-date-range-picker__summary-date').text()).toBe(updated[index].split(' ')[0])
      expect(summary.get('.mp-date-range-picker__summary-time').text()).toBe(updated[index].split(' ')[1])
    }
    await wrapper.get('.mp-date-range-picker__view-toggle').trigger('click')
    expect(wrapper.get('.mp-date-picker').isVisible()).toBe(true)
    expect(wrapper.find('.mp-date-range-picker__quick-time').exists()).toBe(true)
    wrapper.unmount()
  })
}

it('uses endpoint-specific time rules and preserves a locked endpoint', async () => {
  const wrapper = mount(DateRangePicker, {
    props: {
      rangeGrouping: 'endpoint',
      showTime: true,
      timeFields: ['hour', 'minute'],
      format: 'YYYY-MM-DD HH:mm',
      valueFormat: 'YYYY-MM-DD HH:mm',
      disabled: [true, false],
      modelValue: ['2026-10-20 09:30', '2026-10-25 18:00'],
      disabledTime: (_date, side) => ({ disabledHours: () => (side === 'end' ? [19] : [10]) }),
    },
  })
  await wrapper.get('.mp-date-range-picker__view-toggle').trigger('click')
  const picker = wrapper.getComponent(Picker)
  expect(picker.props('columns')[0].map((option) => option.value)).not.toContain('19')
  picker.vm.$emit('change', ['20', '45'])
  await wrapper.vm.$nextTick()
  expect(wrapper.emitted('update:modelValue').at(-1)[0]).toEqual(['2026-10-20 09:30', '2026-10-25 20:45'])
  wrapper.unmount()
})

it('keeps endpoint selection when switching from detailed time back to the calendar', async () => {
  const wrapper = mount(DateRangePicker, {
    props: { rangeGrouping: 'endpoint', showTime: true, modelValue: ['2026-09-10 09:00:00', '2026-11-18 18:00:00'] },
  })
  try {
    await wrapper.findAll('.mp-date-range-picker__summary')[1].trigger('click')
    await wrapper.get('.mp-date-range-picker__view-toggle').trigger('click')
    await wrapper.findAll('.mp-date-range-picker__summary')[0].trigger('click')
    expect(wrapper.get('.mp-date-range-picker__view-toggle').attributes('aria-pressed')).toBe('true')
    await wrapper.get('.mp-date-range-picker__view-toggle').trigger('click')
    expect(wrapper.emitted('update:pickerValue').at(-1)[0][0]).toContain('2026-09-01')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  } finally {
    wrapper.unmount()
  }
})

for (const presentation of ['calendarPicker', 'picker']) {
  it(`selects both dates on one calendar and keeps both times when grouped by part (${presentation})`, async () => {
    const wrapper = mount(DateRangePicker, {
      props: {
        showTime: true,
        disableConfirm: false,
        presentation,
        modelValue: ['2026-10-20 09:30:12', '2026-10-25 18:45:56'],
      },
    })
    try {
      expect(wrapper.find('.mp-date-range-picker__grouping').exists()).toBe(false)
      const endpoints = () => wrapper.findAll('button.mp-date-range-picker__summary')
      const day = (n) => wrapper.findAll('.mp-day-picker__body button').find((button) => button.text() === n)
      const confirm = () => wrapper.get('.mp-date-panel-actions .mp-button:last-child')
      await wrapper.setProps({ rangeGrouping: 'part' })
      const highlightedDays = () => wrapper.findAll('.mp-day-picker__range').map((cell) => cell.text())
      expect(highlightedDays()).toEqual(['20', '21', '22', '23', '24', '25'])
      await day('21').trigger('click')
      expect(highlightedDays()).toEqual(['21'])
      expect(confirm().attributes('disabled')).toBeDefined()
      await day('24').trigger('click')
      expect(highlightedDays()).toEqual(['21', '22', '23', '24'])
      expect(wrapper.get('.mp-day-picker__range--start').text()).toBe('21')
      expect(wrapper.get('.mp-day-picker__range--end').text()).toBe('24')
      expect(confirm().attributes('disabled')).toBeUndefined()
      expect(endpoints()).toHaveLength(0)
      expect(wrapper.emitted('select').at(-1)[0]).toEqual(['2026-10-21 09:30:12', '2026-10-24 18:45:56'])
      const switchButton = () => wrapper.get('.mp-date-range-picker__current .mp-date-range-picker__view-toggle')
      await switchButton().trigger('click')
      expect(switchButton().attributes('aria-label')).toBe('选择日期')
      const wheel = wrapper.getComponent(Picker)
      expect(wheel.props('modelValue')).toEqual(['09', '30', '12', '18', '45', '56'])
      wheel.vm.$emit('change', ['09', '30', '12', '19', '10', '44'])
      await wrapper.vm.$nextTick()
      await wrapper.setProps({ rangeGrouping: 'endpoint' })
      expect(wrapper.find('.mp-date-range-picker__grouping').exists()).toBe(false)
      expect(wrapper.get('.mp-date-range-picker__summary-date').exists()).toBe(true)
      await wrapper.setProps({ rangeGrouping: 'part' })
      expect(wrapper.getComponent(Picker).props('modelValue')).toEqual(['09', '30', '12', '19', '10', '44'])
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
      await confirm().trigger('click')
      expect(wrapper.emitted('update:modelValue').at(-1)[0]).toEqual(['2026-10-21 09:30:12', '2026-10-24 19:10:44'])
    } finally {
      wrapper.unmount()
    }
  })
}

it('keeps the locked start and applies end-time rules in the shared time panel', async () => {
  const wrapper = mount(DateRangePicker, {
    props: {
      rangeGrouping: 'part',
      showTime: true,
      disabled: [true, false],
      timeFields: ['hour', 'minute'],
      modelValue: ['2026-10-20 09:30:12', '2026-10-25 18:45:56'],
      disabledTime: (_date, side) => ({ disabledHours: () => (side === 'end' ? [19] : []) }),
    },
  })
  try {
    expect(wrapper.find('.mp-date-range-picker__summaries').exists()).toBe(false)
    await wrapper.get('.mp-date-range-picker__view-toggle').trigger('click')
    const wheel = wrapper.getComponent(Picker)
    const endpoints = wrapper.findAll('.mp-time-range-picker__captions > div')
    expect(endpoints[0].attributes('aria-current')).toBeUndefined()
    expect(endpoints[1].attributes('aria-current')).toBe('true')
    expect(wheel.props('columns')[2].map((option) => option.value)).not.toContain('19')
    wheel.vm.$emit('change', ['08', '30', '20', '15'])
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('update:modelValue').at(-1)[0]).toEqual(['2026-10-20 09:30:12', '2026-10-25 20:15:56'])
  } finally {
    wrapper.unmount()
  }
})

it('swaps reversed calendar dates while retaining each endpoint clock when the grouping prop changes', async () => {
  const wrapper = mount(DateRangePicker, {
    props: {
      showTime: true,
      disableConfirm: false,
      modelValue: ['2026-10-20 09:30:12', '2026-10-25 18:45:56'],
    },
  })
  try {
    await wrapper.setProps({ rangeGrouping: 'part' })
    for (const day of ['24', '21']) {
      await wrapper
        .findAll('.mp-day-picker__body button')
        .find((button) => button.text() === day)
        .trigger('click')
    }
    expect(wrapper.emitted('select').at(-1)[0]).toEqual(['2026-10-21 09:30:12', '2026-10-24 18:45:56'])
    expect(wrapper.find('[role=alert]').exists()).toBe(false)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  } finally {
    wrapper.unmount()
  }
})

it('moves an earlier end time to the start on the same day and follows the edited endpoint', async () => {
  const wrapper = mount(DateRangePicker, {
    props: {
      rangeGrouping: 'part',
      showTime: true,
      disableConfirm: false,
      modelValue: ['2026-10-20 09:30:00', '2026-10-20 18:45:00'],
    },
  })
  try {
    expect(wrapper.find('.mp-date-range-picker__summaries').exists()).toBe(false)
    await wrapper.get('.mp-date-range-picker__view-toggle').trigger('click')
    wrapper.getComponent(Picker).vm.$emit('change', ['09', '30', '00', '08', '45', '00'])
    await wrapper.vm.$nextTick()
    const ordered = ['2026-10-20 08:45:00', '2026-10-20 09:30:00']
    expect(wrapper.emitted('select').at(-1)[0]).toEqual(ordered)
    expect(wrapper.get('.mp-date-range-picker__current-label').text()).toBe('开始时间')
    expect(wrapper.find('[role=alert]').exists()).toBe(false)
    await wrapper.get('.mp-date-panel-actions .mp-button:last-child').trigger('click')
    expect(wrapper.emitted('update:modelValue').at(-1)[0]).toEqual(ordered)
  } finally {
    wrapper.unmount()
  }
})

it('applies Now to the endpoint focused in the paired time wheels', async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 9, 22, 12, 34, 56))
  const wrapper = mount(DateRangePicker, {
    props: {
      showTime: true,
      disableConfirm: false,
      modelValue: ['2026-10-20 09:30:00', '2026-10-25 18:00:00'],
    },
  })
  try {
    await wrapper.get('.mp-date-range-picker__view-toggle').trigger('click')
    const headers = () => wrapper.findAll('.mp-time-range-picker__captions > div')
    expect(headers().map((header) => header.get('dd').text())).toEqual(['09:30:00', '18:00:00'])
    await wrapper.findAll('[role=listbox]')[3].trigger('focusin')
    expect(headers()[1].attributes('aria-current')).toBe('true')
    await wrapper
      .findAll('button')
      .find((button) => button.text() === '此刻')
      .trigger('click')
    expect(headers().map((header) => header.get('dd').text())).toEqual(['09:30:00', '12:34:56'])
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    await wrapper.get('.mp-date-panel-actions .mp-button:last-child').trigger('click')
    expect(wrapper.emitted('update:modelValue').at(-1)[0]).toEqual(['2026-10-20 09:30:00', '2026-10-22 12:34:56'])
  } finally {
    wrapper.unmount()
    vi.useRealTimers()
  }
})
