import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { StatisticsChart } from './StatisticsChart';

describe('StatisticsChart', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

  it('shows daily category totals and completion status, and filters categories and dates', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(new Date(2026, 11, 30, 12));
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => [
      { date: '2026-12-29', category: 'nappali', productName: 'Krém', price: 1000, completed: true },
      { date: '2026-12-29', category: 'smink', productName: 'Rúzs', price: 500, completed: false },
    ] });
    vi.stubGlobal('fetch', fetchMock);
    render(<StatisticsChart />);
    expect(await screen.findByText('2026-12-29')).toBeInTheDocument();
    expect(screen.getByLabelText(/Krém.*Teljesítve/s)).toBeInTheDocument();
    expect(screen.getByLabelText(/Rúzs.*Kihagyva/s)).toBeInTheDocument();
    expect(document.querySelector('.statistics-total')).toHaveTextContent(`${new Intl.NumberFormat('hu-HU').format(1500)} Ft`);
    fireEvent.click(screen.getByLabelText('Mai smink'));
    expect(screen.queryByLabelText(/Rúzs.*Kihagyva/s)).not.toBeInTheDocument();
    expect(document.querySelector('.statistics-total')).toHaveTextContent(`${new Intl.NumberFormat('hu-HU').format(1000)} Ft`);
    fireEvent.click(screen.getByRole('button', { name: 'Összes' }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(fetchMock.mock.calls[0][0]).toContain('from=2026-11-30');
    expect(fetchMock.mock.calls[1][0]).toContain('to=2026-12-29');
    expect(fetchMock.mock.calls[1][0]).not.toContain('from=');
  });
});
