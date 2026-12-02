const Vehicle = require("../models/vehicleModel");
const Booking = require("../models/bookingModel");

//Create a new vehicle
const createVehicle = async (req, res) => {
    try {
        const {registrationNumber, brand, model, year, fuelType} = req.body;

        const vehicle = await Vehicle.create({
            owner: req.user.id,
            registrationNumber,
            brand,
            model,
            year,
            fuelType
        })

        res.status(201).json({
            message: "Vehicle created successfully!",
            vehicle
        });
    } catch (err) {
    if (err.code === 11000) {
        return res.status(409).json({
            message: "Vehicle with this registration number already exists."
        });
    }

    return res.status(500).json({
        message: "Error creating vehicle"
    });
}
};

//Get all vehicles for a specific owner
const getVehicles = async (req, res) => {
    try {
        const vehicles = await Vehicle.find({
            owner: req.user.id
        })
        if(vehicles.length === 0) {
            return res.status(404).json({
                message: "No vehicles found for this owner"
            })
        }
        res.status(200).json({
            message: "Vehicles retrieved successfully",
            vehicles
        });
    } catch(err) {
        res.status(500).json({
            message: "Error in retrieving vehicles",
            error: err.message
        })
    }
};

//Get a specific vehicle by its id
const getVehicleById = async (req, res) => {
    try {
        const vehicle = await Vehicle.findById(req.params.id);
        if(!vehicle) {
            return res.status(404).json({
                message: "Vehicle not found"
            })
        }

        if(vehicle.owner.toString() != req.user.id) {
            return res.status(403).json({
                message: "Access denied. You are not the owner of this vehicle."
            })
        }

        res.status(200).json({
            message: "Vehicle retrieved successfully!",
            vehicle
        });
    } catch(err) {
        res.status(500).json({
            message: "Error in retrieving vehicle",
            error: err.message
        })
    }
}

//Update Vehicle by its id
const updateVehicle = async (req, res) => {
    try {
        const vehicle = await Vehicle.findById(req.params.id);

        if (!vehicle) {
            return res.status(404).json({
                message: "Vehicle not found"
            });
        }

        if (vehicle.owner.toString() !== req.user.id) {
            return res.status(403).json({
                message: "Access denied. You are not the owner of this vehicle."
            });
        }

        const {
            registrationNumber,
            brand,
            model,
            year,
            fuelType
        } = req.body;

        const updatedVehicle = await Vehicle.findByIdAndUpdate(
            req.params.id,
            {
                registrationNumber,
                brand,
                model,
                year,
                fuelType
            },
            {
                new: true,
                runValidators: true
            }
        );

        return res.status(200).json({
            message: "Vehicle updated successfully!",
            updatedVehicle
        });

    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({
                message: "Vehicle with this registration number already exists."
            });
        }

        return res.status(500).json({
            message: "Error updating vehicle"
        });
    }
};

//Delete Vehicle by Id
const deleteVehicle = async (req, res) => {
    try {
        const vehicle = await Vehicle.findById(req.params.id);

        if (!vehicle) {
            return res.status(404).json({
                message: "Vehicle not found!"
            });
        }

        if (vehicle.owner.toString() !== req.user.id) {
            return res.status(403).json({
                message: "Access denied. You are not the owner of this vehicle."
            });
        }

        // Check associated bookings
        const hasBookings = await Booking.exists({
            vehicle: vehicle._id
        });

        if (hasBookings) {
            return res.status(409).json({
                message: "Vehicle cannot be deleted because it has associated bookings."
            });
        }

        const deletedVehicle = await Vehicle.findByIdAndDelete(
            req.params.id
        );

        return res.status(200).json({
            message: "Vehicle deleted successfully!",
            deletedVehicle
        });

    } catch (err) {
        return res.status(500).json({
            message: "Error deleting vehicle"
        });
    }
};

module.exports = {createVehicle, getVehicles, getVehicleById, updateVehicle, deleteVehicle};