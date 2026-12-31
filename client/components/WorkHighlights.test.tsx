// @vitest-environment jsdom
import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import WorkHighlights from './WorkHighlights';

afterEach(cleanup);

describe('WorkHighlights', () => {
  it('asks the chat about a highlight and keeps the result as a heading', () => {
    const onAsk = vi.fn();
    render(createElement(WorkHighlights, { onAsk }));

    fireEvent.click(screen.getByRole('button', { name: 'Ask about: 81% shorter navigation wait' }));

    expect(onAsk).toHaveBeenCalledWith('How did Laura cut navigation wait in the 3D viewer by 81%?');
    expect(screen.getByRole('heading', { name: /81% shorter navigation wait/ })).toBeTruthy();
  });

  it('does not ask while the chat cannot send', () => {
    const onAsk = vi.fn();
    render(createElement(WorkHighlights, { onAsk, disabled: true }));

    fireEvent.click(screen.getByRole('button', { name: 'Ask about: 0→1 marketplace' }));

    expect(onAsk).not.toHaveBeenCalled();
  });
});
