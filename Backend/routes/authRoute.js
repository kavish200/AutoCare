const express = require("express");
const router = express.Router();
const {
    login,
    logout,
    register,
    getMe,
    updateProfile,
    refreshToken,
    verifyEmail,
    resendOTP
} = require("../controllers/authController");
const {
    loginLimiter,
    registerLimiter,
    otpLimiter,
    refreshLimiter,
    resendOTPIPLimiter,
    resendOTPEmailLimiter
} = require("../middlewares/rateLimitMiddleware");
const verifyToken = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validationMiddleware");
const {
    registerSchema,
    loginSchema,
    verifyEmailSchema,
    resendOTPSchema,
    updateProfileSchema
} = require("../validators/authValidator");

router.post("/login", loginLimiter, validate(loginSchema), login);
router.post("/register", registerLimiter, validate(registerSchema), register);
router.get("/getMe", verifyToken, getMe);
router.put(
    "/updateProfile",
    verifyToken,
    validate(updateProfileSchema),
    updateProfile
);
router.get("/refreshToken", refreshLimiter, refreshToken);
router.get("/logout", logout);
router.post("/verifyEmail", otpLimiter, validate(verifyEmailSchema), verifyEmail);
router.post(
    "/resendOTP",
    resendOTPIPLimiter,
    validate(resendOTPSchema),
    resendOTPEmailLimiter,
    resendOTP
);

module.exports = router;