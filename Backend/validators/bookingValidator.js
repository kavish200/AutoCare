const Joi = require("joi");

// MongoDB ObjectId validation
const objectId = Joi.string()
    .hex()
    .length(24)
    .required();

// Create booking validation
const bookingSchema = Joi.object({

    vehicle: objectId,

    service: objectId,

    garage: objectId,

    appointmentDate: Joi.date()
        .iso()
        .greater("now")
        .required()

}).required();

// Booking status update validation
const bookingStatusSchema = Joi.object({

    status: Joi.string()
        .valid("CONFIRMED", "CANCELLED", "COMPLETED")
        .required()

}).required();

module.exports = {
    bookingSchema,
    bookingStatusSchema
};