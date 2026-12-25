// Paying through the real routes against a real Postgres, with QPay faked. See
// src/test/db.ts for how to run it.
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import type { AddressInfo } from 'net';
import type { Server } from 'http';
import type { Client } from 'pg';
import { randomUUID } from 'crypto';
import express from 'express';
import { applyMigrations, connectToFreshSchema, schemaUrl } from './db';

vi.mock('../lib/email', () => ({ sendEmail: vi.fn(async () => undefined) }));

// Remembers the invoices made and how much was paid on each
const invoices = new Map<string, { amount: number; paid: number }>();
const withdrawn: string[] = [];
// Set to 2 to hold each new invoice back until the other request made one too
let together = 1;
vi.mock('../lib/qpay', () => ({
  createInvoice: async ({ amount }: { amount: number }) => {
    const invoiceId = `q${invoices.size + 1}`;
    invoices.set(invoiceId, { amount, paid: 0 });
    await vi.waitFor(() =>
      expect(invoices.size).toBeGreaterThanOrEqual(together)
    );
    return { invoiceId, qrText: invoiceId, qrImage: invoiceId, urls: [] };
  },
  checkInvoicePaid: async (id: string, amount: number) =>
    (invoices.get(id)?.paid ?? 0) >= amount,
  cancelInvoice: async (id: string) => {
    withdrawn.push(id);
  },
}));

const SCHEMA = 'test_payments';
const delivery = {
  phone: '99112233',
  address: 'Khan-Uul, building 12, apt 34',
};

let db: Client;
let server: Server;
let prisma: typeof import('../lib/prisma').prisma;
let token: string;
let userId: string;

const send = async (path: string, body?: object) => {
  const { port } = server.address() as AddressInfo;
  const res = await fetch(`http://127.0.0.1:${port}/api${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: body && JSON.stringify(body),
  });
  const reply = (await res.json()) as Record<string, string>;
  return { status: res.status, body: reply };
};

beforeAll(async () => {
  db = await connectToFreshSchema(SCHEMA);
  await applyMigrations(db);
  process.env.DATABASE_URL = schemaUrl(SCHEMA);
  process.env.JWT_SECRET = randomUUID();
  ({ prisma } = await import('../lib/prisma'));
  const app = express();
  app.use(express.json());
  app.use(
    '/api/subscriptions',
    (await import('../modules/subscriptions/routes')).default
  );
  app.use(
    '/api/preorders',
    (await import('../modules/preorders/routes')).default
  );
  app.use(
    '/api/payments',
    (await import('../modules/payments/routes')).default
  );
  await new Promise<void>((done) => {
    server = app.listen(0, done);
  });
});

afterAll(async () => {
  await new Promise((done) => server?.close(done));
  await prisma?.$disconnect();
  await db?.query(`DROP SCHEMA IF EXISTS "${SCHEMA}" CASCADE`);
  await db?.end();
});

beforeEach(async () => {
  invoices.clear();
  withdrawn.length = 0;
  together = 1;
  userId = randomUUID();
  const user = await prisma.user.create({
    data: {
      id: userId,
      name: 'Bat',
      email: `${userId}@example.com`,
      password: 'x',
    },
  });
  token = (await import('../lib/auth')).signToken(user);
});

const subscribe = (plan: 'base' | 'premium') =>
  send('/subscriptions', { plan, forWhom: 'him', delivery });
const mine = () =>
  prisma.subscription.findUniqueOrThrow({
    where: { userId },
    include: { invoices: true },
  });

describe('pre-order payments', () => {
  const place = async () => {
    const listing = await prisma.listing.create({
      data: {
        title: 'Asad',
        picture: 'p.jpg',
        bottleMl: 100,
        bottlePrice: 200,
      },
    });
    return send('/preorders', { listingIds: [listing.id], delivery });
  };

  it('count only when paid in full', async () => {
    const { paymentId } = (await place()).body;
    const status = async () =>
      (await prisma.preorder.findFirstOrThrow({ where: { userId } })).status;

    invoices.get('q1')!.paid = 99;
    await send(`/payments/callback?paymentId=${paymentId}`);
    expect(await status()).toBe('awaiting_deposit');

    invoices.get('q1')!.paid = 100;
    await send(`/payments/callback?paymentId=${paymentId}`);
    expect(await status()).toBe('ordering');
  });

  it('keep one QR when Pay is tapped twice, and withdraw the other', async () => {
    const { paymentId } = (await place()).body;
    await prisma.preorderPayment.update({
      where: { id: paymentId },
      data: { qpayInvoiceId: null },
    });
    invoices.clear();
    together = 2;

    const pay = () => send(`/preorders/payments/${paymentId}/pay`, {});
    const [a, b] = await Promise.all([pay(), pay()]);

    const kept = await prisma.preorderPayment.findUniqueOrThrow({
      where: { id: paymentId },
    });
    expect(a.body.qrText).toBe(kept.qpayInvoiceId);
    expect(b.body.qrText).toBe(kept.qpayInvoiceId);
    const spare = [...invoices.keys()].filter((q) => q !== kept.qpayInvoiceId);
    expect(spare).toHaveLength(1);
    expect(withdrawn).toEqual(spare);
  });

  it('are limited to 10 new orders in 15 minutes per login', async () => {
    for (let i = 0; i < 10; i++) expect((await place()).status).toBe(201);
    expect((await place()).status).toBe(429);
  });
});

describe('subscribing', () => {
  it('again after paying and cancelling costs nothing more', async () => {
    const { invoiceId } = (await subscribe('base')).body;
    await send(`/subscriptions/invoices/${invoiceId}/pay`, {});
    invoices.get('q1')!.paid = 99000;
    expect(
      (await send(`/subscriptions/invoices/${invoiceId}/check`)).body.status
    ).toBe('paid');
    await prisma.subscription.update({
      where: { userId },
      data: { status: 'cancelled' },
    });

    const again = await subscribe('base');
    expect(again.status).toBe(201);
    expect(again.body.invoiceId).toBeUndefined();
    const s = await mine();
    expect(s.status).toBe('active');
    expect(s.invoices).toHaveLength(1);
  });

  it('to a waitlist instead leaves nothing to pay', async () => {
    await subscribe('base');
    expect((await mine()).invoices).toHaveLength(1);
    expect((await subscribe('premium')).body.waitlist).toBe(true);
    expect((await mine()).invoices).toHaveLength(0);
  });
});
