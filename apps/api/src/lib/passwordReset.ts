import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcrypt';
import { config } from '../config';
import { sendEmail } from './email';
import { EMAIL_TEXTS } from './emailTexts';
import { prisma } from './prisma';

export const RESET_MINUTES = 60;

const hash = (token: string) =>
  createHash('sha256').update(token).digest('hex');

// Emails a link to choose a new password, if there is such an account. A new
// link replaces the earlier one.
export const requestPasswordReset = async (email: string): Promise<void> => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return;

  const token = randomBytes(32).toString('base64url');
  await prisma.$transaction([
    prisma.passwordReset.deleteMany({ where: { userId: user.id } }),
    prisma.passwordReset.create({
      data: {
        userId: user.id,
        tokenHash: hash(token),
        expiresAt: new Date(Date.now() + RESET_MINUTES * 60 * 1000),
      },
    }),
  ]);

  const t = EMAIL_TEXTS[user.lang];
  const text = t.passwordReset(RESET_MINUTES);
  await sendEmail({
    to: user.email,
    subject: text.subject,
    template: 'password-reset',
    data: {
      ...text,
      lang: user.lang,
      greeting: t.greeting(user.name),
      // After a #, so the token never reaches a server log
      resetUrl: `${config.siteUrl}/reset-password#${token}`,
    },
  });
};

// Sets the new password and ends every login of the account. Returns false if
// the link was already used, replaced or is too old.
export const resetPassword = async (
  token: string,
  password: string
): Promise<boolean> => {
  const where = { tokenHash: hash(token), expiresAt: { gt: new Date() } };
  const reset = await prisma.passwordReset.findFirst({ where });
  if (!reset) return false;

  const hashed = await bcrypt.hash(password, config.auth.bcryptRounds);
  return prisma.$transaction(async (tx) => {
    // Deleting it claims it, so one link can't be used twice at once
    const claimed = await tx.passwordReset.deleteMany({ where });
    if (claimed.count === 0) return false;
    await tx.user.update({
      where: { id: reset.userId },
      data: { password: hashed, tokenVersion: { increment: 1 } },
    });
    return true;
  });
};
