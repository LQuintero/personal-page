// @vitest-environment jsdom
import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ChatBar, { renderMessageContent } from './ChatBar';
import { useChatBar } from '@/client/hooks/useChatBar';

const track = vi.hoisted(() => vi.fn());
vi.mock('@vercel/analytics', () => ({ track }));

// The home page owns the chat state and passes it in.
function ChatBarWithState() {
  return createElement(ChatBar, { chat: useChatBar() });
}

afterEach(() => {
  track.mockReset();
  cleanup();
  vi.unstubAllGlobals();
});

describe('renderMessageContent', () => {
  it('links only the exact contact page', () => {
    render(
      createElement(
        'div',
        null,
        renderMessageContent(
          'Ask [here](/contact). Not [this](//example.com) or [that](/contact/extra).',
          false
        )
      )
    );

    const link = screen.getByRole('link', { name: 'here' });
    expect(link.getAttribute('href')).toBe('/contact');
    expect(screen.queryByRole('link', { name: 'this' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'that' })).toBeNull();
    expect(screen.getByText(/\/\/example\.com/)).toBeTruthy();
    expect(screen.getByText(/\/contact\/extra/)).toBeTruthy();
  });
});

describe('ChatBar composer', () => {
  it('collapses on one Escape from a reply and restores focus without reopening', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true, reply: 'Ask Laura [here](/contact).' }),
    }));
    Element.prototype.scrollTo = vi.fn();
    render(createElement(ChatBarWithState));

    const box = screen.getByRole('textbox');
    fireEvent.change(box, { target: { value: 'Tell me more' } });
    fireEvent.keyDown(box, { key: 'Enter' });
    const link = await screen.findByRole('link', { name: 'here' });
    link.focus();
    fireEvent.keyDown(link, { key: 'Escape' });

    expect(document.activeElement).toBe(box);
    expect(box.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('log')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Show conversation' }));
    expect(screen.getByRole('link', { name: 'here' })).toBeTruthy();
  });

  it('prefills a job-fit question and keeps the pasted line breaks', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true, reply: 'Strong match on product work.' }),
    });
    vi.stubGlobal('fetch', fetchMock);
    Element.prototype.scrollTo = vi.fn();
    render(createElement(ChatBarWithState));

    fireEvent.click(screen.getByRole('button', { name: 'Paste a job description' }));
    const box = screen.getByRole('textbox') as HTMLTextAreaElement;
    expect(document.activeElement).toBe(box);
    expect(fetchMock).not.toHaveBeenCalled();

    fireEvent.change(box, { target: { value: `${box.value}Staff Engineer\nMust know React` } });
    fireEvent.keyDown(box, { key: 'Enter', shiftKey: true });
    expect(fetchMock).not.toHaveBeenCalled();

    fireEvent.keyDown(box, { key: 'Enter' });
    await screen.findByText('Strong match on product work.');
    const link = screen.getByRole('link', { name: 'Get in touch' });
    link.addEventListener('click', (event) => event.preventDefault());
    fireEvent.click(link);
    fireEvent.click(link);
    expect(track.mock.calls).toEqual([['Job fit submitted'], ['Job fit contact clicked']]);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).messages[0].content).toBe(
      'How does Laura fit this role?\n\nStaff Engineer\nMust know React'
    );
  });
});
