import { beforeEach, describe, expect, it, vi } from 'vitest';

const { post, request } = vi.hoisted(() => ({
  post: vi.fn(),
  request: vi.fn(),
}));
vi.mock('axios', () => ({
  default: {
    create: () => ({ post, request }),
    isAxiosError: (e: { response?: unknown }) => !!e?.response,
  },
}));

let qpay: typeof import('./qpay');
beforeEach(async () => {
  vi.resetModules();
  post.mockReset().mockResolvedValue({
    data: { access_token: 't', expires_in: 86400 },
  });
  request.mockReset();
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  qpay = await import('./qpay');
});

const answers = (data: object) => request.mockResolvedValue({ data });

describe('checkInvoicePaid', () => {
  it('needs the whole amount', async () => {
    answers({ count: 1, paid_amount: 750000 });
    expect(await qpay.checkInvoicePaid('i', 750000)).toBe(true);
    answers({ count: 1, paid_amount: 749999 });
    expect(await qpay.checkInvoicePaid('i', 750000)).toBe(false);
    answers({ count: 0, paid_amount: 0 });
    expect(await qpay.checkInvoicePaid('i', 750000)).toBe(false);
    answers({ count: 0 });
    expect(await qpay.checkInvoicePaid('i', 750000)).toBe(false);
  });
});

describe('the QPay login', () => {
  it('is reused until it runs out, given as seconds or as a date', async () => {
    answers({ count: 0 });
    await qpay.checkInvoicePaid('i', 1);
    await qpay.checkInvoicePaid('i', 1);
    expect(post).toHaveBeenCalledTimes(1);

    vi.useFakeTimers();
    try {
      vi.resetModules();
      qpay = await import('./qpay');
      post.mockClear().mockResolvedValue({
        data: { access_token: 't', expires_in: Date.now() / 1000 + 86400 },
      });
      await qpay.checkInvoicePaid('i', 1);
      vi.advanceTimersByTime(23 * 3600 * 1000);
      await qpay.checkInvoicePaid('i', 1);
      expect(post).toHaveBeenCalledTimes(1);
      vi.advanceTimersByTime(3600 * 1000);
      await qpay.checkInvoicePaid('i', 1);
      expect(post).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it('is renewed once when QPay refuses it', async () => {
    request
      .mockRejectedValueOnce({ response: { status: 401 } })
      .mockResolvedValueOnce({ data: { count: 1, paid_amount: 5 } });
    expect(await qpay.checkInvoicePaid('i', 5)).toBe(true);
    expect(post).toHaveBeenCalledTimes(2);

    request.mockRejectedValue({ response: { status: 401 } });
    await expect(qpay.checkInvoicePaid('i', 5)).rejects.toBeDefined();
  });
});
