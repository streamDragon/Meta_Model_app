// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import server from '../../../server/feedback-core.mjs?raw';
import { rememberScreen } from '../../lib/lastScreen';
import { FeedbackPage, FORM_LINK } from './FeedbackPage';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); sessionStorage.clear(); });
const reply = (ok: boolean, body: unknown) => vi.fn(async (..._args: unknown[]) => ({ ok, json: async () => body }));
const worked = () => screen.getByLabelText('מה עבד?') as HTMLTextAreaElement;
const submit = () => fireEvent.click(screen.getByRole('button', { name: 'שליחת משוב' }));

describe('feedback', () => {
  it('names the screen the person came from and confirms only a real delivery', async () => {
    const fetcher = reply(true, { sent: true });
    vi.stubGlobal('fetch', fetcher);
    rememberScreen('כלים שמורים: שלשות חיות');
    render(<FeedbackPage />);
    fireEvent.change(worked(), { target: { value: 'התמונה עזרה' } });
    submit();
    await screen.findByText('המשוב נשלח. תודה.');
    const sent = JSON.parse((fetcher.mock.calls[0][1] as { body: string }).body);
    expect(sent).toMatchObject({ worked: 'התמונה עזרה', screen: 'כלים שמורים: שלשות חיות' });
  });

  it('keeps the text and offers the Google form when sending fails', async () => {
    vi.stubGlobal('fetch', reply(false, {}));
    render(<FeedbackPage />);
    fireEvent.change(worked(), { target: { value: 'לא לאבד' } });
    submit();
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('לא נשלח'));
    expect(worked().value).toBe('לא לאבד');
    expect(screen.getByRole('link', { name: 'הטופס ב-Google' }).getAttribute('href')).toBe(FORM_LINK);
  });

  it('asks for content before sending', () => {
    const fetcher = reply(true, { sent: true });
    vi.stubGlobal('fetch', fetcher);
    render(<FeedbackPage />);
    submit();
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('links to the same form the server writes to', () => expect(server).toContain(FORM_LINK.replace('/viewform', '')));
});
