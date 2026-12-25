import type { Request } from 'express';
import rateLimit from 'express-rate-limit';

const QUARTER_HOUR = 15 * 60 * 1000;
const tooManyLogins = {
  message: 'Too many login attempts. Please try again in 15 minutes.',
};
const tooManyRequests = {
  message: 'Too many requests. Please slow down.',
};

// The account a request is about, whether or not it exists
const byEmail = (req: Request) =>
  String(req.body?.email ?? '')
    .trim()
    .toLowerCase()
    .slice(0, 254);

// Wrong passwords per visitor. Successful logins don't count, because many
// phones on one mobile network can share an address.
export const loginLimiter = rateLimit({
  windowMs: QUARTER_HOUR,
  max: 10,
  skipSuccessfulRequests: true,
  message: tooManyLogins,
  standardHeaders: true,
  legacyHeaders: false,
});

// Wrong passwords per account, for guesses spread over many addresses
export const accountLimiter = rateLimit({
  windowMs: QUARTER_HOUR,
  max: 30,
  skipSuccessfulRequests: true,
  keyGenerator: byEmail,
  message: tooManyLogins,
  standardHeaders: true,
  legacyHeaders: false,
});

// Sign-ups and password reset requests per visitor
export const signupLimiter = rateLimit({
  windowMs: QUARTER_HOUR,
  max: 20,
  message: tooManyRequests,
  standardHeaders: true,
  legacyHeaders: false,
});

// Password reset emails per address, so nobody's inbox gets flooded
export const resetEmailLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3,
  keyGenerator: byEmail,
  message: tooManyRequests,
  standardHeaders: true,
  legacyHeaders: false,
});

export const graphqlLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  message: { message: 'Too many requests. Please slow down.' },
  standardHeaders: true,
  legacyHeaders: false,
});

export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
});

// New orders and sign-ups per login, so one account can't fill the order list
// or have QPay make endless invoices. Without a login they are refused anyway.
export const orderLimiter = rateLimit({
  windowMs: QUARTER_HOUR,
  max: 10,
  keyGenerator: (req) => req.headers.authorization ?? 'none',
  message: tooManyRequests,
  standardHeaders: true,
  legacyHeaders: false,
});
