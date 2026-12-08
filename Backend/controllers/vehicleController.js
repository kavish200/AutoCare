const Vehicle = require("../models/vehicleModel");
const Booking = require("../models/bookingModel");
const mongoose = require("mongoose");

//Create a new vehicle
const createVehicle = async (req, res, next) => {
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

    return next(err);
}
};

//Get all vehicles for a specific owner
const getVehicles = async (req, res, next) => {
    try {
        const vehicles = await Vehicle.find({
            owner: req.user.id
        })
        res.status(200).json({
            message: "Vehicles retrieved successfully",
            vehicles
        });
    } catch(err) {
        return next(err);
    }
};

//Get a specific vehicle by its id
const getVehicleById = async (req, res, next) => {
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
        return next(err);
    }
}

//Update Vehicle by its id
const updateVehicle = async (req, res, next) => {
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

    return next(err);
}
};

//Delete Vehicle by Id
const deleteVehicle = async (req, res, next) => {
    const session = await mongoose.startSession();

    try {
        const deletedVehicle = await session.withTransaction(async () => {

            const vehicle = await Vehicle.findById(req.params.id)
                .session(session);

            if (!vehicle) {
                throw Object.assign(
                    new Error("Vehicle not found!"),
                    { statusCode: 404 }
                );
            }

            // Check vehicle ownership
            if (vehicle.owner.toString() !== req.user.id) {
                throw Object.assign(
                    new Error("Access denied. You are not the owner of this vehicle."),
                    { statusCode: 403 }
                );
            }

            // Coordinate with concurrent booking creation
            const lockedVehicle = await Vehicle.findOneAndUpdate(
                {
                    _id: vehicle._id,
                    owner: req.user.id
                },
                {
                    $inc: { bookingVersion: 1 }
                },
                {
                    new: true,
                    session,
                    timestamps: false
                }
            );

            if (!lockedVehicle) {
                throw Object.assign(
                    new Error("Vehicle is no longer available."),
                    { statusCode: 409 }
                );
            }

            // Check associated bookings
            const hasBookings = await Booking.exists({
                vehicle: vehicle._id
            }).session(session);

            if (hasBookings) {
                throw Object.assign(
                    new Error(
                        "Vehicle cannot be deleted because it has associated bookings."
                    ),
                    { statusCode: 409 }
                );
            }

            // Delete vehicle inside the transaction
            const deleted = await Vehicle.findOneAndDelete(
                {
                    _id: vehicle._id,
                    owner: req.user.id
                },
                { session }
            );

            if (!deleted) {
                throw Object.assign(
                    new Error("Vehicle is no longer available."),
                    { statusCode: 409 }
                );
            }

            return deleted;
        });

        return res.status(200).json({
            message: "Vehicle deleted successfully!",
            deletedVehicle
        });

    } catch (err) {

        if ([403, 404, 409].includes(err.statusCode)) {
            return res.status(err.statusCode).json({
                message: err.message
            });
        }

        return next(err);

    } finally {
        await session.endSession();
    }
};

module.exports = {createVehicle, getVehicles, getVehicleById, updateVehicle, deleteVehicle};