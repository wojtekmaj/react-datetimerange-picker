import { assert, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { act } from 'react';

import DateTimeRangePicker from './DateTimeRangePicker.js';

import type { Locator } from 'vitest/browser';

async function waitForElementToBeRemovedOrHidden(callback: () => HTMLElement | null) {
  await vi.waitFor(() => {
    const element = callback();

    if (element) {
      expect(element).toHaveAttribute('class', expect.stringContaining('--closed'));
    }
  });
}

describe('DateTimeRangePicker', () => {
  const defaultProps = {
    amPmAriaLabel: 'amPm',
    dayAriaLabel: 'day',
    hourAriaLabel: 'hour',
    minuteAriaLabel: 'minute',
    monthAriaLabel: 'month',
    secondAriaLabel: 'second',
    yearAriaLabel: 'year',
  };

  it('passes default name to DateTimeInput components', async () => {
    const { container } = await render(<DateTimeRangePicker {...defaultProps} />);

    const nativeInputs = container.querySelectorAll('input[type="datetime-local"]');

    expect(nativeInputs[0]).toHaveAttribute('name', 'datetimerange_from');
    expect(nativeInputs[1]).toHaveAttribute('name', 'datetimerange_to');
  });

  it('passes custom name to DateTimeInput components', async () => {
    const name = 'testName';

    const { container } = await render(<DateTimeRangePicker {...defaultProps} name={name} />);

    const nativeInputs = container.querySelectorAll('input[type="datetime-local"]');

    expect(nativeInputs[0]).toHaveAttribute('name', `${name}_from`);
    expect(nativeInputs[1]).toHaveAttribute('name', `${name}_to`);
  });

  it('passes customInputsForm to custom inputs only', async () => {
    const { container } = await render(
      <form>
        <DateTimeRangePicker
          {...defaultProps}
          customInputsForm=""
          format="MMMM d, y h:mm:ss a"
          maxDetail="second"
          name="appointment"
          value={[new Date(2020, 10, 11, 22, 15, 30), new Date(2020, 10, 12, 23, 45, 5)]}
        />
      </form>,
    );

    const form = container.querySelector('form');
    const customInputs = container.querySelectorAll('[data-input="true"]');
    assert(form);

    expect(customInputs).toHaveLength(14);

    for (const customInput of customInputs) {
      expect(customInput).toHaveAttribute('form', '');
    }

    expect(Array.from(new FormData(form).entries())).toEqual([
      ['appointment_from', '2020-11-11T22:15:30'],
      ['appointment_to', '2020-11-12T23:45:05'],
    ]);
  });

  it('passes autoFocus flag to first DateTimeInput component', async () => {
    await render(<DateTimeRangePicker {...defaultProps} autoFocus />);

    const customInputs = page.getByRole('spinbutton');

    expect(customInputs.nth(0)).toHaveFocus();
  });

  it('passes disabled flag to DateTimeInput components', async () => {
    const { container } = await render(<DateTimeRangePicker {...defaultProps} disabled />);

    const nativeInputs = container.querySelectorAll('input[type="datetime-local"]');

    expect(nativeInputs[0]).toBeDisabled();
    expect(nativeInputs[1]).toBeDisabled();
  });

  it('passes format to DateTimeInput components', async () => {
    await render(<DateTimeRangePicker {...defaultProps} format="ss" />);

    const customInputs = page.getByRole('spinbutton');

    expect(customInputs).toHaveLength(2);
    expect(customInputs.nth(0)).toHaveAttribute('name', 'second');
    expect(customInputs.nth(1)).toHaveAttribute('name', 'second');
  });

  it('passes aria-label props to DateTimeInput components', async () => {
    const ariaLabelProps = {
      amPmAriaLabel: 'Select AM/PM',
      calendarAriaLabel: 'Toggle calendar',
      clearAriaLabel: 'Clear value',
      dayAriaLabel: 'Day',
      hourAriaLabel: 'Hour',
      minuteAriaLabel: 'Minute',
      monthAriaLabel: 'Month',
      nativeInputAriaLabel: 'Date and time',
      secondAriaLabel: 'Second',
      yearAriaLabel: 'Year',
    };

    const { container } = await render(
      <DateTimeRangePicker {...ariaLabelProps} maxDetail="second" />,
    );

    const calendarButton = page.getByTestId('calendar-button');
    const clearButton = page.getByTestId('clear-button');
    const [dateTimeFromInput, dateTimeToInput] = container.querySelectorAll(
      '.react-datetimerange-picker__inputGroup',
    );
    assert(dateTimeFromInput && dateTimeToInput);

    const nativeFromInput = dateTimeFromInput.querySelector('input[type="datetime-local"]');
    const dayFromInput = dateTimeFromInput.querySelector('input[name="day"]');
    const monthFromInput = dateTimeFromInput.querySelector('input[name="month"]');
    const yearFromInput = dateTimeFromInput.querySelector('input[name="year"]');
    const hourFromInput = dateTimeFromInput.querySelector('input[name="hour12"]');
    const minuteFromInput = dateTimeFromInput.querySelector('input[name="minute"]');
    const secondFromInput = dateTimeFromInput.querySelector('input[name="second"]');

    const nativeToInput = dateTimeToInput.querySelector('input[type="datetime-local"]');
    const dayToInput = dateTimeToInput.querySelector('input[name="day"]');
    const monthToInput = dateTimeToInput.querySelector('input[name="month"]');
    const yearToInput = dateTimeToInput.querySelector('input[name="year"]');
    const hourToInput = dateTimeToInput.querySelector('input[name="hour12"]');
    const minuteToInput = dateTimeToInput.querySelector('input[name="minute"]');
    const secondToInput = dateTimeToInput.querySelector('input[name="second"]');

    expect(calendarButton).toHaveAttribute('aria-label', ariaLabelProps.calendarAriaLabel);
    expect(clearButton).toHaveAttribute('aria-label', ariaLabelProps.clearAriaLabel);

    expect(nativeFromInput).toHaveAttribute('aria-label', ariaLabelProps.nativeInputAriaLabel);
    expect(dayFromInput).toHaveAttribute('aria-label', ariaLabelProps.dayAriaLabel);
    expect(monthFromInput).toHaveAttribute('aria-label', ariaLabelProps.monthAriaLabel);
    expect(yearFromInput).toHaveAttribute('aria-label', ariaLabelProps.yearAriaLabel);
    expect(hourFromInput).toHaveAttribute('aria-label', ariaLabelProps.hourAriaLabel);
    expect(minuteFromInput).toHaveAttribute('aria-label', ariaLabelProps.minuteAriaLabel);
    expect(secondFromInput).toHaveAttribute('aria-label', ariaLabelProps.secondAriaLabel);

    expect(nativeToInput).toHaveAttribute('aria-label', ariaLabelProps.nativeInputAriaLabel);
    expect(dayToInput).toHaveAttribute('aria-label', ariaLabelProps.dayAriaLabel);
    expect(monthToInput).toHaveAttribute('aria-label', ariaLabelProps.monthAriaLabel);
    expect(yearToInput).toHaveAttribute('aria-label', ariaLabelProps.yearAriaLabel);
    expect(hourToInput).toHaveAttribute('aria-label', ariaLabelProps.hourAriaLabel);
    expect(minuteToInput).toHaveAttribute('aria-label', ariaLabelProps.minuteAriaLabel);
    expect(secondToInput).toHaveAttribute('aria-label', ariaLabelProps.secondAriaLabel);
  });

  it('passes placeholder props to DateTimeInput components', async () => {
    const placeholderProps = {
      dayPlaceholder: 'dd',
      hourPlaceholder: 'hh',
      minutePlaceholder: 'mm',
      monthPlaceholder: 'mm',
      secondPlaceholder: 'ss',
      yearPlaceholder: 'yyyy',
    };

    const { container } = await render(
      <DateTimeRangePicker {...defaultProps} {...placeholderProps} maxDetail="second" />,
    );

    const [dateTimeFromInput, dateTimeToInput] = container.querySelectorAll(
      '.react-datetimerange-picker__inputGroup',
    );
    assert(dateTimeFromInput && dateTimeToInput);

    const dayFromInput = dateTimeFromInput.querySelector('input[name="day"]');
    const monthFromInput = dateTimeFromInput.querySelector('input[name="month"]');
    const yearFromInput = dateTimeFromInput.querySelector('input[name="year"]');
    const hourFromInput = dateTimeFromInput.querySelector('input[name="hour12"]');
    const minuteFromInput = dateTimeFromInput.querySelector('input[name="minute"]');
    const secondFromInput = dateTimeFromInput.querySelector('input[name="second"]');

    const dayToInput = dateTimeToInput.querySelector('input[name="day"]');
    const monthToInput = dateTimeToInput.querySelector('input[name="month"]');
    const yearToInput = dateTimeToInput.querySelector('input[name="year"]');
    const hourToInput = dateTimeToInput.querySelector('input[name="hour12"]');
    const minuteToInput = dateTimeToInput.querySelector('input[name="minute"]');
    const secondToInput = dateTimeToInput.querySelector('input[name="second"]');

    expect(dayFromInput).toHaveAttribute('placeholder', placeholderProps.dayPlaceholder);
    expect(monthFromInput).toHaveAttribute('placeholder', placeholderProps.monthPlaceholder);
    expect(yearFromInput).toHaveAttribute('placeholder', placeholderProps.yearPlaceholder);
    expect(hourFromInput).toHaveAttribute('placeholder', placeholderProps.hourPlaceholder);
    expect(minuteFromInput).toHaveAttribute('placeholder', placeholderProps.minutePlaceholder);
    expect(secondFromInput).toHaveAttribute('placeholder', placeholderProps.secondPlaceholder);

    expect(dayToInput).toHaveAttribute('placeholder', placeholderProps.dayPlaceholder);
    expect(monthToInput).toHaveAttribute('placeholder', placeholderProps.monthPlaceholder);
    expect(yearToInput).toHaveAttribute('placeholder', placeholderProps.yearPlaceholder);
    expect(hourToInput).toHaveAttribute('placeholder', placeholderProps.hourPlaceholder);
    expect(minuteToInput).toHaveAttribute('placeholder', placeholderProps.minutePlaceholder);
    expect(secondToInput).toHaveAttribute('placeholder', placeholderProps.secondPlaceholder);
  });

  describe('passes value to DateTimeInput components', () => {
    it('passes single value to DateTimeInput components', async () => {
      const value = new Date(2019, 0, 1);

      const { container } = await render(<DateTimeRangePicker {...defaultProps} value={value} />);

      const nativeInputs = container.querySelectorAll('input[type="datetime-local"]');

      expect(nativeInputs[0]).toHaveValue('2019-01-01T00:00');
      expect(nativeInputs[1]).toHaveValue('');
    });

    it('passes the first item of an array of values to DateTimeInput components', async () => {
      const value1 = new Date(2019, 0, 1);
      const value2 = new Date(2019, 6, 1, 12, 30);

      const { container } = await render(
        <DateTimeRangePicker {...defaultProps} value={[value1, value2]} />,
      );

      const nativeInputs = container.querySelectorAll('input[type="datetime-local"]');

      expect(nativeInputs[0]).toHaveValue('2019-01-01T00:00');
      expect(nativeInputs[1]).toHaveValue('2019-07-01T12:30');
    });
  });

  it('applies className to its wrapper when given a string', async () => {
    const className = 'testClassName';

    const { container } = await render(
      <DateTimeRangePicker {...defaultProps} className={className} />,
    );

    const wrapper = container.firstElementChild;

    expect(wrapper).toHaveClass(className);
  });

  it('applies "--open" className to its wrapper when given isCalendarOpen flag', async () => {
    const { container } = await render(<DateTimeRangePicker {...defaultProps} isCalendarOpen />);

    const wrapper = container.firstElementChild;

    expect(wrapper).toHaveClass('react-datetimerange-picker--open');
  });

  it('applies "--open" className to its wrapper when given isClockOpen flag', async () => {
    const { container } = await render(<DateTimeRangePicker {...defaultProps} isClockOpen />);

    const wrapper = container.firstElementChild;

    expect(wrapper).toHaveClass('react-datetimerange-picker--open');
  });

  it('applies calendar className to the calendar when given a string', async () => {
    const calendarClassName = 'testClassName';

    const { container } = await render(
      <DateTimeRangePicker
        {...defaultProps}
        calendarProps={{ className: calendarClassName }}
        isCalendarOpen
      />,
    );

    const calendar = container.querySelector('.react-calendar');

    expect(calendar).toHaveClass(calendarClassName);
  });

  it('applies clock className to the clock when given a string', async () => {
    const clockClassName = 'testClassName';

    const { container } = await render(
      <DateTimeRangePicker
        {...defaultProps}
        clockProps={{ className: clockClassName }}
        isClockOpen
      />,
    );

    const clock = container.querySelector('.react-clock');

    expect(clock).toHaveClass(clockClassName);
  });

  it('renders DateTimeInput components', async () => {
    const { container } = await render(<DateTimeRangePicker {...defaultProps} />);

    const nativeInputs = container.querySelectorAll('input[type="datetime-local"]');

    expect(nativeInputs.length).toBe(2);
  });

  it('renders range divider with default divider', async () => {
    await render(<DateTimeRangePicker {...defaultProps} />);

    const rangeDivider = page.getByTestId('range-divider');

    expect(rangeDivider).toBeInTheDocument();
    expect(rangeDivider).toHaveTextContent('–');
  });

  it('renders range divider with custom divider', async () => {
    await render(<DateTimeRangePicker {...defaultProps} rangeDivider="to" />);

    const rangeDivider = page.getByTestId('range-divider');

    expect(rangeDivider).toBeInTheDocument();
    expect(rangeDivider).toHaveTextContent('to');
  });

  describe('renders clear button properly', () => {
    it('renders clear button', async () => {
      await render(<DateTimeRangePicker {...defaultProps} />);

      const clearButton = page.getByTestId('clear-button');

      expect(clearButton).toBeInTheDocument();
    });

    it('renders clear icon by default when clearIcon is not given', async () => {
      await render(<DateTimeRangePicker {...defaultProps} />);

      const clearButton = page.getByTestId('clear-button');

      const clearIcon = clearButton.element().querySelector('svg');

      expect(clearIcon).toBeInTheDocument();
    });

    it('renders clear icon when given clearIcon as a string', async () => {
      await render(<DateTimeRangePicker {...defaultProps} clearIcon="❌" />);

      const clearButton = page.getByTestId('clear-button');

      expect(clearButton).toHaveTextContent('❌');
    });

    it('renders clear icon when given clearIcon as a React element', async () => {
      function ClearIcon() {
        return <>❌</>;
      }

      await render(<DateTimeRangePicker {...defaultProps} clearIcon={<ClearIcon />} />);

      const clearButton = page.getByTestId('clear-button');

      expect(clearButton).toHaveTextContent('❌');
    });

    it('renders clear icon when given clearIcon as a function', async () => {
      function ClearIcon() {
        return <>❌</>;
      }

      await render(<DateTimeRangePicker {...defaultProps} clearIcon={ClearIcon} />);

      const clearButton = page.getByTestId('clear-button');

      expect(clearButton).toHaveTextContent('❌');
    });
  });

  describe('renders calendar button properly', () => {
    it('renders calendar button', async () => {
      await render(<DateTimeRangePicker {...defaultProps} />);

      const calendarButton = page.getByTestId('calendar-button');

      expect(calendarButton).toBeInTheDocument();
    });

    it('renders calendar icon by default when calendarIcon is not given', async () => {
      await render(<DateTimeRangePicker {...defaultProps} />);

      const calendarButton = page.getByTestId('calendar-button');

      const calendarIcon = calendarButton.element().querySelector('svg');

      expect(calendarIcon).toBeInTheDocument();
    });

    it('renders calendar icon when given calendarIcon as a string', async () => {
      await render(<DateTimeRangePicker {...defaultProps} calendarIcon="📅" />);

      const calendarButton = page.getByTestId('calendar-button');

      expect(calendarButton).toHaveTextContent('📅');
    });

    it('renders calendar icon when given calendarIcon as a React element', async () => {
      function CalendarIcon() {
        return <>📅</>;
      }

      await render(<DateTimeRangePicker {...defaultProps} calendarIcon={<CalendarIcon />} />);

      const calendarButton = page.getByTestId('calendar-button');

      expect(calendarButton).toHaveTextContent('📅');
    });

    it('renders calendar icon when given calendarIcon as a function', async () => {
      function CalendarIcon() {
        return <>📅</>;
      }

      await render(<DateTimeRangePicker {...defaultProps} calendarIcon={CalendarIcon} />);

      const calendarButton = page.getByTestId('calendar-button');

      expect(calendarButton).toHaveTextContent('📅');
    });
  });

  it('renders DateTimeInput and Calendar components when given isCalendarOpen flag', async () => {
    const { container } = await render(<DateTimeRangePicker {...defaultProps} isCalendarOpen />);

    const calendar = container.querySelector('.react-calendar');

    expect(calendar).toBeInTheDocument();
  });

  it('does not open a disabled calendar when the input gains focus', async () => {
    const onCalendarOpen = vi.fn();

    await render(
      <DateTimeRangePicker {...defaultProps} disableCalendar onCalendarOpen={onCalendarOpen} />,
    );

    await userEvent.click(page.getByRole('spinbutton', { name: 'day' }).first());

    expect(onCalendarOpen).not.toHaveBeenCalled();
  });

  it('does not consume Escape when disableCalendar hides an open calendar', async () => {
    await render(<DateTimeRangePicker {...defaultProps} disableCalendar isCalendarOpen />);

    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });

    document.body.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(false);
  });

  it('does not render Calendar component when given disableCalendar & isCalendarOpen flags', async () => {
    const { container } = await render(
      <DateTimeRangePicker {...defaultProps} disableCalendar isCalendarOpen />,
    );

    const calendar = container.querySelector('.react-calendar');

    expect(calendar).not.toBeInTheDocument();
  });

  it.each`
    renderInPortal
    ${false}
    ${true}
  `(
    'does not render Calendar component when given disabled & isCalendarOpen flags (portal: $renderInPortal)',
    async ({ renderInPortal }) => {
      const portalContainer = renderInPortal ? document.body : undefined;
      const props = { ...defaultProps, isCalendarOpen: true, portalContainer };

      const { container, rerender } = await render(<DateTimeRangePicker {...props} disabled />);

      const widgetContainer = portalContainer || container;

      expect(widgetContainer.querySelector('.react-calendar')).not.toBeInTheDocument();
      expect(page.getByTestId('calendar-button')).toHaveAttribute('aria-expanded', 'false');

      await rerender(<DateTimeRangePicker {...props} />);

      expect(widgetContainer.querySelector('.react-calendar')).toBeInTheDocument();
      expect(page.getByTestId('calendar-button')).toHaveAttribute('aria-expanded', 'true');

      await rerender(<DateTimeRangePicker {...props} disabled />);

      expect(widgetContainer.querySelector('.react-calendar')).not.toBeInTheDocument();
      expect(page.getByTestId('calendar-button')).toHaveAttribute('aria-expanded', 'false');

      await rerender(<DateTimeRangePicker {...props} />);

      expect(widgetContainer.querySelector('.react-calendar')).toBeInTheDocument();
      expect(page.getByTestId('calendar-button')).toHaveAttribute('aria-expanded', 'true');
    },
  );

  it('renders Clock component when given isClockOpen flag', async () => {
    const { container } = await render(<DateTimeRangePicker {...defaultProps} isClockOpen />);

    const clock = container.querySelector('.react-clock');

    expect(clock).toBeInTheDocument();
  });

  it('does not open a disabled clock when the input gains focus', async () => {
    const onClockOpen = vi.fn();

    await render(<DateTimeRangePicker {...defaultProps} disableClock onClockOpen={onClockOpen} />);

    await userEvent.click(page.getByRole('spinbutton', { name: 'hour' }).first());

    expect(onClockOpen).not.toHaveBeenCalled();
  });

  it('does not consume Escape when disableClock hides an open clock', async () => {
    await render(<DateTimeRangePicker {...defaultProps} disableClock isClockOpen />);

    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });

    document.body.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(false);
  });

  it('does not render Clock component when given disableClock & isClockOpen flags', async () => {
    const { container } = await render(
      <DateTimeRangePicker {...defaultProps} disableClock isClockOpen />,
    );

    const clock = container.querySelector('.react-clock');

    expect(clock).not.toBeInTheDocument();
  });

  it.each`
    renderInPortal
    ${false}
    ${true}
  `(
    'does not render Clock component when given disabled & isClockOpen flags (portal: $renderInPortal)',
    async ({ renderInPortal }) => {
      const portalContainer = renderInPortal ? document.body : undefined;
      const props = { ...defaultProps, isClockOpen: true, portalContainer };

      const { container, rerender } = await render(<DateTimeRangePicker {...props} disabled />);

      const widgetContainer = portalContainer || container;

      expect(widgetContainer.querySelector('.react-clock')).not.toBeInTheDocument();

      await rerender(<DateTimeRangePicker {...props} />);

      expect(widgetContainer.querySelector('.react-clock')).toBeInTheDocument();

      await rerender(<DateTimeRangePicker {...props} disabled />);

      expect(widgetContainer.querySelector('.react-clock')).not.toBeInTheDocument();

      await rerender(<DateTimeRangePicker {...props} />);

      expect(widgetContainer.querySelector('.react-clock')).toBeInTheDocument();
    },
  );

  it('opens Calendar component when given isCalendarOpen flag by changing props', async () => {
    const { container, rerender } = await render(<DateTimeRangePicker {...defaultProps} />);

    const calendar = container.querySelector('.react-calendar');

    expect(calendar).not.toBeInTheDocument();

    await rerender(<DateTimeRangePicker {...defaultProps} isCalendarOpen />);

    const calendar2 = container.querySelector('.react-calendar');

    expect(calendar2).toBeInTheDocument();
  });

  it('opens Clock component when given isClockOpen flag by changing props', async () => {
    const { container, rerender } = await render(<DateTimeRangePicker {...defaultProps} />);

    const clock = container.querySelector('.react-clock');

    expect(clock).not.toBeInTheDocument();

    await rerender(<DateTimeRangePicker {...defaultProps} isClockOpen />);

    const clock2 = container.querySelector('.react-clock');

    expect(clock2).toBeInTheDocument();
  });

  it('opens Calendar component when clicking on a button', async () => {
    const { container } = await render(<DateTimeRangePicker {...defaultProps} />);

    const calendar = container.querySelector('.react-calendar');
    const button = page.getByTestId('calendar-button');

    expect(calendar).not.toBeInTheDocument();

    await userEvent.click(button);

    const calendar2 = container.querySelector('.react-calendar');

    expect(calendar2).toBeInTheDocument();
  });

  function triggerFocusInEvent(locator: Locator) {
    const element = locator.element();

    element.dispatchEvent(
      new FocusEvent('focusin', { bubbles: true, cancelable: false, composed: true }),
    );
  }

  function triggerFocusEvent(locator: Locator) {
    triggerFocusInEvent(locator);

    const element = locator.element();

    element.dispatchEvent(
      new FocusEvent('focus', { bubbles: false, cancelable: false, composed: true }),
    );
  }

  describe('handles opening Calendar component when focusing on an input inside properly', () => {
    it('opens Calendar component when focusing on an input inside by default', async () => {
      const { container } = await render(<DateTimeRangePicker {...defaultProps} />);

      const calendar = container.querySelector('.react-calendar');
      const input = page.getByRole('spinbutton', { name: 'day' }).first();

      expect(calendar).not.toBeInTheDocument();

      act(() => {
        triggerFocusEvent(input);
      });

      const calendar2 = container.querySelector('.react-calendar');

      expect(calendar2).toBeInTheDocument();
    });

    it('opens Calendar component when focusing on an input inside given openWidgetsOnFocus = true', async () => {
      const { container } = await render(
        <DateTimeRangePicker {...defaultProps} openWidgetsOnFocus />,
      );

      const calendar = container.querySelector('.react-calendar');
      const input = page.getByRole('spinbutton', { name: 'day' }).first();

      expect(calendar).not.toBeInTheDocument();

      act(() => {
        triggerFocusEvent(input);
      });

      const calendar2 = container.querySelector('.react-calendar');

      expect(calendar2).toBeInTheDocument();
    });

    it('does not open Calendar component when focusing on an input inside given openWidgetsOnFocus = false', async () => {
      const { container } = await render(
        <DateTimeRangePicker {...defaultProps} openWidgetsOnFocus={false} />,
      );

      const calendar = container.querySelector('.react-calendar');
      const input = page.getByRole('spinbutton', { name: 'day' }).first();

      expect(calendar).not.toBeInTheDocument();

      act(() => {
        triggerFocusEvent(input);
      });

      const calendar2 = container.querySelector('.react-calendar');

      expect(calendar2).toBeFalsy();
    });

    it('does not open Calendar component when focusing on an input inside given shouldOpenWidgets function returning false', async () => {
      const shouldOpenWidgets = () => false;

      const { container } = await render(
        <DateTimeRangePicker {...defaultProps} shouldOpenWidgets={shouldOpenWidgets} />,
      );

      const calendar = container.querySelector('.react-calendar');
      const input = page.getByRole('spinbutton', { name: 'day' }).first();

      expect(calendar).not.toBeInTheDocument();

      act(() => {
        triggerFocusEvent(input);
      });

      const calendar2 = container.querySelector('.react-calendar');

      expect(calendar2).toBeFalsy();
    });

    it('does not open Calendar component when focusing on a select element', async () => {
      const { container } = await render(
        <DateTimeRangePicker {...defaultProps} format="dd.MMMM.yyyy hh:mm:ss a" />,
      );

      const calendar = container.querySelector('.react-calendar');
      const select = page.getByRole('combobox', { name: 'month' }).first();

      expect(calendar).not.toBeInTheDocument();

      act(() => {
        triggerFocusEvent(select);
      });

      const calendar2 = container.querySelector('.react-calendar');

      expect(calendar2).toBeFalsy();
    });
  });

  describe('handles opening Clock component when focusing on an input inside properly', () => {
    it('opens Clock component when focusing on an input inside by default', async () => {
      const { container } = await render(<DateTimeRangePicker {...defaultProps} />);

      const clock = container.querySelector('.react-clock');
      const input = page.getByRole('spinbutton', { name: 'hour' }).first();

      expect(clock).not.toBeInTheDocument();

      act(() => {
        triggerFocusEvent(input);
      });

      const clock2 = container.querySelector('.react-clock');

      expect(clock2).toBeInTheDocument();
    });

    it('opens Clock component when focusing on an input inside given openWidgetsOnFocus = true', async () => {
      const { container } = await render(
        <DateTimeRangePicker {...defaultProps} openWidgetsOnFocus />,
      );

      const clock = container.querySelector('.react-clock');
      const input = page.getByRole('spinbutton', { name: 'hour' }).first();

      expect(clock).not.toBeInTheDocument();

      act(() => {
        triggerFocusEvent(input);
      });

      const clock2 = container.querySelector('.react-clock');

      expect(clock2).toBeInTheDocument();
    });

    it('does not open Clock component when focusing on an input inside given openWidgetsOnFocus = false', async () => {
      const { container } = await render(
        <DateTimeRangePicker {...defaultProps} openWidgetsOnFocus={false} />,
      );

      const clock = container.querySelector('.react-clock');
      const input = page.getByRole('spinbutton', { name: 'hour' }).first();

      expect(clock).not.toBeInTheDocument();

      act(() => {
        triggerFocusEvent(input);
      });

      const clock2 = container.querySelector('.react-clock');

      expect(clock2).toBeFalsy();
    });

    it('does not open Clock component when focusing on an input inside given shouldOpenWidgets function returning false', async () => {
      const shouldOpenWidgets = () => false;

      const { container } = await render(
        <DateTimeRangePicker {...defaultProps} shouldOpenWidgets={shouldOpenWidgets} />,
      );

      const clock = container.querySelector('.react-clock');
      const input = page.getByRole('spinbutton', { name: 'hour' }).first();

      expect(clock).not.toBeInTheDocument();

      act(() => {
        triggerFocusEvent(input);
      });

      const clock2 = container.querySelector('.react-clock');

      expect(clock2).toBeFalsy();
    });

    it('does not open Clock component when focusing on a select element', async () => {
      const { container } = await render(
        <DateTimeRangePicker {...defaultProps} format="dd.MMMM.yyyy hh:mm:ss a" />,
      );

      const clock = container.querySelector('.react-clock');
      const select = page.getByRole('combobox', { name: 'amPm' }).first();

      expect(clock).not.toBeInTheDocument();

      act(() => {
        triggerFocusEvent(select);
      });

      const clock2 = container.querySelector('.react-clock');

      expect(clock2).toBeFalsy();
    });
  });

  it('closes Calendar component when clicked outside', async () => {
    const { container } = await render(<DateTimeRangePicker {...defaultProps} isCalendarOpen />);

    await userEvent.click(document.body);

    await waitForElementToBeRemovedOrHidden(() =>
      container.querySelector('.react-datetimerange-picker__calendar'),
    );
  });

  it('closes Calendar component when focused outside', async () => {
    const { container } = await render(<DateTimeRangePicker {...defaultProps} isCalendarOpen />);

    triggerFocusInEvent(page.elementLocator(document.body));

    await waitForElementToBeRemovedOrHidden(() =>
      container.querySelector('.react-datetimerange-picker__calendar'),
    );
  });

  function triggerTouchStart(element: HTMLElement) {
    element.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, cancelable: true }));
  }

  it('closes Calendar component when tapped outside', async () => {
    const { container } = await render(<DateTimeRangePicker {...defaultProps} isCalendarOpen />);

    triggerTouchStart(document.body);

    await waitForElementToBeRemovedOrHidden(() =>
      container.querySelector('.react-datetimerange-picker__calendar'),
    );
  });

  it('closes Calendar component when Escape key is pressed', async () => {
    const { container } = await render(<DateTimeRangePicker {...defaultProps} isCalendarOpen />);

    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });

    document.body.dispatchEvent(event);

    await waitForElementToBeRemovedOrHidden(() =>
      container.querySelector('.react-datetimerange-picker__calendar'),
    );

    // Mark Escape as handled so surrounding dialogs can stay open
    expect(event.defaultPrevented).toBe(true);
  });

  it('closes Clock component when clicked outside', async () => {
    const { container } = await render(<DateTimeRangePicker {...defaultProps} isClockOpen />);

    await userEvent.click(document.body);

    await waitForElementToBeRemovedOrHidden(() =>
      container.querySelector('.react-datetimerange-picker__clock'),
    );
  });

  it('closes Clock component when focused outside', async () => {
    const { container } = await render(<DateTimeRangePicker {...defaultProps} isClockOpen />);

    triggerFocusInEvent(page.elementLocator(document.body));

    await waitForElementToBeRemovedOrHidden(() =>
      container.querySelector('.react-datetimerange-picker__clock'),
    );
  });

  it('closes Clock component when tapped outside', async () => {
    const { container } = await render(<DateTimeRangePicker {...defaultProps} isClockOpen />);

    triggerTouchStart(document.body);

    await waitForElementToBeRemovedOrHidden(() =>
      container.querySelector('.react-datetimerange-picker__clock'),
    );
  });

  it('closes Clock component when Escape key is pressed', async () => {
    const { container } = await render(<DateTimeRangePicker {...defaultProps} isClockOpen />);

    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });

    document.body.dispatchEvent(event);

    await waitForElementToBeRemovedOrHidden(() =>
      container.querySelector('.react-datetimerange-picker__clock'),
    );

    // Mark Escape as handled so surrounding dialogs can stay open
    expect(event.defaultPrevented).toBe(true);
  });

  function triggerFocusOutEvent(locator: Locator) {
    const element = locator.element();

    element.dispatchEvent(
      new FocusEvent('focusout', { bubbles: true, cancelable: false, composed: true }),
    );
  }

  function triggerBlurEvent(locator: Locator) {
    triggerFocusOutEvent(locator);

    const element = locator.element();

    element.dispatchEvent(
      new FocusEvent('blur', { bubbles: false, cancelable: false, composed: true }),
    );
  }

  it('does not close Calendar component when focused within date inputs', async () => {
    const { container } = await render(<DateTimeRangePicker {...defaultProps} isCalendarOpen />);

    const monthInput = page.getByRole('spinbutton', { name: 'month' }).first();
    const dayInput = page.getByRole('spinbutton', { name: 'day' }).first();

    triggerBlurEvent(monthInput);
    triggerFocusEvent(dayInput);

    const calendar = container.querySelector('.react-calendar');

    expect(calendar).toBeInTheDocument();
  });

  it('does not close Clock component when focused within time inputs', async () => {
    const { container } = await render(<DateTimeRangePicker {...defaultProps} isClockOpen />);

    const hourInput = page.getByRole('spinbutton', { name: 'hour' }).first();
    const minuteInput = page.getByRole('spinbutton', { name: 'minute' }).first();

    triggerBlurEvent(hourInput);
    triggerFocusEvent(minuteInput);

    await waitForElementToBeRemovedOrHidden(() =>
      container.querySelector('.react-datetimerange-picker__calendar'),
    );

    const clock = container.querySelector('.react-clock');

    expect(clock).toBeInTheDocument();
  });

  it('closes Clock when Calendar is opened by a click on the calendar icon', async () => {
    const { container } = await render(<DateTimeRangePicker {...defaultProps} isClockOpen />);

    const clock = container.querySelector('.react-clock');
    const button = page.getByTestId('calendar-button');

    expect(clock).toBeInTheDocument();

    await userEvent.click(button);

    await waitForElementToBeRemovedOrHidden(() =>
      container.querySelector('.react-datetimerange-picker__clock'),
    );
  });

  it('opens Calendar component, followed by Clock component, when focusing on inputs inside', async () => {
    const { container } = await render(<DateTimeRangePicker {...defaultProps} />);

    const dayInput = page.getByRole('spinbutton', { name: 'day' }).first();

    act(() => {
      triggerFocusEvent(dayInput);
    });

    const calendar = container.querySelector('.react-calendar');

    expect(calendar).toBeInTheDocument();

    const minuteInput = page.getByRole('spinbutton', { name: 'minute' }).first();

    act(() => {
      triggerFocusEvent(minuteInput);
    });

    const clock = container.querySelector('.react-clock');

    expect(clock).toBeInTheDocument();
  });

  it('closes Calendar when changing value by default', async () => {
    const { container } = await render(<DateTimeRangePicker {...defaultProps} isCalendarOpen />);

    const [firstTile, secondTile] = container.querySelectorAll('.react-calendar__tile');
    assert(firstTile && secondTile);

    await act(async () => {
      await userEvent.click(firstTile);
    });

    await act(async () => {
      await userEvent.click(secondTile);
    });

    await waitForElementToBeRemovedOrHidden(() =>
      container.querySelector('.react-datetimerange-picker__calendar'),
    );
  });

  it('closes Calendar when changing value with prop closeWidgets = true', async () => {
    const { container } = await render(
      <DateTimeRangePicker {...defaultProps} closeWidgets isCalendarOpen />,
    );

    const [firstTile, secondTile] = container.querySelectorAll('.react-calendar__tile');
    assert(firstTile && secondTile);

    await act(async () => {
      await userEvent.click(firstTile);
    });

    await act(async () => {
      await userEvent.click(secondTile);
    });

    await waitForElementToBeRemovedOrHidden(() =>
      container.querySelector('.react-datetimerange-picker__calendar'),
    );
  });

  it('does not close Calendar when changing value with prop closeWidgets = false', async () => {
    const { container } = await render(
      <DateTimeRangePicker {...defaultProps} closeWidgets={false} isCalendarOpen />,
    );

    const [firstTile, secondTile] = container.querySelectorAll('.react-calendar__tile');
    assert(firstTile && secondTile);

    await act(async () => {
      await userEvent.click(firstTile);
    });

    await act(async () => {
      await userEvent.click(secondTile);
    });

    const calendar = container.querySelector('.react-calendar');

    expect(calendar).toBeInTheDocument();
  });

  it('does not close Calendar when changing value with shouldCloseWidgets function returning false', async () => {
    const shouldCloseWidgets = () => false;

    const { container } = await render(
      <DateTimeRangePicker
        {...defaultProps}
        isCalendarOpen
        shouldCloseWidgets={shouldCloseWidgets}
      />,
    );

    const [firstTile, secondTile] = container.querySelectorAll('.react-calendar__tile');
    assert(firstTile && secondTile);

    await act(async () => {
      await userEvent.click(firstTile);
    });

    await act(async () => {
      await userEvent.click(secondTile);
    });

    const calendar = container.querySelector('.react-calendar');

    expect(calendar).toBeInTheDocument();
  });

  it('does not close Calendar when changing value using inputs', async () => {
    const { container } = await render(<DateTimeRangePicker {...defaultProps} isCalendarOpen />);

    const dayInput = page.getByRole('spinbutton', { name: 'day' }).first();

    await act(async () => {
      await userEvent.fill(dayInput, '1');
    });

    const calendar = container.querySelector('.react-calendar');

    expect(calendar).toBeInTheDocument();
  });

  it('does not close Clock when changing value using inputs', async () => {
    const { container } = await render(<DateTimeRangePicker {...defaultProps} isClockOpen />);

    const hourInput = page.getByRole('spinbutton', { name: 'hour' }).first();

    await act(async () => {
      await userEvent.fill(hourInput, '9');
    });

    const clock = container.querySelector('.react-clock');

    expect(clock).toBeInTheDocument();
  });

  it('calls onChange callback when changing value', async () => {
    const value = new Date(2023, 0, 31, 21, 40, 11);
    const onChange = vi.fn();

    await render(
      <DateTimeRangePicker
        {...defaultProps}
        maxDetail="second"
        onChange={onChange}
        value={value}
      />,
    );

    const dayInput = page.getByRole('spinbutton', { name: 'day' }).first();

    await act(async () => {
      await userEvent.fill(dayInput, '1');
    });

    expect(onChange).toHaveBeenCalledWith([new Date(2023, 0, 1, 21, 40, 11), null]);
  });

  it('calls onChange callback with merged new date & old time when calling internal onDateChange given Date', async () => {
    const hours = 21;
    const minutes = 40;
    const seconds = 11;
    const ms = 458;

    const onChange = vi.fn();
    const valueFrom = new Date(2018, 6, 17, hours, minutes, seconds, ms);
    const nextValueFrom = new Date(2019, 0, 1, hours, minutes, seconds, ms);
    const valueTo = new Date(2019, 6, 17);

    const { container } = await render(
      <DateTimeRangePicker
        {...defaultProps}
        isCalendarOpen
        onChange={onChange}
        value={[valueFrom, valueTo]}
      />,
    );

    // Navigate up the calendar
    const drillUpButton = container.querySelector('.react-calendar__navigation__label');
    assert(drillUpButton);

    await userEvent.click(drillUpButton); // To year 2018
    await userEvent.click(drillUpButton); // To 2011 – 2020 decade

    // Click year 2019
    const twentyNineteenButton = page.getByRole('button', { name: '2019' });
    await userEvent.click(twentyNineteenButton);

    // Click January
    const januaryButton = page.getByRole('button', { name: 'January 2019' });
    await userEvent.click(januaryButton);

    // Click 1st
    const firstButton = page.getByRole('button', { name: 'January 1, 2019' });
    await userEvent.click(firstButton);

    // Navigate up the calendar
    await userEvent.click(drillUpButton); // To year 2019

    // Click July
    const julyButton = page.getByRole('button', { name: 'July 2019' });
    await userEvent.click(julyButton);

    // Click 17th
    const seventeenthButton = page.getByRole('button', { name: 'July 17, 2019' });
    await userEvent.click(seventeenthButton);

    expect(onChange).toHaveBeenCalledWith([nextValueFrom, valueTo]);
  });

  it('calls onChange callback with merged new date & old time when calling internal onDateChange given ISO string', async () => {
    const hours = 21;
    const minutes = 40;
    const seconds = 11;
    const ms = 458;

    const onChange = vi.fn();
    const valueFrom = new Date(2018, 6, 17, hours, minutes, seconds, ms);
    const nextValueFrom = new Date(2019, 0, 1, hours, minutes, seconds, ms);
    const valueTo = new Date(2019, 6, 17);

    const { container } = await render(
      <DateTimeRangePicker
        {...defaultProps}
        isCalendarOpen
        onChange={onChange}
        value={[valueFrom, valueTo]}
      />,
    );

    // Navigate up the calendar
    const drillUpButton = container.querySelector('.react-calendar__navigation__label');
    assert(drillUpButton);

    await userEvent.click(drillUpButton); // To year 2018
    await userEvent.click(drillUpButton); // To 2011 – 2020 decade

    // Click year 2019
    const twentyNineteenButton = page.getByRole('button', { name: '2019' });
    await userEvent.click(twentyNineteenButton);

    // Click January
    const januaryButton = page.getByRole('button', { name: 'January 2019' });
    await userEvent.click(januaryButton);

    // Click 1st
    const firstButton = page.getByRole('button', { name: 'January 1, 2019' });
    await userEvent.click(firstButton);

    // Navigate up the calendar
    await userEvent.click(drillUpButton); // To year 2019

    // Click July
    const julyButton = page.getByRole('button', { name: 'July 2019' });
    await userEvent.click(julyButton);

    // Click 17th
    const seventeenthButton = page.getByRole('button', { name: 'July 17, 2019' });
    await userEvent.click(seventeenthButton);

    expect(onChange).toHaveBeenCalledWith([nextValueFrom, valueTo]);
  });

  it('calls onChange callback with merged new date & old time when calling internal onDateChange given Date', async () => {
    const hours = 21;
    const minutes = 40;
    const seconds = 11;
    const ms = 458;

    const onChange = vi.fn();
    const valueFrom = new Date(2018, 6, 17);
    const valueTo = new Date(2019, 6, 17, hours, minutes, seconds, ms);
    const nextValueTo = new Date(2019, 0, 1, hours, minutes, seconds, ms);

    const { container } = await render(
      <DateTimeRangePicker
        {...defaultProps}
        isCalendarOpen
        onChange={onChange}
        value={[valueFrom, valueTo]}
      />,
    );

    // Click 17th
    const seventeenthButton = page.getByRole('button', { name: 'July 17, 2018' });
    await userEvent.click(seventeenthButton);

    // Navigate up the calendar
    const drillUpButton = container.querySelector('.react-calendar__navigation__label');
    assert(drillUpButton);

    await userEvent.click(drillUpButton); // To year 2018
    await userEvent.click(drillUpButton); // To 2011 – 2020 decade

    // Click year 2019
    const twentyNineteenButton = page.getByRole('button', { name: '2019' });
    await userEvent.click(twentyNineteenButton);

    // Click January
    const januaryButton = page.getByRole('button', { name: 'January 2019' });
    await userEvent.click(januaryButton);

    // Click 1st
    const firstButton = page.getByRole('button', { name: 'January 1, 2019' });
    await userEvent.click(firstButton);

    expect(onChange).toHaveBeenCalledWith([valueFrom, nextValueTo]);
  });

  it('calls onChange callback with merged new date & old time when calling internal onDateChange given ISO string', async () => {
    const hours = 21;
    const minutes = 40;
    const seconds = 11;
    const ms = 458;

    const onChange = vi.fn();
    const valueFrom = new Date(2018, 6, 17);
    const valueTo = new Date(2019, 6, 17, hours, minutes, seconds, ms);
    const nextValueTo = new Date(2019, 0, 1, hours, minutes, seconds, ms);

    const { container } = await render(
      <DateTimeRangePicker
        {...defaultProps}
        isCalendarOpen
        onChange={onChange}
        value={[valueFrom, valueTo]}
      />,
    );

    // Click 17th
    const seventeenthButton = page.getByRole('button', { name: 'July 17, 2018' });
    await userEvent.click(seventeenthButton);

    // Navigate up the calendar
    const drillUpButton = container.querySelector('.react-calendar__navigation__label');
    assert(drillUpButton);

    await userEvent.click(drillUpButton); // To year 2018
    await userEvent.click(drillUpButton); // To 2011 – 2020 decade

    // Click year 2019
    const twentyNineteenButton = page.getByRole('button', { name: '2019' });
    await userEvent.click(twentyNineteenButton);

    // Click January
    const januaryButton = page.getByRole('button', { name: 'January 2019' });
    await userEvent.click(januaryButton);

    // Click 1st
    const firstButton = page.getByRole('button', { name: 'January 1, 2019' });
    await userEvent.click(firstButton);

    expect(onChange).toHaveBeenCalledWith([valueFrom, nextValueTo]);
  });

  it('calls onInvalidChange callback when changing value to an invalid one', async () => {
    const value = new Date(2023, 0, 31, 21, 40, 11);
    const onInvalidChange = vi.fn();

    await render(
      <DateTimeRangePicker
        {...defaultProps}
        maxDetail="second"
        onInvalidChange={onInvalidChange}
        value={value}
      />,
    );

    const dayInput = page.getByRole('spinbutton', { name: 'day' }).first();

    await act(async () => {
      await userEvent.fill(dayInput, '32');
    });

    expect(onInvalidChange).toHaveBeenCalled();
  });

  it('clears the value when clicking on a button', async () => {
    const onChange = vi.fn();

    const { container } = await render(
      <DateTimeRangePicker {...defaultProps} onChange={onChange} />,
    );

    const calendar = container.querySelector('.react-calendar');
    const button = page.getByTestId('clear-button');

    expect(calendar).not.toBeInTheDocument();

    await userEvent.click(button);

    expect(onChange).toHaveBeenCalledWith(null);
  });

  describe('onChangeFrom', () => {
    it('calls onChange properly given no initial value', async () => {
      const onChange = vi.fn();

      await render(
        <DateTimeRangePicker
          {...defaultProps}
          format="M/d/y H:m:s"
          maxDetail="second"
          onChange={onChange}
          openWidgetsOnFocus={false}
        />,
      );

      const nextValueFrom = new Date(2018, 1, 15, 12, 30, 45);

      const monthInput = page.getByRole('spinbutton', { name: 'month' }).first();
      const dayInput = page.getByRole('spinbutton', { name: 'day' }).first();
      const yearInput = page.getByRole('spinbutton', { name: 'year' }).first();
      const hourInput = page.getByRole('spinbutton', { name: 'hour' }).first();
      const minuteInput = page.getByRole('spinbutton', { name: 'minute' }).first();
      const secondInput = page.getByRole('spinbutton', { name: 'second' }).first();

      await act(async () => {
        await userEvent.fill(monthInput, '2');

        await userEvent.fill(dayInput, '15');

        await userEvent.fill(yearInput, '2018');

        await userEvent.fill(hourInput, '12');

        await userEvent.fill(minuteInput, '30');

        await userEvent.fill(secondInput, '45');
      });

      await vi.waitFor(() => {
        expect(onChange).toHaveBeenCalledWith([nextValueFrom, null]);
      });
    });

    it('calls onChange properly given single initial value', async () => {
      const onChange = vi.fn();
      const value = new Date(2018, 0, 1);

      await render(
        <DateTimeRangePicker
          {...defaultProps}
          format="M/d/y H:m:s"
          maxDetail="second"
          onChange={onChange}
          openWidgetsOnFocus={false}
          value={value}
        />,
      );

      const nextValueFrom = new Date(2018, 1, 15, 12, 30, 45);

      const monthInput = page.getByRole('spinbutton', { name: 'month' }).first();
      const dayInput = page.getByRole('spinbutton', { name: 'day' }).first();
      const yearInput = page.getByRole('spinbutton', { name: 'year' }).first();
      const hourInput = page.getByRole('spinbutton', { name: 'hour' }).first();
      const minuteInput = page.getByRole('spinbutton', { name: 'minute' }).first();
      const secondInput = page.getByRole('spinbutton', { name: 'second' }).first();

      await act(async () => {
        await userEvent.fill(monthInput, '2');

        await userEvent.fill(dayInput, '15');

        await userEvent.fill(yearInput, '2018');

        await userEvent.fill(hourInput, '12');

        await userEvent.fill(minuteInput, '30');

        await userEvent.fill(secondInput, '45');
      });

      await vi.waitFor(() => {
        expect(onChange).toHaveBeenCalledWith([nextValueFrom, null]);
      });
    });

    it('calls onChange properly given initial value as an array', async () => {
      const onChange = vi.fn();
      const valueFrom = new Date(2018, 0, 1);
      const valueTo = new Date(2018, 6, 1);
      const value = [valueFrom, valueTo] as [Date, Date];

      await render(
        <DateTimeRangePicker
          {...defaultProps}
          format="M/d/y H:m:s"
          maxDetail="second"
          onChange={onChange}
          openWidgetsOnFocus={false}
          value={value}
        />,
      );

      const nextValueFrom = new Date(2018, 1, 15, 12, 30, 45);

      const monthInput = page.getByRole('spinbutton', { name: 'month' }).first();
      const dayInput = page.getByRole('spinbutton', { name: 'day' }).first();
      const yearInput = page.getByRole('spinbutton', { name: 'year' }).first();
      const hourInput = page.getByRole('spinbutton', { name: 'hour' }).first();
      const minuteInput = page.getByRole('spinbutton', { name: 'minute' }).first();
      const secondInput = page.getByRole('spinbutton', { name: 'second' }).first();

      await act(async () => {
        await userEvent.fill(monthInput, '2');

        await userEvent.fill(dayInput, '15');

        await userEvent.fill(yearInput, '2018');

        await userEvent.fill(hourInput, '12');

        await userEvent.fill(minuteInput, '30');

        await userEvent.fill(secondInput, '45');
      });

      await vi.waitFor(() => {
        expect(onChange).toHaveBeenCalledWith([nextValueFrom, valueTo]);
      });
    });
  });

  describe('onChangeTo', () => {
    it('calls onChange properly given no initial value', async () => {
      const onChange = vi.fn();

      await render(
        <DateTimeRangePicker
          {...defaultProps}
          format="M/d/y H:m:s"
          maxDetail="second"
          onChange={onChange}
          openWidgetsOnFocus={false}
        />,
      );

      const nextValueTo = new Date(2018, 1, 15, 12, 30, 45);

      const monthInput = page.getByRole('spinbutton', { name: 'month' }).nth(1);
      const dayInput = page.getByRole('spinbutton', { name: 'day' }).nth(1);
      const yearInput = page.getByRole('spinbutton', { name: 'year' }).nth(1);
      const hourInput = page.getByRole('spinbutton', { name: 'hour' }).nth(1);
      const minuteInput = page.getByRole('spinbutton', { name: 'minute' }).nth(1);
      const secondInput = page.getByRole('spinbutton', { name: 'second' }).nth(1);

      await act(async () => {
        await userEvent.fill(dayInput, '15');

        await userEvent.fill(monthInput, '2');

        await userEvent.fill(yearInput, '2018');

        await userEvent.fill(hourInput, '12');

        await userEvent.fill(minuteInput, '30');

        await userEvent.fill(secondInput, '45');
      });

      await vi.waitFor(() => {
        expect(onChange).toHaveBeenCalledWith([null, nextValueTo]);
      });
    });

    it('calls onChange properly given single initial value', async () => {
      const onChange = vi.fn();
      const value = new Date(2018, 0, 1);

      await render(
        <DateTimeRangePicker
          {...defaultProps}
          format="M/d/y H:m:s"
          maxDetail="second"
          onChange={onChange}
          openWidgetsOnFocus={false}
          value={value}
        />,
      );

      const nextValueTo = new Date(2018, 1, 15, 12, 30, 45);

      const monthInput = page.getByRole('spinbutton', { name: 'month' }).nth(1);
      const dayInput = page.getByRole('spinbutton', { name: 'day' }).nth(1);
      const yearInput = page.getByRole('spinbutton', { name: 'year' }).nth(1);
      const hourInput = page.getByRole('spinbutton', { name: 'hour' }).nth(1);
      const minuteInput = page.getByRole('spinbutton', { name: 'minute' }).nth(1);
      const secondInput = page.getByRole('spinbutton', { name: 'second' }).nth(1);

      await act(async () => {
        await userEvent.fill(dayInput, '15');

        await userEvent.fill(monthInput, '2');

        await userEvent.fill(yearInput, '2018');

        await userEvent.fill(hourInput, '12');

        await userEvent.fill(minuteInput, '30');

        await userEvent.fill(secondInput, '45');
      });

      await vi.waitFor(() => {
        expect(onChange).toHaveBeenCalledWith([value, nextValueTo]);
      });
    });

    it('calls onChange properly given initial value as an array', async () => {
      const onChange = vi.fn();
      const valueFrom = new Date(2018, 0, 1);
      const valueTo = new Date(2018, 6, 1);
      const value = [valueFrom, valueTo] as [Date, Date];

      await render(
        <DateTimeRangePicker
          {...defaultProps}
          format="M/d/y H:m:s"
          maxDetail="second"
          onChange={onChange}
          openWidgetsOnFocus={false}
          value={value}
        />,
      );

      const nextValueTo = new Date(2018, 1, 15, 12, 30, 45);

      const monthInput = page.getByRole('spinbutton', { name: 'month' }).nth(1);
      const dayInput = page.getByRole('spinbutton', { name: 'day' }).nth(1);
      const yearInput = page.getByRole('spinbutton', { name: 'year' }).nth(1);
      const hourInput = page.getByRole('spinbutton', { name: 'hour' }).nth(1);
      const minuteInput = page.getByRole('spinbutton', { name: 'minute' }).nth(1);
      const secondInput = page.getByRole('spinbutton', { name: 'second' }).nth(1);

      await act(async () => {
        await userEvent.fill(dayInput, '15');

        await userEvent.fill(monthInput, '2');

        await userEvent.fill(yearInput, '2018');

        await userEvent.fill(hourInput, '12');

        await userEvent.fill(minuteInput, '30');

        await userEvent.fill(secondInput, '45');
      });

      await vi.waitFor(() => {
        expect(onChange).toHaveBeenCalledWith([valueFrom, nextValueTo]);
      });
    });
  });

  it('calls onClick callback when clicked a page (sample of mouse events family)', async () => {
    const onClick = vi.fn();

    const { container } = await render(<DateTimeRangePicker {...defaultProps} onClick={onClick} />);

    const wrapper = container.firstElementChild as HTMLDivElement;
    await userEvent.click(wrapper);

    expect(onClick).toHaveBeenCalled();
  });

  it('calls onTouchStart callback when touched a page (sample of touch events family)', async () => {
    const onTouchStart = vi.fn();

    const { container } = await render(
      <DateTimeRangePicker {...defaultProps} onTouchStart={onTouchStart} />,
    );

    const wrapper = container.firstElementChild as HTMLDivElement;

    triggerTouchStart(wrapper);

    expect(onTouchStart).toHaveBeenCalled();
  });
});
