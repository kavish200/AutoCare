const Joi = require("joi");

// Registration validation
const registerSchema = Joi.object({
    username: Joi.string().trim().min(3).max(50).required(),

    email: Joi.string().trim().email().lowercase().required(),

    password: Joi.string().min(8).max(72, "utf8").required(),

    phone: Joi.number()
    .integer()
    .min(1000000000)
    .max(9999999999)
    .required(),

    role: Joi.string()
        .valid("customer", "garageManager")
        .default("customer")
}).required();

// Login validation
const loginSchema = Joi.object({
    email: Joi.string().trim().email().lowercase().required(),

    password: Joi.string().required()
}).required();

// OTP verification validation
const verifyEmailSchema = Joi.object({
    email: Joi.string().trim().email().lowercase().required(),

    otp: Joi.string().pattern(/^[0-9]{6}$/).required()
}).required();

// Resend OTP validation
const resendOTPSchema = Joi.object({
    email: Joi.string()
        .trim()
        .email()
        .lowercase()
        .required(),

    password: Joi.string()
        .min(8)
        .max(72, "utf8")
        .required()
}).required();

// Profile update validation
const updateProfileSchema = Joi.object({

    username: Joi.string()
        .trim()
        .min(3)
        .max(50)
        .required(),

    phone: Joi.number()
        .integer()
        .min(1000000000)
        .max(9999999999)
        .required()

}).required();

module.exports = {
    registerSchema,
    loginSchema,
    verifyEmailSchema,
    resendOTPSchema,
    updateProfileSchema
};