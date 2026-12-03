const Vehicle = require("../models/vehicleModel");
const Service = require("../models/serviceModel");
const Garage = require("../models/garageModel");
const Booking = require("../models/bookingModel");

const createBooking = async (req, res, next) => {
    try {
        const {vehicle, service, garage, appointmentDate} = req.body;
        const customer = req.user.id;
        const vehicleData = await Vehicle.findById(vehicle);

        if(!vehicleData) {
            return res.status(404).json({
                message: "Vehicle not found!"
            })
        }

        if(vehicleData.owner.toString() !== customer) {
            return res.status(403).json({
                message: "You are not authorized to book this vehicle."
            })
        }

        const garageData = await Garage.findById(garage);

        if(!garageData) {
            return res.status(404).json({
            message: "Garage not found!"
        });
    }

    // Check whether the garage is approved by Admin
        if(garageData.status !== "APPROVED") {
            return res.status(403).json({
            message: "This garage is not approved for bookings."
        });
    }   
        const serviceData = await Service.findById(service);

        if(!serviceData) {
            return res.status(404).json({
                message: "Service not found!"
            })
        }

        if(serviceData.garage.toString() !== garageData._id.toString()) {
            return res.status(403).json({
                message: "This service does not belong to the specified garage."
            })
        }

        const existingBooking = await Booking.findOne({
    customer,
    vehicle,
    garage,
    service,
    appointmentDate,
    status: {
        $in: ["BOOKED", "CONFIRMED"]
    }
});

if (existingBooking) {
    return res.status(409).json({
        message: "An identical active booking already exists."
    });
}

        const booking = await Booking.create({
            customer,
            vehicle,
            service,
            garage,
            appointmentDate
        })

        res.status(201).json({
            message: "Booking created successfully.",
            booking
        })
    } catch (err) {
    if (err.code === 11000) {
        return res.status(409).json({
            message: "An identical active booking already exists."
        });
    }

    return next(err);
}
};

const getBooking = async (req, res, next) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found!"
            });
        }

        // Customer authorization
        if (req.user.role === "customer") {
            if (booking.customer.toString() !== req.user.id) {
                return res.status(403).json({
                    message: "You are not authorized to view this booking."
                });
            }
        }

        // Garage manager authorization
        else if (req.user.role === "garageManager") {
            const garage = await Garage.findOne({
                owner: req.user.id
            });

            if (!garage) {
                return res.status(404).json({
                    message: "Garage not found!"
                });
            }

            if (booking.garage.toString() !== garage._id.toString()) {
                return res.status(403).json({
                    message: "You are not authorized to view this booking."
                });
            }
        }

        else {
            return res.status(403).json({
                message: "Access denied."
            });
        }

        return res.status(200).json({
            message: "Booking fetched successfully!",
            booking
        });

    } catch (err) {
    return next(err);
}
};

const getMyBookings = async (req, res, next) => {
    try {
        const bookings = await Booking.find({
            customer: req.user.id
        })
            .populate("vehicle", "brand model registrationNumber")
            .populate("garage", "name address phone")
            .populate("service", "name price")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Bookings fetched successfully!",
            bookings
        });

    } catch (err) {
        return next(err);
    }
};

const cancelBooking = async (req, res, next) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found!"
            });
        }

        if (booking.customer.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You are not authorized to cancel this booking!"
            });
        }

        if (!["BOOKED", "CONFIRMED"].includes(booking.status)) {
            return res.status(400).json({
                message: "This booking cannot be cancelled!"
            });
        }

        // Atomic status update
        const updatedBooking = await Booking.findOneAndUpdate(
            {
                _id: booking._id,
                customer: req.user.id,
                status: booking.status
            },
            {
                $set: {
                    status: "CANCELLED"
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedBooking) {
            return res.status(409).json({
                message: "Booking status has changed. Please refresh and try again."
            });
        }

        return res.status(200).json({
            message: "Booking cancelled successfully!",
            booking: updatedBooking
        });

    } catch (err) {
    return next(err);
}
};

const getGarageBookings = async (req, res, next) => {
    try {
        // Find the garage owned by the logged-in manager
        const garage = await Garage.findOne({
            owner: req.user.id
        });

        if (!garage) {
            return res.status(404).json({
                message: "Garage not found!"
            });
        }

        // Fetch bookings belonging to this garage
        const bookings = await Booking.find({
            garage: garage._id
        })
        .populate("customer", "username email phone")
        .populate("vehicle", "brand model registrationNumber")
        .populate("service", "name price")
        .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Garage bookings fetched successfully!",
            bookings
        });

    } catch (err) {
    return next(err);
}
};

const updateBookingStatus = async (req, res, next) => {
    try {
        const { status } = req.body;

        // Allow only these status values
        const allowedStatuses = [
            "CONFIRMED",
            "CANCELLED",
            "COMPLETED"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid booking status!"
            });
        }

        // Find the manager's garage
        const garage = await Garage.findOne({
            owner: req.user.id
        });

        if (!garage) {
            return res.status(404).json({
                message: "Garage not found!"
            });
        }

        // Find booking belonging to this garage
        const booking = await Booking.findOne({
            _id: req.params.id,
            garage: garage._id
        });

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found!"
            });
        }

        // Validate status transitions
        if (booking.status !== "BOOKED" && status === "CONFIRMED") {
            return res.status(400).json({
                message: "Only booked appointments can be confirmed!"
            });
        }

        if (booking.status !== "BOOKED" && status === "CANCELLED") {
            return res.status(400).json({
                message: "Only booked appointments can be rejected!"
            });
        }

        if (booking.status !== "CONFIRMED" && status === "COMPLETED") {
            return res.status(400).json({
                message: "Only confirmed appointments can be completed!"
            });
        }

        const updatedBooking = await Booking.findOneAndUpdate(
    {
        _id: booking._id,
        garage: garage._id,
        status: booking.status
    },
    {
        $set: {
            status: status
        }
    },
    {
        new: true,
        runValidators: true
    }
);

if (!updatedBooking) {
    return res.status(409).json({
        message: "Booking status has changed. Please refresh and try again."
    });
}

return res.status(200).json({
    message: "Booking status updated successfully!",
    booking: updatedBooking
});

    } catch (err) {
    return next(err);
}
};

module.exports = {createBooking, getBooking, getMyBookings, cancelBooking, getGarageBookings, updateBookingStatus};