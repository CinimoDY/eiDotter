import React, { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ThemePicker } from './ThemePicker';
import { deviceIsLight, onDeviceLightChange, resolveDisplayTheme } from '../../../utils/displayTheme';

const choices = [
  { value: 'system', label: 'System', themes: ['dos-86', 'dos-86-light'] },
  { value: 'dark', label: 'Dark', themes: ['dos-86'] },
  { value: 'light', label: 'Light', themes: ['dos-86-light'] },
];

const meta = {
  id: 'components-themepicker',
  title: 'Selection and input/ThemePicker',
  component: ThemePicker,
  tags: ['autodocs'],
  parameters: {
    noOverflowAt: [320],
    docs: {
      description: {
        component:
          'Pictures of the themes, to choose one on a settings page. The header keeps the DisplayMenu.\n\n' +
          '**System.** The site starts from the setting of the device: `deviceIsLight()` reads it, `onDeviceLightChange()` follows it. Store the word "system", not the theme it led to.\n\n' +
          'The pictures use the real colours, so import the stylesheet of every theme you offer.',
      },
    },
  },
  args: { choices, defaultValue: 'system' },
} satisfies Meta<typeof ThemePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** With "System", change the setting of your device: the line follows. */
export const FollowsTheDevice: Story = {
  render: function Settings() {
    const [choice, setChoice] = useState('system');
    const [deviceLight, setDeviceLight] = useState(false);
    useEffect(() => {
      setDeviceLight(deviceIsLight());
      return onDeviceLightChange(setDeviceLight);
    }, []);
    const light = choice === 'system' ? deviceLight : choice === 'light';
    return (
      <>
        <ThemePicker choices={choices} value={choice} onChange={setChoice} />
        <p style={{ marginTop: 16 }}>The page shows: {resolveDisplayTheme({ dos: true, light })}</p>
      </>
    );
  },
};

export const ManyThemes: Story = {
  args: {
    choices: [...choices, ...['pure-amber', 'amber-paper', 'cga-amber', 'cga-mode4-p1', 'light'].map((theme) => ({ value: theme, label: theme, themes: [theme] }))],
    defaultValue: 'dark',
  },
};
