const { rateLimit, ipKeyGenerator } = require('express-rate-limit');

function parsePositiveInt(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

// Create a rate limiter for AI proxy routes (default: 10 requests per minute per user)
function createAiRateLimiter(options = {}) {
  const windowMs =
    options.windowMs ??
    parsePositiveInt(process.env.AI_RATE_LIMIT_WINDOW_MS, 60 * 1000);
  const limit =
    options.limit ??
    parsePositiveInt(process.env.AI_RATE_LIMIT_MAX, 10);

  return rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) =>
      req.user?._id ? `user:${req.user._id}` : ipKeyGenerator(req.ip),
    handler: (_req, res) => {
      res.status(429).json({
        message: 'Too many AI summary requests. Please wait a minute and try again.',
      });
    },
  });
}

const aiRateLimiter = createAiRateLimiter();

module.exports = {
  createAiRateLimiter,
  aiRateLimiter,
};
