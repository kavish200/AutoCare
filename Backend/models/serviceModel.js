const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema({
    garage: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Garage",
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    }
}, {
    timestamps: true
});

// Prevent duplicate service names within the same garage
serviceSchema.index(
    { garage: 1, name: 1 },
    { unique: true }
);

const Service = mongoose.model("Service", serviceSchema);

module.exports = Service;