import type { ErrorRequestHandler } from 'express';
import { MulterError } from 'multer';
import { logger } from './logger';

// Last stop for errors no handler dealt with, such as broken JSON or a file
// that is too big. Answers in JSON like everything else, without our file
// paths. `expose` marks errors whose message is meant for the sender.
export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) return next(err);
  if (err instanceof MulterError || err?.expose)
    return res.status(err.status ?? 400).json({ message: err.message });
  logger.error('Request failed', err);
  return res.status(500).json({ message: 'Internal server error' });
};
