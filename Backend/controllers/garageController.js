const Garage = require("../models/garageModel");
const Booking = require("../models/bookingModel");
const Service = require("../models/serviceModel");

const createGarage = async (req, res, next) => {
    try {
        const existingGarage = await Garage.findOne({
            owner: req.user.id
        });

        if (existingGarage) {
            return res.status(409).json({
                message: "You can register only one garage."
            });
        }

        const { name, phone, address } = req.body;

        const garage = await Garage.create({
            owner: req.user.id,
            name,
            phone,
            address,
            status: "PENDING"
        });

        res.status(201).json({
            message: "Garage registered successfully! Waiting for Admin approval.",
            garage
        });

    } catch (err) {
    if (err.code === 11000) {

        if (err.keyPattern?.owner) {
            return res.status(409).json({
                message: "You can register only one garage."
            });
        }

        if (err.keyPattern?.phone) {
            return res.status(409).json({
                message: "Garage with this phone number already exists."
            });
        }

        return res.status(409).json({
            message: "Duplicate garage information."
        });
    }

    return next(err);
}
};

const getGarage = async (req, res, next) => {
    try {
        const garage = await Garage.findOne({
            owner: req.user.id
        });

        if (!garage) {
            return res.status(404).json({
                message: "Garage not found!"
            });
        }

        res.status(200).json({
            message: "Garage fetched successfully!",
            garage
        });

    } catch (err) {
    return next(err);
}
};

const getGarageById = async (req, res, next) => {
    try {
        const garage = await Garage.findById(req.params.id);

        if (!garage) {
            return res.status(404).json({
                message: "Garage not found!"
            });
        }

        if (garage.owner.toString() !== req.user.id) {
            return res.status(403).json({
                message: "Access denied. You are not the owner of this garage."
            });
        }

        res.status(200).json({
            message: "Garage fetched successfully!",
            garage
        });

    } catch (err) {
    return next(err);
}
};

const updateGarage = async (req, res, next) => {
    try {
        const garage = await Garage.findById(req.params.id);

        if (!garage) {
            return res.status(404).json({
                message: "Garage not found!"
            });
        }

        if (garage.owner.toString() !== req.user.id) {
            return res.status(403).json({
                message: "Access denied. You are not the owner of this garage."
            });
        }

        const { name, phone, address } = req.body;

        const updatedGarage = await Garage.findByIdAndUpdate(
            req.params.id,
            {
                name,
                phone,
                address
            },
            {
                new: true,
                runValidators: true
            }
        );

        res.status(200).json({
            message: "Garage updated successfully!",
            updatedGarage
        });

    } catch (err) {
    if (err.code === 11000) {
        return res.status(409).json({
            message: "Garage with this phone number already exists."
        });
    }

    return next(err);
}
};

const deleteGarage = async (req, res, next) => {
    try {
        const garage = await Garage.findById(req.params.id);

        if (!garage) {
            return res.status(404).json({
                message: "Garage not found!"
            });
        }

        if (garage.owner.toString() !== req.user.id) {
            return res.status(403).json({
                message: "Access denied. You are not the owner of this garage."
            });
        }

        // Check associated bookings
        const hasBookings = await Booking.exists({
            garage: garage._id
        });

        if (hasBookings) {
            return res.status(409).json({
                message: "Garage cannot be deleted because it has associated bookings."
            });
        }

        // Check associated services
        const hasServices = await Service.exists({
            garage: garage._id
        });

        if (hasServices) {
            return res.status(409).json({
                message: "Please delete all associated services before deleting the garage."
            });
        }

        const deletedGarage = await Garage.findByIdAndDelete(
            req.params.id
        );

        return res.status(200).json({
            message: "Garage deleted successfully!",
            deletedGarage
        });

    } catch (err) {
    return next(err);
}
};

const getAllGarages = async (req, res, next) => {
    try {
        const garages = await Garage.find({
            status: "APPROVED"
        }).select("name phone address");

        res.status(200).json({
            message: "Approved garages fetched successfully!",
            garages
        });

    } catch (err) {
    return next(err);
}
};

module.exports = {
    createGarage,
    getGarage,
    getGarageById,
    updateGarage,
    deleteGarage,
    getAllGarages
};
