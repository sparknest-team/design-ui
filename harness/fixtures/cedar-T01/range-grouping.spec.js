import { flushPromises, mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import DateRange, { DateRangePicker } from '..'
import DatePanel from '../../date/DatePanel.vue'

it('uses the shared date and time views when range options omit grouping', async () => {
  const panel = mount(DatePanel, {
    props: { range: true, options: { showTime: true, disableConfirm: false } },
  })
  try {
    expect(panel.findAll('.c-panel-date-inner')).toHaveLength(2)
    expect(panel.find('.c-panel-date-view-tabs').exists()).toBe(false)
    const clock = panel.get('.c-grouped-date-clock button')
    expect(clock.text()).toBe('选择时间')
    await clock.get('svg').trigger('click')
    expect(panel.findAll('.c-timepicker-range-panel')).toHaveLength(2)
    expect(panel.findAll('[role=listbox]')).toHaveLength(6)
    expect(clock.text()).toBe('选择日期')
    await clock
      .findAll('span')
      .find((label) => label.element.textContent === '选择日期')
      .trigger('click')
    expect(panel.findAll('.c-panel-date-inner')).toHaveLength(2)
  } finally {
    panel.unmount()
  }
})

it('activates an endpoint from its time title or a time option', async () => {
  const panel = mount(DateRangePicker, {
    props: { showTime: true, disableConfirm: false, modelValue: ['2026-10-20 09:00:00', '2026-10-25 18:00:00'] },
  })
  try {
    await panel.get('.c-grouped-date-clock button').trigger('click')
    const titles = panel.findAll('button.c-timepicker-range-panel-title')
    expect(titles.map((title) => title.get('small').text())).toEqual(['09:00:00', '18:00:00'])
    await titles[1].trigger('click')
    expect(titles.map((title) => title.attributes('aria-pressed'))).toEqual(['false', 'true'])
    expect(panel.emitted('select')).toBeUndefined()
    const hours = panel.get('.c-timepicker-range-panel [role=listbox]')
    await hours
      .findAll('[role=option]')
      .find((option) => option.text() === '10')
      .trigger('click')
    expect(titles.map((title) => title.attributes('aria-pressed'))).toEqual(['true', 'false'])
    expect(titles[0].get('small').text()).toBe('10:00:00')
    expect(panel.emitted('select').at(-1)[0]).toEqual(['2026-10-20 10:00:00', '2026-10-25 18:00:00'])
  } finally {
    panel.unmount()
  }
})

it.each(['endpoint', 'part', undefined])('edits dates with %s grouping', async (grouping) => {
  const panel = mount(DateRangePicker, {
    props: {
      rangeGrouping: grouping,
      disableConfirm: false,
      valueFormat: 'YYYY-MM-DD',
      modelValue: ['2026-10-20', '2026-10-25'],
    },
  })
  try {
    const calendars = panel.findAll('.c-panel-date-inner')
    expect(calendars).toHaveLength(grouping === 'endpoint' ? 1 : 2)
    const day = (n, side = 0) => calendars[side].findAll('.c-picker-cell-in-view').find((el) => el.text() === String(n))
    expect(panel.findAll('.c-range-grouping-summary button')).toHaveLength(grouping === 'endpoint' ? 2 : 0)
    await day(24).trigger('click')
    if (grouping !== 'endpoint') {
      expect(panel.emitted('select').at(-1)[0].filter(Boolean)).toEqual(['2026-10-24'])
      await day(21, 1).trigger('click')
      expect(panel.emitted('select').at(-1)[0]).toEqual(['2026-10-24', '2026-11-21'])
    } else {
      expect(panel.emitted('select').at(-1)[0]).toEqual(['2026-10-24', '2026-10-25'])
      await panel.findAll('.c-range-grouping-summary button')[1].trigger('click')
      await day(26).trigger('click')
      expect(panel.emitted('select').at(-1)[0]).toEqual(['2026-10-24', '2026-10-26'])
    }
    expect(panel.emitted('update:modelValue')).toBeUndefined()
  } finally {
    panel.unmount()
  }
})

it('keeps endpoint clocks when reversing dates and switches views only from the footer', async () => {
  const panel = mount(DateRangePicker, {
    props: {
      rangeGrouping: 'part',
      showTime: true,
      disableConfirm: false,
      modelValue: ['2026-10-20 09:30:00', '2026-10-25 18:45:00'],
    },
  })
  try {
    const day = (n) => panel.findAll('.c-picker-cell-in-view').find((el) => el.text() === String(n))
    await day(24).trigger('click')
    await day(21).trigger('click')
    expect(panel.emitted('select').at(-1)[0]).toEqual(['2026-10-21 09:30:00', '2026-10-24 18:45:00'])
    expect(panel.find('.c-range-grouping-summary').exists()).toBe(false)
    expect(panel.find('.c-picker-cell-in-view').exists()).toBe(true)
    const clock = panel.get('.c-grouped-date-clock')
    expect(panel.find('.c-grouped-date-caption').exists()).toBe(false)
    expect(clock.get('button').text()).toBe('09:30:00 – 18:45:00')
    await clock.get('button').trigger('click')
    expect(panel.findAll('[role=listbox]')).toHaveLength(6)
    expect(clock.get('button').text()).toBe('2026-10-21 – 2026-10-24')
    await panel.setProps({ rangeGrouping: 'endpoint' })
    expect(panel.findAll('[role=listbox]')).toHaveLength(3)
    expect(panel.emitted('update:modelValue')).toBeUndefined()
  } finally {
    panel.unmount()
  }
})

it('shows just the dates in date-only endpoint mode', () => {
  const panel = mount(DateRangePicker, {
    props: { rangeGrouping: 'endpoint', modelValue: ['2026-12-02', '2026-12-05'] },
  })
  try {
    const switches = panel.findAll('.c-range-grouping-summary button')
    expect(switches.every((button) => !button.find('small').exists())).toBe(true)
    expect(switches.map((button) => button.text())).toEqual(['2026-12-02', '2026-12-05'])
  } finally {
    panel.unmount()
  }
})

it('forwards grouping from the direct field into the open panel', async () => {
  const field = mount(DateRange, {
    props: { editMode: 'direct', rangeGrouping: 'endpoint', popupContainer: false, open: true },
  })
  try {
    await field.get('[aria-haspopup=dialog]').trigger('click')
    await flushPromises()
    expect(field.findAll('.c-range-grouping-summary button')).toHaveLength(2)
    expect(field.findAll('.c-panel-date-inner')).toHaveLength(1)
  } finally {
    field.unmount()
  }
})

it.each([
  [{}, '.c-panel-date-inner'],
  [{ type: 'quarter' }, '.c-panel-quarter'],
])('shows two calendar panels by default for %o', (props, selector) => {
  const panel = mount(DateRangePicker, { props })
  try {
    expect(panel.findAll(selector)).toHaveLength(2)
  } finally {
    panel.unmount()
  }
})

it.each(['endpoint', 'part'])('edits quarters with %s grouping', async (grouping) => {
  const panel = mount(DateRangePicker, {
    props: {
      type: 'quarter',
      rangeGrouping: grouping,
      disableConfirm: false,
      modelValue: ['2026-01', '2026-07'],
      defaultPickerValue: ['2026-01', '2027-01'],
    },
  })
  try {
    const choices = () => panel.findAll('.c-panel-quarter [data-temporal-cell]')
    const quarters = ['Q1', 'Q2', 'Q3', 'Q4']
    expect(choices().map((node) => node.text())).toEqual(
      grouping === 'endpoint' ? quarters : [...quarters, ...quarters],
    )
    const endpoints = panel.findAll('.c-range-grouping-summary button')
    expect(endpoints).toHaveLength(grouping === 'endpoint' ? 2 : 0)
    await choices()[3].trigger('click')
    if (grouping === 'endpoint') {
      expect(panel.emitted('select').at(-1)[0]).toEqual(['2026-10', '2026-07'])
      expect(endpoints[0].attributes('aria-pressed')).toBe('true')
    } else {
      await choices()[1].trigger('click')
      expect(panel.emitted('select').at(-1)[0]).toEqual(['2026-04', '2026-10'])
    }
    expect(panel.emitted('update:modelValue')).toBeUndefined()
  } finally {
    panel.unmount()
  }
})

it('keeps the first quarter while paging into the next year', async () => {
  const panel = mount(DateRangePicker, {
    props: {
      type: 'quarter',
      rangeGrouping: 'part',
      disableConfirm: false,
      defaultPickerValue: ['2026-01', '2027-01'],
    },
  })
  try {
    const choices = () => panel.findAll('.c-panel-quarter [data-temporal-cell]')
    await choices()[3].trigger('click')
    await panel.findAll('.c-panel-quarter').at(-1).get('.c-picker-header > button:last-child').trigger('click')
    await choices()[0].trigger('click')
    expect(panel.emitted('select').at(-1)[0]).toEqual(['2026-10', '2027-01'])
    expect(panel.emitted('update:modelValue')).toBeUndefined()
  } finally {
    panel.unmount()
  }
})

it.each(['endpoint', 'part'])(
  'preserves the visible years when switching endpoints with %s grouping',
  async (grouping) => {
    const panel = mount(DateRangePicker, {
      props: {
        type: 'quarter',
        rangeGrouping: grouping,
        modelValue: ['2026-01', '2026-07'],
      },
    })
    try {
      const years = () => panel.findAll('.c-picker-header-title').map((header) => header.text())
      await panel.findAll('.c-panel-quarter').at(-1).get('.c-picker-header > button:last-child').trigger('click')
      expect(years()).toEqual(grouping === 'endpoint' ? ['2027'] : ['2027', '2028'])
      const endpoints = panel.findAll('.c-range-grouping-summary button')
      expect(endpoints).toHaveLength(grouping === 'endpoint' ? 2 : 0)
      for (const index of endpoints.map((_, i) => i).reverse()) {
        await endpoints[index].trigger('click')
        expect(endpoints[index].attributes('aria-pressed')).toBe('true')
        expect(years()).toEqual(grouping === 'endpoint' ? ['2027'] : ['2027', '2028'])
      }
      expect(panel.emitted('update:modelValue')).toBeUndefined()
    } finally {
      panel.unmount()
    }
  },
)

it.each([DateRangePicker, DateRange])(
  'uses the grouped time editor when only showTime is supplied',
  async (component) => {
    const panel = mount(component, {
      props: {
        showTime: true,
        modelValue: ['2026-12-02 09:00:00', '2026-12-05 18:00:00'],
        ...(component === DateRange ? { editMode: 'direct', popupContainer: false } : {}),
      },
    })
    try {
      if (component === DateRange) {
        await panel.get('[aria-haspopup=dialog]').trigger('click')
        await flushPromises()
      }
      expect(panel.find('.c-range-grouping-summary').exists()).toBe(false)
      expect(panel.findAll('.c-panel-date-inner')).toHaveLength(2)
      await panel.get('.c-grouped-date-current button').trigger('click')
      expect(panel.findAll('[role=listbox]')).toHaveLength(6)
      await panel.setProps({ rangeGrouping: 'endpoint' })
      expect(panel.findAll('.c-range-grouping-summary button')).toHaveLength(2)
      expect(panel.findAll('[role=listbox]')).toHaveLength(3)
      await panel.get('.c-grouped-date-current button').trigger('click')
      expect(panel.findAll('.c-panel-date-inner')).toHaveLength(1)
      expect(panel.emitted('update:modelValue')).toBeUndefined()
    } finally {
      panel.unmount()
    }
  },
)

it('offers half-hour shortcuts for the active endpoint and respects its time restrictions', async () => {
  const panel = mount(DateRangePicker, {
    props: {
      showTime: true,
      rangeGrouping: 'endpoint',
      disableConfirm: false,
      modelValue: ['2026-12-02 09:17:12', '2026-12-05 18:00:00'],
      disabledTime: (_date, side) => ({ disabledHours: () => (side === 'end' ? [10] : []) }),
    },
  })
  try {
    const slots = () => panel.get('.c-range-quick-time').findAll('[role=option]')
    const slot = (label) => slots().find((option) => option.text() === label)
    expect(slots()).toHaveLength(48)
    expect(panel.emitted('select')).toBeUndefined()
    expect(panel.get('.c-grouped-date-clock button').text()).toBe('09:17:12')
    await slot('09:30').trigger('click')
    expect(panel.emitted('select').at(-1)[0]).toEqual(['2026-12-02 09:30:00', '2026-12-05 18:00:00'])
    await panel.findAll('.c-range-grouping-summary button')[1].trigger('click')
    expect(panel.get('.c-grouped-date-clock button').text()).toBe('18:00:00')
    expect(panel.get('.c-range-grouping-summary').text()).not.toContain('18:00:00')
    expect(slot('10:00').attributes('aria-disabled')).toBe('true')
    await slot('18:30').trigger('click')
    expect(panel.emitted('select').at(-1)[0]).toEqual(['2026-12-02 09:30:00', '2026-12-05 18:30:00'])
    expect(panel.emitted('update:modelValue')).toBeUndefined()
    await panel.get('.c-grouped-date-current button').trigger('click')
    expect(panel.find('.c-range-quick-time').exists()).toBe(false)
    expect(panel.findAll('[role=listbox]')).toHaveLength(3)
    await panel.get('.c-grouped-date-current button').trigger('click')
    await panel.setProps({ rangeGrouping: 'part' })
    expect(panel.find('.c-range-quick-time').exists()).toBe(false)
  } finally {
    panel.unmount()
  }
})

it('shows endpoint order feedback until the end time is corrected', async () => {
  const panel = mount(DateRangePicker, {
    props: {
      rangeGrouping: 'endpoint',
      showTime: true,
      disableConfirm: false,
      shortcuts: [{ label: '最近三天', value: ['2026-12-01 09:00:00', '2026-12-03 18:00:00'] }],
      modelValue: ['2026-12-02 23:03:00', '2026-12-03 23:00:00'],
    },
  })
  try {
    await panel.findAll('.c-range-grouping-summary button')[1].trigger('click')
    await panel
      .findAll('.c-picker-cell-in-view')
      .find((day) => day.text() === '2')
      .trigger('click')
    const row = panel.get('.c-grouped-date-clock')
    expect(panel.findAll('[role=alert]')).toHaveLength(1)
    expect(row.get('[role=alert]').text()).toContain('结束时间不能早于开始时间')
    const shortcuts = row.get('.c-date-shortcuts--bottom')
    expect(shortcuts.element.nextElementSibling).toBe(row.get('[role=alert]').element)
    expect(row.get(':scope > button').exists()).toBe(true)
    expect(panel.emitted('update:modelValue')).toBeUndefined()
    await panel
      .findAll('.c-range-quick-time [role=option]')
      .find((slot) => slot.text() === '23:30')
      .trigger('click')
    expect(panel.find('[role=alert]').exists()).toBe(false)
  } finally {
    panel.unmount()
  }
})
