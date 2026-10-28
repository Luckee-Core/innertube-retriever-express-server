import type { Response } from 'express';

type ErrorBody = {
  success: false;
  error: string;
};

/**
 * Sends a 500 server error response.
 */
export const sendServerError = (res: Response, error: string): void => {
  const body: ErrorBody = { success: false, error };
  res.status(500).json(body);
};
