const Garage = require("../models/garageModel");

const createGarage = async (req, res) => {
    try {
        const existingGarage = await Garage.findOne({
            owner: req.user.id
        });

        if (existingGarage) {
            return res.status(400).json({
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

    return res.status(500).json({
        message: "Error creating garage"
    });
}
};

const getGarage = async (req, res) => {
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
        res.status(500).json({
            message: "Error fetching garage",
            error: err.message
        });
    }
};

const getGarageById = async (req, res) => {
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
        res.status(500).json({
            message: "Error fetching garage",
            error: err.message
        });
    }
};

const updateGarage = async (req, res) => {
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

    return res.status(500).json({
        message: "Error updating garage"
    });
}
};

const deleteGarage = async (req, res) => {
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

        const deletedGarage = await Garage.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "Garage deleted successfully!",
            deletedGarage
        });

    } catch (err) {
        res.status(500).json({
            message: "Error deleting garage",
            error: err.message
        });
    }
};

const getAllGarages = async (req, res) => {
    try {
        const garages = await Garage.find({
            status: "APPROVED"
        }).select("name phone address");

        res.status(200).json({
            message: "Approved garages fetched successfully!",
            garages
        });

    } catch (err) {
        res.status(500).json({
            message: "Error fetching garages",
            error: err.message
        });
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
