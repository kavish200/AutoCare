const { rateLimit } = require("express-rate-limit");

// Login rate limiter
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: {
        message: "Too many login attempts. Please try again after 15 minutes."
    },
    standardHeaders: true,
    legacyHeaders: false
});

// Registration rate limiter
// Registration rate limiter
const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 20,
    message: {
        message: "Too many registration requests. Please try again after an hour."
    },
    standardHeaders: true,
    legacyHeaders: false
});

// OTP verification rate limiter
const otpLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    message: {
        message: "Too many OTP attempts. Please try again after 15 minutes."
    },
    standardHeaders: true,
    legacyHeaders: false
});

// Refresh token rate limiter
const refreshLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 20,
    message: {
        message: "Too many refresh requests. Please try again later."
    },
    standardHeaders: true,
    legacyHeaders: false
});

// Resend OTP IP-based rate limiter
const resendOTPIPLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: {
        message: "Too many OTP requests. Please try again after 15 minutes."
    },
    standardHeaders: true,
    legacyHeaders: false
});

// Resend OTP email-based rate limiter
const resendOTPEmailLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 3,
    keyGenerator: (req) => {
        return req.body.email;
    },
    message: {
        message: "OTP resend limit reached. Please try again after 15 minutes."
    },
    standardHeaders: true,
    legacyHeaders: false
});

module.exports = {
    loginLimiter,
    registerLimiter,
    otpLimiter,
    refreshLimiter,
    resendOTPIPLimiter,
    resendOTPEmailLimiter
};