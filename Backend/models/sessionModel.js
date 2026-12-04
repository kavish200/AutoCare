const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "User is required"],
        index: true
    },
    refreshTokenHash: {
        type: String,
        required: [true, "Refresh token is required"],
        unique: true
    },
    ip: {
        type: String,
        required: [true, "IP address is required"]
    },
    userAgent: {
        type: String,
        required: [true, "User agent is required"]
    },
    revoked: {
        type: Boolean,
        default: false,
        required: true
    },
    expiresAt: {
        type: Date,
        required: true,
        default: () => new Date(
            Date.now() + 7 * 24 * 60 * 60 * 1000
        )
    }
}, {
    timestamps: true
});

// Automatically remove expired sessions
sessionSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

const sessionModel = mongoose.model("sessions", sessionSchema);

module.exports = sessionModel;