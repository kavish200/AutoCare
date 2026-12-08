const mongoose = require("mongoose");

const garageSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 100
    },
    phone: {
        type: Number,
        required: true,
        unique: true,
        min: 1000000000,
        max: 9999999999,
        validate: {
            validator: Number.isInteger,
            message: "Phone number must be an integer."
        }
    },
    address: {
        type: String,
        required: true,
        trim: true,
        minlength: 5,
        maxlength: 500
    },
    status: {
        type: String,
        enum: ["PENDING", "APPROVED", "REJECTED", "SUSPENDED"],
        default: "PENDING",
        required: true,
        index: true
    },
    dependencyVersion: {
    type: Number,
    default: 0,
    min: 0,
    select: false
}
}, {
    timestamps: true
});

const Garage = mongoose.model("Garage", garageSchema);

module.exports = Garage;