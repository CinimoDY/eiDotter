'use client';

import React from 'react';
import { Label as AriaLabel, Radio as AriaRadio, RadioGroup as AriaRadioGroup } from 'react-aria-components';
import { cn } from '../../../utils/cn';
import './ThemePicker.css';

export interface ThemeChoice {
  /** What the site stores: "system", "dark", "light". */
  value: string;
  /** What the person reads: "System", "Dark". */
  label: string;
  /** Theme names for the picture. "System" gives two, dark and light, and the picture shows half of each. */
  themes: string[];
}

export interface ThemePickerProps {
  choices: ThemeChoice[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Heading above the pictures. Default `'Theme'`. */
  label?: string;
  className?: string;
}

/**
 * Pictures of the themes, to choose one on a settings page. Each picture is
 * drawn with the theme's own colours, so the theme's stylesheet has to be on
 * the page. The header keeps the DisplayMenu.
 */
export const ThemePicker: React.FC<ThemePickerProps> = ({
  choices, value, defaultValue, onChange, label = 'Theme', className,
}) => (
  <AriaRadioGroup
    value={value}
    defaultValue={defaultValue}
    onChange={onChange}
    orientation="horizontal"
    className={cn('eidotter-theme-picker', className)}
  >
    <AriaLabel className="eidotter-theme-picker__label">{label}</AriaLabel>
    <div className="eidotter-theme-picker__choices">
      {choices.map((choice) => (
        <AriaRadio key={choice.value} value={choice.value} className="eidotter-theme-picker__choice">
          {({ isSelected }) => (
            <>
              <span className="eidotter-theme-picker__picture" aria-hidden="true">
                {choice.themes.map((theme) => (
                  <span key={theme} data-theme={theme} className="eidotter-theme-picker__screen">
                    <span className="eidotter-theme-picker__window">
                      <span className="eidotter-theme-picker__strip" />
                      <span className="eidotter-theme-picker__line" />
                      <span className="eidotter-theme-picker__line eidotter-theme-picker__line--short" />
                      <span className="eidotter-theme-picker__button" />
                    </span>
                  </span>
                ))}
              </span>
              <span className="eidotter-theme-picker__name">
                <span className="eidotter-theme-picker__mark" aria-hidden="true">{isSelected ? '(•)' : '( )'}</span>
                {choice.label}
              </span>
            </>
          )}
        </AriaRadio>
      ))}
    </div>
  </AriaRadioGroup>
);

ThemePicker.displayName = 'ThemePicker';
