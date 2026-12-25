import { z } from 'zod';
import { Language } from '../../generated/prisma/enums';
import { MAX_BOTTLES_PER_ORDER } from './preorders';

// Input rules for everything users and admins send us. Each schema both
// checks and cleans (trims) the data, so handlers use the parsed result.

const name = z
  .string({ error: 'Name is required' })
  .trim()
  .min(2, { error: 'Name must be at least 2 characters' })
  .max(100, { error: 'Name is too long' });
// Saved in lower case, so Bat@x.mn and bat@x.mn are one account
const email = z
  .string({ error: 'Invalid email address' })
  .trim()
  .toLowerCase()
  .pipe(
    z
      .email({ error: 'Invalid email address' })
      .max(254, { error: 'Email is too long' })
  );
const password = z
  .string({ error: 'Password is required' })
  .min(8, { error: 'Password must be at least 8 characters' })
  .max(128, { error: 'Password is too long' });

// A missing or unknown language never blocks signing up or in
const optionalLang = z.enum(Language).optional().catch(undefined);

export const registerSchema = z.object({
  name,
  email,
  password,
  lang: optionalLang,
});

export const languageSchema = z.object({
  lang: z.enum(Language, { error: 'Unknown language' }),
});

export const loginSchema = z.object({
  email: z
    .string({ error: 'Email is required' })
    .trim()
    .toLowerCase()
    .min(1, { error: 'Email and password are required' }),
  password: z.string({ error: 'Password is required' }).min(1, {
    error: 'Email and password are required',
  }),
  lang: optionalLang,
});

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z.object({
  token: z
    .string({ error: 'This link is no longer valid. Ask for a new one.' })
    .max(100, { error: 'This link is no longer valid. Ask for a new one.' }),
  password,
});

// Passwords change only through an emailed link, so a stolen login can't be
// used to take the account over
export const userUpdateSchema = z
  .object({ name })
  .partial()
  .refine((u) => Object.values(u).some((v) => v !== undefined), {
    error: 'No fields to update',
  });

// Where to deliver an order. Phone numbers are Mongolian: 8 digits, written
// with or without +976, spaces or dashes, and stored as just the 8 digits.
export const deliverySchema = z.object(
  {
    phone: z
      .string({ error: 'Phone number is required' })
      .transform((p) => p.replace(/[\s\-()]/g, '').replace(/^\+?976/, ''))
      .pipe(
        z.string().regex(/^\d{8}$/, { error: 'Enter an 8-digit phone number' })
      ),
    address: z
      .string({ error: 'Delivery address is required' })
      .trim()
      .min(10, { error: 'Enter the full delivery address' })
      .max(500, { error: 'Delivery address is too long' }),
    note: z
      .string()
      .trim()
      .max(300, { error: 'Delivery note is too long' })
      .optional()
      .transform((n) => n || undefined),
  },
  { error: 'Delivery details are required' }
);

// Pre-ordering full bottles: one listing id per bottle, repeated for
// quantity, and where to deliver them
export const createPreorderSchema = z.object({
  listingIds: z
    .array(z.string().min(1), { error: 'No bottles chosen' })
    .min(1, { error: 'No bottles chosen' })
    .max(MAX_BOTTLES_PER_ORDER, {
      error: `You can pre-order at most ${MAX_BOTTLES_PER_ORDER} bottles at once`,
    }),
  delivery: deliverySchema,
});

// Signing up for monthly boxes
export const subscribeSchema = z.object({
  plan: z.enum(['base', 'premium'], { error: 'Choose a plan' }),
  forWhom: z.enum(['him', 'her'], {
    error: 'Choose who the boxes are for',
  }),
  delivery: deliverySchema,
});

// The descriptive fields of a listing (ml and price are checked in listings)
export const listingDetailsSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { error: 'Title is required' })
    .max(200, { error: 'Title is too long' }),
  picture: z.url({ error: 'Picture must be a URL' }),
  vibe: z
    .array(z.string().trim().min(1).max(40))
    .max(20, { error: 'At most 20 notes' }),
});

// Runs a schema and returns the cleaned data, or the first error message.
// Check `ok` to narrow: if (!body.ok) return …body.error; then use body.data.
export const validate = <T>(
  schema: z.ZodType<T>,
  input: unknown
):
  | { ok: true; data: T; error?: undefined }
  | { ok: false; data?: undefined; error: string } => {
  const result = schema.safeParse(input);
  return result.success
    ? { ok: true, data: result.data }
    : {
        ok: false,
        error: result.error.issues[0]?.message ?? 'Invalid input',
      };
};

export const validateRegistration = (input: unknown): string | null =>
  validate(registerSchema, input).error ?? null;

export const validateUserUpdate = (input: unknown): string | null =>
  validate(userUpdateSchema, input).error ?? null;
