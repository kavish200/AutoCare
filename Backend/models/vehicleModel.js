const mongoose = require("mongoose");

const vehicleSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },
    registrationNumber: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true,
        minlength: 5,
        maxlength: 15
    },
    brand: {
        type: String,
        required: true,
        trim: true,
        minlength: 1,
        maxlength: 50
    },
    model: {
        type: String,
        required: true,
        trim: true,
        minlength: 1,
        maxlength: 50
    },
    year: {
        type: Number,
        min: 1900,
        max: new Date().getFullYear() + 1,
        validate: {
            validator: Number.isInteger,
            message: "Vehicle year must be an integer."
        }
    },
    fuelType: {
        type: String,
        required: true,
        trim: true,
        maxlength: 30
    },
    bookingVersion: {
    type: Number,
    default: 0,
    min: 0,
    select: false
}
}, {
    timestamps: true
});

const Vehicle = mongoose.model("Vehicle", vehicleSchema);

module.exports = Vehicle;