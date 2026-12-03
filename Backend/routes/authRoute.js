const express = require("express");
const router = express.Router();
const {login, logout, register, getMe, updateProfile, refreshToken, verifyEmail} = require("../controllers/authController");
const {
    loginLimiter,
    registerLimiter,
    otpLimiter,
    refreshLimiter
} = require("../middlewares/rateLimitMiddleware");
const verifyToken = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validationMiddleware");
const {
    registerSchema,
    loginSchema,
    verifyEmailSchema,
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

module.exports = router;