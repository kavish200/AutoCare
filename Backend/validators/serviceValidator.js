const Joi = require("joi");

const serviceSchema = Joi.object({

    name: Joi.string()
        .trim()
        .min(3)
        .max(100)
        .required(),

    price: Joi.number()
        .min(0)
        .max(1000000)
        .precision(2)
        .required()

}).required();

module.exports = {
    serviceSchema
};