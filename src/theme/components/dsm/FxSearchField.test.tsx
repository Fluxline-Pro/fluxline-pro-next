import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import FxSearchField, { type FxSearchFieldProps } from './FxSearchField';

/** A controlled wrapper, as a page would use it. */
function Harness(props: Partial<FxSearchFieldProps> & { initial?: string }) {
  const { initial = '', ...rest } = props;
  const [value, setValue] = React.useState(initial);
  return (
    <FxSearchField
      value={value}
      onChange={setValue}
      label='Search the Fluxline ecosystem'
      placeholder='Search…'
      submitLabel='Search'
      clearLabel='Clear search'
      {...rest}
    />
  );
}

describe('FxSearchField', () => {
  it('is a labelled search landmark with a search box and submit button', () => {
    render(<Harness />);
    expect(screen.getByRole('search')).toBeInTheDocument();
    const box = screen.getByRole('searchbox', {
      name: 'Search the Fluxline ecosystem',
    });
    expect(box).toHaveAttribute('type', 'search');
    expect(box).toHaveAttribute('name', 'q');
    expect(screen.getByRole('button', { name: 'Search' })).toHaveAttribute(
      'type',
      'submit'
    );
  });

  it('reports typing through onChange', async () => {
    const onChange = jest.fn();
    render(
      <FxSearchField
        value=''
        onChange={onChange}
        label='Search'
        submitLabel='Go'
        clearLabel='Clear'
      />
    );
    await userEvent.type(screen.getByRole('searchbox'), 'd');
    expect(onChange).toHaveBeenCalledWith('d');
  });

  it('shows a clear button only when there is text, and clearing refocuses the box', async () => {
    render(<Harness initial='' />);
    expect(
      screen.queryByRole('button', { name: 'Clear search' })
    ).not.toBeInTheDocument();

    const box = screen.getByRole('searchbox');
    await userEvent.type(box, 'drive');
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));

    expect(box).toHaveValue('');
    expect(box).toHaveFocus();
    expect(
      screen.queryByRole('button', { name: 'Clear search' })
    ).not.toBeInTheDocument();
  });

  it('submits the trimmed text on Enter and on the button', async () => {
    const onSubmit = jest.fn();
    render(<Harness initial='  window of choice  ' onSubmit={onSubmit} />);

    await userEvent.type(screen.getByRole('searchbox'), '{Enter}');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSubmit).toHaveBeenNthCalledWith(1, 'window of choice');
    expect(onSubmit).toHaveBeenNthCalledWith(2, 'window of choice');
  });

  it('falls back to a native GET form targeting the results page', () => {
    render(<Harness />);
    const form = screen.getByRole('search');
    expect(form).toHaveAttribute('action', '/search/');
    expect(form).toHaveAttribute('method', 'get');
  });

  it('forwards a ref to the input and can autofocus', () => {
    const ref = React.createRef<HTMLInputElement>();
    render(<Harness inputRef={ref} autoFocus />);
    expect(ref.current).toBe(screen.getByRole('searchbox'));
    expect(ref.current).toHaveFocus();
  });

  it('supports callback refs', () => {
    const ref = jest.fn();
    render(<Harness inputRef={ref} />);
    expect(ref).toHaveBeenCalledWith(screen.getByRole('searchbox'));
  });
});
