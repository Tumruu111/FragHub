import type { Request } from 'express';
import jwt from 'jsonwebtoken';
import { Role } from '../../generated/prisma/enums';
import { config } from '../config';
import { logger } from './logger';
import { prisma } from './prisma';
import { isTokenBlacklisted } from './tokenBlacklist';

export interface JwtPayload {
  id: string;
  role: Role;
  exp?: number;
}

export const getBearerToken = (req: Request): string | null => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return null;
  return header.slice('Bearer '.length) || null;
};

// `v` is the account's tokenVersion at login. The role is there for the
// frontend to read; the API goes by the database.
export const signToken = (user: {
  id: string;
  role: Role;
  tokenVersion: number;
}): string =>
  jwt.sign(
    { id: user.id, role: user.role, v: user.tokenVersion },
    config.auth.jwtSecret,
    { expiresIn: config.auth.jwtExpiresIn }
  );

// Who a token belongs to right now, or null. The account is looked up every
// time, so deleting it, changing its role or changing its password takes
// effect at once instead of when the token runs out.
export const verifyToken = async (
  token: string
): Promise<JwtPayload | null> => {
  let payload: { id?: unknown; v?: unknown; exp?: number };
  try {
    payload = jwt.verify(token, config.auth.jwtSecret) as typeof payload;
  } catch {
    return null;
  }
  if (typeof payload?.id !== 'string') return null;

  try {
    if (await isTokenBlacklisted(token)) return null;
    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: { id: true, role: true, tokenVersion: true },
    });
    // Tokens from before versions existed have none and count as 0
    if (!user || user.tokenVersion !== (payload.v ?? 0)) return null;
    return { id: user.id, role: user.role, exp: payload.exp };
  } catch (err) {
    logger.error('Could not check a login', err);
    return null;
  }
};

export const getUserFromRequest = async (
  req: Request
): Promise<JwtPayload | null> => {
  const token = getBearerToken(req);
  if (!token) return null;
  return verifyToken(token);
};
