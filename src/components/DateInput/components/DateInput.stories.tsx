import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { I18nProvider } from 'react-aria-components';
import { componentRegistry } from '@/components/registry';
import { Button } from '../../Button';
import { DateInput } from './DateInput';

const column: React.CSSProperties = { display: 'grid', gap: 'var(--spacing-6, 24px)', width: '100%', maxWidth: '22rem' };

/** Weekends are unavailable in the delivery stories. */
const isWeekend = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`).getUTCDay();
  return d === 0 || d === 6;
};

function Controlled() {
  const [value, setValue] = useState<string | null>('2028-04-16');
  return (
    <div style={column}>
      <DateInput label="Valid from" value={value} onChange={setValue} description="First day the price applies." />
      <p className="story-note">
        value: <code>{value === null ? 'null' : `'${value}'`}</code>
      </p>
    </div>
  );
}

const meta = {
  id: 'components-dateinput',
  title: 'Selection and input/DateInput',
  component: DateInput,
  tags: ['autodocs'],
  parameters: {
    projectMeta: componentRegistry['DateInput'],
    noOverflowAt: [320, 390],
    docs: {
      description: {
        component:
          'One date in a form field: typed by segments in the locale\'s order, or chosen in a calendar ' +
          'popover from the button at the end of the field. Built on React Aria `DatePicker`. The value is an ' +
          'ISO date string (`YYYY-MM-DD`): `value` / `defaultValue` / `onChange(value | null)`, `minValue`, ' +
          '`maxValue`, `isDateUnavailable(iso)`; `name` submits the ISO string. Choosing a day commits it and ' +
          'closes the calendar (no Cancel / Apply). Arrow keys step the focused segment; Alt+ArrowDown in the ' +
          'field opens the calendar. Wrap the app in React Aria `I18nProvider` for the locale (de-DE shows ' +
          '16.04.2028 and starts the week on Monday). `labels` translates the three button names. No time, ' +
          'no range in this version.',
      },
    },
  },
  args: {
    label: 'Valid from',
  },
  argTypes: {
    variant: { control: 'select', options: ['default', 'error'] },
    disabled: { control: 'boolean' },
    isRequired: { control: 'boolean' },
    firstDayOfWeek: { control: 'select', options: [undefined, 'sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] },
  },
  decorators: [
    (Story) => (
      <div style={column}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DateInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { description: 'First day the price applies.' },
};

export const WithValue: Story = {
  name: 'With a value',
  args: { defaultValue: '2028-04-16', description: 'First day the price applies.' },
};

export const ControlledValue: Story = {
  name: 'Controlled',
  render: () => <Controlled />,
};

export const ErrorState: Story = {
  name: 'Error',
  args: {
    defaultValue: '2028-04-16',
    variant: 'error',
    errorMessage: 'The date must be after the order date.',
    description: 'First day the price applies.',
  },
};

export const Disabled: Story = {
  args: { defaultValue: '2028-04-16', disabled: true, description: 'Set by the price list.' },
};

export const Required: Story = {
  args: { isRequired: true, label: 'Delivery date', description: 'Required.' },
};

export const MinMaxAndUnavailable: Story = {
  name: 'Range limits and unavailable days',
  args: {
    label: 'Delivery date',
    defaultValue: '2028-04-18',
    minValue: '2028-04-10',
    maxValue: '2028-04-28',
    isDateUnavailable: isWeekend,
    description: 'Weekdays from 10 to 28 April 2028. Open the calendar: earlier and later days are dimmed, weekends struck through.',
  },
};

export const German: Story = {
  name: 'German (de-DE)',
  render: () => (
    <I18nProvider locale="de-DE">
      <div style={column}>
        <DateInput
          label="Gültig ab"
          defaultValue="2028-04-16"
          description="Erster Tag, an dem der Preis gilt."
          labels={{ openCalendar: 'Kalender öffnen', previousMonth: 'Vormonat', nextMonth: 'Nächster Monat' }}
        />
        <DateInput
          label="Liefertermin"
          variant="error"
          errorMessage="Bitte ein Datum wählen."
          labels={{ openCalendar: 'Kalender öffnen', previousMonth: 'Vormonat', nextMonth: 'Nächster Monat' }}
        />
      </div>
    </I18nProvider>
  ),
};

export const EnglishUS: Story = {
  name: 'English (en-US), week from Monday',
  render: () => (
    <I18nProvider locale="en-US">
      <div style={column}>
        <DateInput label="Valid from" defaultValue="2028-04-16" description="Locale order: month, day, year." />
        <DateInput label="Delivery date" defaultValue="2028-04-16" firstDayOfWeek="mon" description="firstDayOfWeek=&quot;mon&quot;" />
      </div>
    </I18nProvider>
  ),
};

export const InAForm: Story = {
  name: 'In a form (name submits the ISO date)',
  render: () => {
    function FormDemo() {
      const [submitted, setSubmitted] = useState<string>('');
      return (
        <form
          style={column}
          onSubmit={(e) => {
            e.preventDefault();
            setSubmitted(String(new FormData(e.currentTarget).get('validFrom')));
          }}
        >
          <DateInput label="Valid from" name="validFrom" defaultValue="2028-04-16" />
          <div>
            <Button type="submit" variant="secondary">
              Submit
            </Button>
          </div>
          <p className="story-note">
            validFrom: <code>{submitted || '(not submitted)'}</code>
          </p>
        </form>
      );
    }
    return <FormDemo />;
  },
};

export const Narrow390: Story = {
  name: 'Narrow: 390px container',
  tags: ['!autodocs'],
  decorators: [
    (Story) => (
      <div style={{ width: '100%', maxWidth: 390 }}>
        <Story />
      </div>
    ),
  ],
  args: { defaultValue: '2028-04-16', description: 'First day the price applies.' },
};

export const Narrow320: Story = {
  name: 'Narrow: 320px container',
  tags: ['!autodocs'],
  decorators: [
    (Story) => (
      <div style={{ width: '100%', maxWidth: 320 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    defaultValue: '2028-04-16',
    variant: 'error',
    errorMessage: 'The date must be after the order date.',
  },
};
