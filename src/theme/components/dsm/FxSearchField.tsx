'use client';

import React from 'react';
import FxButton from './FxButton';
import styles from './FxSearchField.module.scss';

export interface FxSearchFieldProps {
  /** Current text (controlled). */
  value: string;
  onChange: (value: string) => void;
  /**
   * Called on Enter or the submit button with the trimmed text. When omitted
   * the form submits natively as `GET <action>?q=…`.
   */
  onSubmit?: (value: string) => void;
  /** Accessible name of the text box (rendered as a visually hidden `<label>`). */
  label: string;
  placeholder?: string;
  submitLabel: string;
  clearLabel: string;
  /**
   * Native form target: with no `onSubmit`, the form submits as a plain
   * `GET <action>?q=…`. Defaults to the results page.
   */
  action?: string;
  autoFocus?: boolean;
  inputRef?: React.Ref<HTMLInputElement>;
  className?: string;
}

/**
 * FxSearchField — the ecosystem search box (DSM).
 *
 * A `role="search"` form with a real (visually hidden) label, a `type="search"`
 * input, a clear button and a submit button. Used on the results page and, in
 * the header panel, by FxNavSearch. Styles: FxSearchField.module.scss.
 */
export default function FxSearchField({
  value,
  onChange,
  onSubmit,
  label,
  placeholder,
  submitLabel,
  clearLabel,
  action = '/search/',
  autoFocus = false,
  inputRef,
  className,
}: FxSearchFieldProps) {
  const inputId = React.useId();
  const localRef = React.useRef<HTMLInputElement>(null);
  // Expose the input to callers (e.g. the header panel focuses it on open).
  React.useImperativeHandle(
    inputRef,
    () => localRef.current as HTMLInputElement,
    []
  );

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    if (!onSubmit) return; // native GET submit
    event.preventDefault();
    onSubmit(value.trim());
  };

  const handleClear = () => {
    onChange('');
    localRef.current?.focus();
  };

  return (
    <form
      role='search'
      action={action}
      method='get'
      onSubmit={handleSubmit}
      className={[styles.form, className].filter(Boolean).join(' ')}
    >
      <label htmlFor={inputId} className={styles.visuallyHidden}>
        {label}
      </label>
      <div className={styles.control}>
        <svg
          className={styles.icon}
          width='18'
          height='18'
          viewBox='0 0 24 24'
          fill='none'
          stroke='currentColor'
          strokeWidth='2'
          strokeLinecap='round'
          aria-hidden='true'
          focusable='false'
        >
          <circle cx='11' cy='11' r='7' />
          <line x1='16.5' y1='16.5' x2='21' y2='21' />
        </svg>
        <input
          ref={localRef}
          id={inputId}
          className={styles.input}
          type='search'
          name='q'
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete='off'
          enterKeyHint='search'
          autoFocus={autoFocus}
        />
        {value && (
          <button
            type='button'
            className={styles.clear}
            onClick={handleClear}
            aria-label={clearLabel}
          >
            <svg
              width='16'
              height='16'
              viewBox='0 0 24 24'
              fill='none'
              stroke='currentColor'
              strokeWidth='2'
              strokeLinecap='round'
              aria-hidden='true'
              focusable='false'
            >
              <line x1='6' y1='6' x2='18' y2='18' />
              <line x1='18' y1='6' x2='6' y2='18' />
            </svg>
          </button>
        )}
      </div>
      <FxButton type='submit' size='md' className={styles.submit}>
        {submitLabel}
      </FxButton>
    </form>
  );
}
