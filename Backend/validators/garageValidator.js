const Joi = require("joi");

const garageSchema = Joi.object({

    name: Joi.string()
        .trim()
        .min(3)
        .max(100)
        .required(),

    phone: Joi.number()
        .integer()
        .min(1000000000)
        .max(9999999999)
        .required(),

    address: Joi.string()
        .trim()
        .min(5)
        .max(500)
        .required()

}).required();

module.exports = {
    garageSchema
};