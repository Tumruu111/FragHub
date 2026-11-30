import type { Request, Response } from 'express';
import { prisma } from '../../lib/prisma';
import { logger } from '../../lib/logger';
import { config } from '../../config';
import { blacklistToken } from '../../lib/tokenBlacklist';
import { getUserFromRequest } from '../../lib/auth';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Role } from '../../../generated/prisma/enums';
import {
  languageSchema,
  loginSchema,
  registerSchema,
  validate,
} from '../../lib/validation';

export const userRegister = async (req: Request, res: Response) => {
  try {
    const body = validate(registerSchema, req.body);
    if (!body.ok) return res.status(400).json({ message: body.error });
    const { name, email, password, lang } = body.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing)
      return res.status(400).json({ message: 'Email already in use' });

    const hashed = await bcrypt.hash(password, config.auth.bcryptRounds);
    const user = await prisma.user.create({
      data: { name, email, password: hashed, role: Role.User, lang },
    });

    logger.info('User registered', { userId: user.id });
    return res
      .status(201)
      .json({ message: 'Account created successfully', id: user.id });
  } catch (err) {
    logger.error('userRegister failed', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

export const userLogin = async (req: Request, res: Response) => {
  try {
    const body = validate(loginSchema, req.body);
    if (!body.ok) return res.status(400).json({ message: body.error });
    const { email, password, lang } = body.data;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign(
      { id: user.id, role: user.role },
      config.auth.jwtSecret,
      { expiresIn: config.auth.jwtExpiresIn }
    );

    // Sent only when this browser has a language the customer chose. Without
    // one, the browser takes on the account's language instead.
    if (lang && lang !== user.lang)
      await prisma.user.update({ where: { id: user.id }, data: { lang } });

    logger.info('User login', { userId: user.id });
    return res.json({
      message: 'Logged in successfully',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        lang: lang ?? user.lang,
      },
    });
  } catch (err) {
    logger.error('userLogin failed', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// PUT /api/auth/language
// Body: { lang }. The language the customer's emails are sent in.
export const setLanguage = async (req: Request, res: Response) => {
  const user = await getUserFromRequest(req);
  if (!user) return res.status(401).json({ message: 'Unauthorized' });

  try {
    const body = validate(languageSchema, req.body);
    if (!body.ok) return res.status(400).json({ message: body.error });
    await prisma.user.update({
      where: { id: user.id },
      data: { lang: body.data.lang },
    });
    return res.json({ lang: body.data.lang });
  } catch (err) {
    logger.error('setLanguage failed', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

export const userLogout = async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(400).json({ message: 'No token provided' });

    let decoded: { exp?: number };
    try {
      decoded = jwt.verify(token, config.auth.jwtSecret) as { exp?: number };
    } catch {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
    const expiresAt = decoded.exp
      ? new Date(decoded.exp * 1000)
      : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await blacklistToken(token, expiresAt);
    logger.info('User logout');
    return res.json({ message: 'Logged out successfully' });
  } catch (err) {
    logger.error('userLogout failed', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
};
