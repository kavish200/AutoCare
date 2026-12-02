const Joi = require("joi");

const vehicleSchema = Joi.object({

    registrationNumber: Joi.string()
        .trim()
        .uppercase()
        .min(5)
        .max(15)
        .required(),

    brand: Joi.string()
        .trim()
        .min(1)
        .max(50)
        .required(),

    model: Joi.string()
        .trim()
        .min(1)
        .max(50)
        .required(),

    year: Joi.number()
        .integer()
        .min(1900)
        .max(new Date().getFullYear() + 1)
        .optional(),

    fuelType: Joi.string()
        .trim()
        .min(1)
        .max(30)
        .required()

}).required();

module.exports = {
    vehicleSchema
};