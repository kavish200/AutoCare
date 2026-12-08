const Service = require("../models/serviceModel");
const Garage = require("../models/garageModel");
const Booking = require("../models/bookingModel");
const mongoose = require("mongoose");

const createService = async (req, res, next) => {
    const session = await mongoose.startSession();

    try {
        const { name, price } = req.body;

        const service = await session.withTransaction(async () => {

            // Find the manager's garage
            const garage = await Garage.findOne({
                owner: req.user.id
            }).session(session);

            if (!garage) {
                throw Object.assign(
                    new Error("Garage not found!"),
                    { statusCode: 404 }
                );
            }

            // Coordinate with concurrent garage deletion
            const lockedGarage = await Garage.findOneAndUpdate(
                {
                    _id: garage._id,
                    owner: req.user.id
                },
                {
                    $inc: { dependencyVersion: 1 }
                },
                {
                    new: true,
                    session,
                    timestamps: false
                }
            );

            if (!lockedGarage) {
                throw Object.assign(
                    new Error("Garage is no longer available."),
                    { statusCode: 409 }
                );
            }

            // Create service inside the transaction
            const [newService] = await Service.create(
                [{
                    garage: garage._id,
                    name,
                    price
                }],
                { session }
            );

            return newService;
        });

        return res.status(201).json({
            message: "Service created successfully!",
            service
        });

    } catch (err) {

        if (err.code === 11000) {
            return res.status(409).json({
                message: "A service with this name already exists in your garage."
            });
        }

        if ([404, 409].includes(err.statusCode)) {
            return res.status(err.statusCode).json({
                message: err.message
            });
        }

        return next(err);

    } finally {
        await session.endSession();
    }
};

const getServices = async (req, res, next) => {
    try {
        const garage = await Garage.findOne({
            owner: req.user.id
        })

        if(!garage) {
            return res.status(404).json({
                message: "Garage not found!"
            })
        }

        const services = await Service.find({
            garage: garage._id,
        })

        res.status(200).json({
            message: "Services fetched successfully!",
            services
        })
    } catch (err) {
        return next(err);
    }
};

const getServicesById = async (req, res, next) => {
    try {
        const garage = await Garage.findOne({
            owner: req.user.id
        })

        if(!garage) {
            return res.status(404).json({
                message: "Garage not found!"
            })
        }

        const service = await Service.findOne({
            _id: req.params.id,
            garage: garage._id
        });

        if(!service) {
            return res.status(404).json({
                message: "Service not found!"
            })
        }

        res.status(200).json({
            message: "Services fetched successfully!",
            service
        })
    } catch (err) {
        return next(err);
    }
};

const updateService = async (req, res, next) => {
    try {
        const {name, price} = req.body;

        const garage = await Garage.findOne({
            owner: req.user.id
        })

        if(!garage) {
            return res.status(404).json({
                message: "Garage not found!"
            })
        }

        const service = await Service.findOneAndUpdate({
            _id: req.params.id,
            garage: garage._id
        }, {
            name,
            price
        }, {
    new: true,
    runValidators: true
});

        if(!service) {
            return res.status(404).json({
                message: "Service not found!"
            })
        }

        res.status(200).json({
            message: "Service updated successfully!",
            service
        })
    } catch (err) {
    if (err.code === 11000) {
        return res.status(409).json({
            message: "A service with this name already exists in your garage."
        });
    }

    return next(err);
}
};

const deleteService = async (req, res, next) => {
    const session = await mongoose.startSession();

    try {
        const deletedService = await session.withTransaction(async () => {

            const garage = await Garage.findOne({
                owner: req.user.id
            }).session(session);

            if (!garage) {
                throw Object.assign(
                    new Error("Garage not found!"),
                    { statusCode: 404 }
                );
            }

            // Coordinate with concurrent booking creation
            const service = await Service.findOneAndUpdate(
                {
                    _id: req.params.id,
                    garage: garage._id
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

            if (!service) {
                throw Object.assign(
                    new Error("Service not found!"),
                    { statusCode: 404 }
                );
            }

            // Check associated bookings
            const hasBookings = await Booking.exists({
                service: service._id
            }).session(session);

            if (hasBookings) {
                throw Object.assign(
                    new Error(
                        "Service cannot be deleted because it has associated bookings."
                    ),
                    { statusCode: 409 }
                );
            }

            const deleted = await Service.findOneAndDelete(
                {
                    _id: service._id,
                    garage: garage._id
                },
                { session }
            );

            if (!deleted) {
                throw Object.assign(
                    new Error("Service is no longer available."),
                    { statusCode: 409 }
                );
            }

            return deleted;
        });

        return res.status(200).json({
            message: "Service deleted successfully!",
            service: deletedService
        });

    } catch (err) {

        if ([404, 409].includes(err.statusCode)) {
            return res.status(err.statusCode).json({
                message: err.message
            });
        }

        return next(err);

    } finally {
        await session.endSession();
    }
};

const getServicesByGarage = async (req, res, next) => {
    try {
        const garage = await Garage.findById(req.params.garageId);

        if (!garage) {
            return res.status(404).json({
                message: "Garage not found!"
            });
        }

        if (garage.status !== "APPROVED") {
            return res.status(403).json({
                message: "This garage is currently unavailable."
            });
        }

        const services = await Service.find({
            garage: garage._id
        });

        return res.status(200).json({
            message: "Services fetched successfully!",
            services
        });

    } catch (err) {
        return next(err);
    }
};

module.exports = {createService, getServices, getServicesById, updateService, deleteService, getServicesByGarage};