const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema({
    email: {
        type: String,
        required: [true, "Email is required"],
        lowercase: true,
        trim: true,
        index: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "User is required"]
    },
    otpHash: {
        type: String,
        required: [true, "OTP hash is required"]
    },
    createdAt: {
        type: Date,
        default: Date.now,
        required: true,
        expires: 300
    }
});

const otpModel = mongoose.model("Otp", otpSchema);

module.exports = otpModel;