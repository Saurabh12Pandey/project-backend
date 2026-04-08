import rateLimit from 'express-rate-limit';

export const createRateLimiter = (windowMs = 900000, max = 100) => {
  return rateLimit({
    windowMs,
    max,
    message: 'Too many requests from this IP, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => process.env.NODE_ENV === 'test',
  });
};

export const loginLimiter = createRateLimiter(15 * 60 * 1000, 100); // Increased for development/testing
export const apiLimiter = createRateLimiter(15 * 60 * 1000, 100); // 100 requests per 15 minutes
export const uploadLimiter = createRateLimiter(60 * 60 * 1000, 500); // 500 uploads per hour
