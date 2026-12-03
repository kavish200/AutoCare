const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    vehicle: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Vehicle",
        required: true,
    },
    garage: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Garage",
        required: true,
    },
    service: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Service",
        required: true,
    },
    appointmentDate: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ["BOOKED", "CONFIRMED", "CANCELLED", "COMPLETED"],
        default: "BOOKED",
    }
}, {
    timestamps: true
})

bookingSchema.index(
    {
        customer: 1,
        vehicle: 1,
        garage: 1,
        service: 1,
        appointmentDate: 1
    },
    {
        unique: true,
        partialFilterExpression: {
            status: {
                $in: ["BOOKED", "CONFIRMED"]
            }
        }
    }
);

const Booking = mongoose.model("Booking", bookingSchema);
module.exports = Booking;