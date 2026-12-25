// Logins and password resets against a real Postgres, through the real routes.
// See src/test/db.ts for how to run it.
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

interface Sent {
  to: string;
  subject: string;
  data: { resetUrl: string };
}
const sendEmail = vi.fn(async (_: Sent) => {
  /* not sent in tests */
});
vi.mock('../lib/email', () => ({ sendEmail }));

const SCHEMA = 'test_auth';
const OLD = randomUUID();
const NEW = randomUUID();

let db: Client;
let server: Server;
let prisma: typeof import('../lib/prisma').prisma;
let auth: typeof import('../lib/auth');

// Each test comes from its own address, so limits don't carry over
let visitor = 0;
const post = async (path: string, body: object, from = `10.0.0.${visitor}`) => {
  const { port } = server.address() as AddressInfo;
  const res = await fetch(`http://127.0.0.1:${port}/api/auth${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': from },
    body: JSON.stringify(body),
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
  auth = await import('../lib/auth');
  const { default: routes } = await import('../modules/auth/routes');
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json());
  app.use('/api/auth', routes);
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

let email: string;
let id: string;
beforeEach(async () => {
  visitor++;
  sendEmail.mockClear();
  email = `bat${visitor}@example.com`;
  const res = await post('/register', { name: 'Bat', email, password: OLD });
  id = res.body.id;
});

const login = (password: string) => post('/login', { email, password });

// Asks for a reset and returns the token from the emailed link
const resetToken = async (): Promise<string> => {
  const before = sendEmail.mock.calls.length;
  expect((await post('/forgot-password', { email })).status).toBe(200);
  await vi.waitFor(() => expect(sendEmail.mock.calls.length).toBe(before + 1));
  return sendEmail.mock.calls[before][0].data.resetUrl.split('#')[1];
};

describe('logins', () => {
  it('ignore capitals in the email', async () => {
    const typed = email.toUpperCase();
    const again = { name: 'Bat', email: typed, password: OLD };
    expect((await post('/register', again)).status).toBe(400);
    expect((await post('/login', { email: typed, password: OLD })).status).toBe(
      200
    );
  });

  it('follow the account: its role now, and nothing once deleted', async () => {
    await prisma.user.update({ where: { id }, data: { role: 'Admin' } });
    const { token } = (await login(OLD)).body;
    expect((await auth.verifyToken(token))?.role).toBe('Admin');
    await prisma.user.update({ where: { id }, data: { role: 'User' } });
    expect((await auth.verifyToken(token))?.role).toBe('User');
    await prisma.user.delete({ where: { id } });
    expect(await auth.verifyToken(token)).toBeNull();
  });

  it('limit wrong passwords per visitor, not for everyone', async () => {
    for (let i = 0; i < 10; i++)
      expect((await login('wrong')).status).toBe(401);
    expect((await login(OLD)).status).toBe(429);
    const elsewhere = await post(
      '/login',
      { email, password: OLD },
      '10.0.1.1'
    );
    expect(elsewhere.status).toBe(200);
  });

  it('do not count successful ones', async () => {
    for (let i = 0; i < 12; i++) expect((await login(OLD)).status).toBe(200);
  });

  it('limit guesses at one account from many addresses', async () => {
    const guess = (i: number) =>
      post('/login', { email, password: 'wrong' }, `10.0.2.${i}`);
    for (let i = 0; i < 30; i++) expect((await guess(i)).status).toBe(401);
    expect((await guess(30)).status).toBe(429);
  });
});

describe('password reset', () => {
  it('sets the new password and ends every earlier login', async () => {
    const { token: stolen } = (await login(OLD)).body;
    const token = await resetToken();
    const res = await post('/reset-password', { token, password: NEW });
    expect(res.status).toBe(200);
    expect((await login(OLD)).status).toBe(401);
    expect((await login(NEW)).status).toBe(200);
    expect(await auth.verifyToken(stolen)).toBeNull();
  });

  it('works once, even when used twice at the same time', async () => {
    const token = await resetToken();
    const use = () => post('/reset-password', { token, password: NEW });
    const both = await Promise.all([use(), use()]);
    expect(both.map((r) => r.status).sort()).toEqual([200, 400]);
    expect((await use()).status).toBe(400);
  });

  it('refuses links that are old, replaced or made up', async () => {
    const use = async (token: string) =>
      (await post('/reset-password', { token, password: NEW })).status;
    const first = await resetToken();
    const second = await resetToken();
    expect(await use(first)).toBe(400);
    expect(await use('made-up')).toBe(400);
    await prisma.passwordReset.updateMany({
      where: { userId: id },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });
    expect(await use(second)).toBe(400);
    expect((await login(OLD)).status).toBe(200);
  });

  it('keeps only a hash of the token', async () => {
    const token = await resetToken();
    const saved = await prisma.passwordReset.findFirstOrThrow({
      where: { userId: id },
    });
    expect(JSON.stringify(saved)).not.toContain(token);
  });

  it('answers the same for an unknown email and limits emails', async () => {
    const ask = (to: string) => post('/forgot-password', { email: to });
    const known = await ask(email);
    const unknown = await ask(`nobody${visitor}@example.com`);
    expect(unknown).toEqual(known);
    await vi.waitFor(() => expect(sendEmail).toHaveBeenCalledTimes(1));
    await ask(email);
    await ask(email);
    expect((await ask(email)).status).toBe(429);
  });
});
