    const mongoose = require("mongoose");

    const userSchema = new mongoose.Schema({
        username: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
        },
        password: {
            type: String,
            required: true,
        },
        verified: {
            type: Boolean,
            default: false,
        },
        phone: {
            type: Number,
            required: true,
            unique: true,
        },
        role: {
            type: String,
            enum: ["customer", "garageManager", "admin"],
            default: "customer",
        },
        accountStatus: {
            type: String,
            enum: ["ACTIVE", "SUSPENDED"],
            default: "ACTIVE"
        },
    }, {
        timestamps: true,
    });

const User = mongoose.model("User", userSchema);
module.exports = User;