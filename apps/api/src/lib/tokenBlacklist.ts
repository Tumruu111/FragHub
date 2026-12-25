import { prisma } from './prisma';
import { logger } from './logger';

export const blacklistToken = async (token: string, expiresAt: Date) => {
  try {
    await prisma.tokenBlacklist.upsert({
      where: { token },
      update: {},
      create: { token, expiresAt },
    });
  } catch (err) {
    logger.error('Failed to blacklist token', err);
  }
};

export const isTokenBlacklisted = async (token: string): Promise<boolean> =>
  !!(await prisma.tokenBlacklist.findUnique({ where: { token } }));

export const purgeExpiredTokens = async () => {
  try {
    const expired = { where: { expiresAt: { lt: new Date() } } };
    const { count } = await prisma.tokenBlacklist.deleteMany(expired);
    await prisma.passwordReset.deleteMany(expired);
    if (count > 0) logger.info('Purged expired tokens', { count });
  } catch (err) {
    logger.error('Failed to purge expired tokens', err);
  }
};
