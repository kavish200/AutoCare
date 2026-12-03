const mongoose = require("mongoose");

const validateObjectId = (req, res, next) => {
    const id = req.params.id || req.params.garageId;

    if (!mongoose.isObjectIdOrHexString(id)) {
        return res.status(400).json({
            message: "Invalid ID format."
        });
    }

    next();
};

module.exports = validateObjectId;