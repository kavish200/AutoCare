const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    vehicle: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Vehicle",
        required: true,
        index: true
    },
    garage: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Garage",
        required: true
    },
    service: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Service",
        required: true,
        index: true
    },
    appointmentDate: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ["BOOKED", "CONFIRMED", "CANCELLED", "COMPLETED"],
        default: "BOOKED",
        required: true
    }
}, {
    timestamps: true
});

// Prevent duplicate active bookings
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

// Customer booking history
bookingSchema.index({ customer: 1, createdAt: -1 });

// Garage booking history
bookingSchema.index({ garage: 1, createdAt: -1 });

// Admin booking filtering
bookingSchema.index({ status: 1, createdAt: -1 });

const Booking = mongoose.model("Booking", bookingSchema);

module.exports = Booking;