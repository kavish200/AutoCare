const mongoose = require("mongoose");

const Vehicle = require("../models/vehicleModel");
const Service = require("../models/serviceModel");
const Garage = require("../models/garageModel");
const Booking = require("../models/bookingModel");

const createBooking = async (req, res) => {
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
    } catch(err) {
        res.status(500).json({
            message: "Error creating booking",
            error: err.message
        })
    }
};

const getBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if(!booking) {
            return res.status(404).json({
                message: "Booking not found!"
            })
        }

        if(booking.customer.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You are not authorized to view this booking."
            })
        }
        
        res.status(200).json({
            message: "Booking fetched successfully!",
            booking
        })
    } catch(err) {
        res.status(500).json({
            message: "Error fetching booking",
            error: err.message
        })
    }
}

const getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({
            customer: req.user.id
        })
        .populate("vehicle", "brand model registrationNumber")
        .populate("garage", "name address phone")
        .populate("service", "name price")
        .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Bookings fetched successfully!",
            bookings
        });

    } catch(err) {
        res.status(500).json({
            message: "Error fetching bookings",
            error: err.message
        });
    }
};

const cancelBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found!"
            });
        }

        // Check whether this booking belongs to the logged-in customer
        if (booking.customer.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You are not authorized to cancel this booking!"
            });
        }

        // Only active bookings can be cancelled
        if (!["BOOKED", "CONFIRMED"].includes(booking.status)) {
            return res.status(400).json({
                message: "This booking cannot be cancelled!"
            });
        }

        booking.status = "CANCELLED";
        await booking.save();

        res.status(200).json({
            message: "Booking cancelled successfully!",
            booking
        });

    } catch (err) {
        res.status(500).json({
            message: "Error cancelling booking",
            error: err.message
        });
    }
};

const getGarageBookings = async (req, res) => {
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
        res.status(500).json({
            message: "Error fetching garage bookings",
            error: err.message
        });
    }
};

const updateBookingStatus = async (req, res) => {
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

        booking.status = status;
        await booking.save();

        res.status(200).json({
            message: "Booking status updated successfully!",
            booking
        });

    } catch (err) {
        res.status(500).json({
            message: "Error updating booking status",
            error: err.message
        });
    }
};



module.exports = {createBooking, getBooking, getMyBookings, cancelBooking, getGarageBookings, updateBookingStatus};