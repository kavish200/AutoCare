const Service = require("../models/serviceModel");
const Garage = require("../models/garageModel");
const Booking = require("../models/bookingModel");

const createService = async (req, res, next) => {
    try {
        const {name, price} = req.body;

        const garage = await Garage.findOne({
            owner: req.user.id
        });

        if(!garage) {
            return res.status(404).json({
                message: "Garage not found!"
            })
        }

        const service = await Service.create({
            garage: garage._id,
            name,
            price
        })

        res.status(201).json({
            message: "Service created successfully!",
            service
        });
    } catch (err) {
    if (err.code === 11000) {
        return res.status(409).json({
            message: "A service with this name already exists in your garage."
        });
    }

    return next(err);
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
    try {
        const garage = await Garage.findOne({
            owner: req.user.id
        });

        if (!garage) {
            return res.status(404).json({
                message: "Garage not found!"
            });
        }

        const service = await Service.findOne({
            _id: req.params.id,
            garage: garage._id
        });

        if (!service) {
            return res.status(404).json({
                message: "Service not found!"
            });
        }

        // Check associated bookings
        const hasBookings = await Booking.exists({
            service: service._id
        });

        if (hasBookings) {
            return res.status(409).json({
                message: "Service cannot be deleted because it has associated bookings."
            });
        }

        const deletedService = await Service.findOneAndDelete({
            _id: service._id,
            garage: garage._id
        });

        return res.status(200).json({
            message: "Service deleted successfully!",
            service: deletedService
        });

    } catch (err) {
        return next(err);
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