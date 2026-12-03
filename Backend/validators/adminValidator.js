const Joi = require("joi");

const userQuerySchema = Joi.object({

    role: Joi.string()
        .valid("customer", "garageManager")
        .optional(),

    status: Joi.string()
        .uppercase()
        .valid("ACTIVE", "SUSPENDED")
        .optional()

});

const bookingQuerySchema = Joi.object({

    status: Joi.string()
        .uppercase()
        .valid("BOOKED", "CONFIRMED", "CANCELLED", "COMPLETED")
        .optional()

});

module.exports = {
    userQuerySchema,
    bookingQuerySchema
};