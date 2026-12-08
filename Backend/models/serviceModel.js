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
        trim: true,
        minlength: 3,
        maxlength: 100
    },
    price: {
        type: Number,
        required: true,
        min: 0,
        max: 1000000,
        validate: {
            validator: function (value) {
                return Number.isFinite(value) &&
                    Number(value.toFixed(2)) === value;
            },
            message: "Price must have at most two decimal places."
        }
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

// Prevent duplicate service names within the same garage
serviceSchema.index(
    { garage: 1, name: 1 },
    {
        unique: true,
        name: "unique_garage_service_name_ci",
        collation: {
            locale: "en",
            strength: 2
        }
    }
);

const Service = mongoose.model("Service", serviceSchema);

module.exports = Service;