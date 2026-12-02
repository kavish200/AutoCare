const Garage = require("../models/garageModel");
const User = require("../models/userModel");
const Booking = require("../models/bookingModel");
const Service = require("../models/serviceModel");

const getAllGarages = async (req, res) => {
    try {
        const garages = await Garage.find()
            .populate("owner", "username email phone")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "All garages fetched successfully!",
            totalGarages: garages.length,
            garages
        });

    } catch (err) {
        res.status(500).json({
            message: "Error fetching garages",
            error: err.message
        });
    }
};

const getPendingGarages = async (req, res) => {
    try {
        const garages = await Garage.find({
            status: "PENDING"
        })
        .populate("owner", "username email phone")
        .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Pending garages fetched successfully!",
            totalPending: garages.length,
            garages
        });

    } catch (err) {
        res.status(500).json({
            message: "Error fetching pending garages",
            error: err.message
        });
    }
};

const approveGarage = async (req, res) => {
    try {
        const garage = await Garage.findById(req.params.id);

        if (!garage) {
            return res.status(404).json({
                message: "Garage not found!"
            });
        }

        if (garage.status !== "PENDING") {
            return res.status(400).json({
                message: "Only pending garages can be approved."
            });
        }

        garage.status = "APPROVED";
        await garage.save();

        res.status(200).json({
            message: "Garage approved successfully!",
            garage
        });

    } catch (err) {
        res.status(500).json({
            message: "Error approving garage",
            error: err.message
        });
    }
};

const rejectGarage = async (req, res) => {
    try {
        const garage = await Garage.findById(req.params.id);

        if (!garage) {
            return res.status(404).json({
                message: "Garage not found!"
            });
        }

        if (garage.status !== "PENDING") {
            return res.status(400).json({
                message: "Only pending garages can be rejected."
            });
        }

        garage.status = "REJECTED";
        await garage.save();

        res.status(200).json({
            message: "Garage rejected successfully!",
            garage
        });

    } catch (err) {
        res.status(500).json({
            message: "Error rejecting garage",
            error: err.message
        });
    }
};

const suspendGarage = async (req, res) => {
    try {
        const garage = await Garage.findById(req.params.id);

        if (!garage) {
            return res.status(404).json({
                message: "Garage not found!"
            });
        }

        if (garage.status !== "APPROVED") {
            return res.status(400).json({
                message: "Only approved garages can be suspended."
            });
        }

        garage.status = "SUSPENDED";
        await garage.save();

        res.status(200).json({
            message: "Garage suspended successfully!",
            garage
        });

    } catch (err) {
        res.status(500).json({
            message: "Error suspending garage",
            error: err.message
        });
    }
};

const reactivateGarage = async (req, res) => {
    try {
        const garage = await Garage.findById(req.params.id);

        if (!garage) {
            return res.status(404).json({
                message: "Garage not found!"
            });
        }

        if (garage.status !== "SUSPENDED") {
            return res.status(400).json({
                message: "Only suspended garages can be reactivated."
            });
        }

        garage.status = "APPROVED";
        await garage.save();

        res.status(200).json({
            message: "Garage reactivated successfully!",
            garage
        });

    } catch (err) {
        res.status(500).json({
            message: "Error reactivating garage",
            error: err.message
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

        if (garage.status !== "REJECTED") {
            return res.status(400).json({
                message: "Only rejected garages can be deleted."
            });
        }

        const hasBookings = await Booking.exists({
            garage: garage._id
        });

        if (hasBookings) {
            return res.status(400).json({
                message: "Garage has existing bookings and cannot be deleted."
            });
        }

        await Service.deleteMany({
            garage: garage._id
        });

        await Garage.findByIdAndDelete(garage._id);

        res.status(200).json({
            message: "Garage deleted successfully!"
        });

    } catch (err) {
        res.status(500).json({
            message: "Error deleting garage",
            error: err.message
        });
    }
};

const getDashboardStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalCustomers = await User.countDocuments({ role: "customer" });
        const totalGarageManagers = await User.countDocuments({ role: "garageManager" });

        const totalGarages = await Garage.countDocuments();
        const pendingGarages = await Garage.countDocuments({ status: "PENDING" });
        const approvedGarages = await Garage.countDocuments({ status: "APPROVED" });
        const rejectedGarages = await Garage.countDocuments({ status: "REJECTED" });
        const suspendedGarages = await Garage.countDocuments({ status: "SUSPENDED" });

        const totalBookings = await Booking.countDocuments();

        const bookedBookings = await Booking.countDocuments({ status: "BOOKED" });
        const confirmedBookings = await Booking.countDocuments({ status: "CONFIRMED" });
        const completedBookings = await Booking.countDocuments({ status: "COMPLETED" });
        const cancelledBookings = await Booking.countDocuments({ status: "CANCELLED" });

        res.status(200).json({
            message: "Dashboard statistics fetched successfully!",
            stats: {
                totalUsers,
                totalCustomers,
                totalGarageManagers,
                totalGarages,
                pendingGarages,
                approvedGarages,
                rejectedGarages,
                suspendedGarages,
                totalBookings,
                bookedBookings,
                confirmedBookings,
                completedBookings,
                cancelledBookings
            }
        });

    } catch (err) {
        res.status(500).json({
            message: "Error fetching dashboard statistics",
            error: err.message
        });
    }
};

const getAllUsers = async (req, res) => {
    try {
        const filter = {
            role: { $ne: "admin" }
        };

        if (req.query.role && req.query.role !== "admin") {
            filter.role = req.query.role;
        }

        if (req.query.status) {
            filter.accountStatus = req.query.status.toUpperCase();
        }

        const users = await User.find(filter)
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Users fetched successfully!",
            totalUsers: users.length,
            users
        });

    } catch (err) {
        res.status(500).json({
            message: "Error fetching users",
            error: err.message
        });
    }
};

const getAllBookings = async (req, res) => {
    try {
        const filter = {};

        if (req.query.status) {
            filter.status = req.query.status.toUpperCase();
        }

        const bookings = await Booking.find(filter)
            .populate("customer", "username email phone")
            .populate("vehicle", "brand model registrationNumber")
            .populate("garage", "name address phone")
            .populate("service", "name price")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "All bookings fetched successfully!",
            totalBookings: bookings.length,
            bookings
        });

    } catch (err) {
        res.status(500).json({
            message: "Error fetching all bookings",
            error: err.message
        });
    }
};

const getBookingById = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id)
            .populate("customer", "username email phone")
            .populate("vehicle", "brand model registrationNumber")
            .populate("garage", "name address phone")
            .populate("service", "name price");

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found!"
            });
        }

        res.status(200).json({
            message: "Booking details fetched successfully!",
            booking
        });

    } catch (err) {
        res.status(500).json({
            message: "Error fetching booking details",
            error: err.message
        });
    }
};

const suspendUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found!"
            });
        }

        // Admin accounts cannot be suspended through this API
        if (user.role === "admin") {
            return res.status(403).json({
                message: "Admin accounts cannot be suspended."
            });
        }

        if (user.accountStatus === "SUSPENDED") {
            return res.status(400).json({
                message: "User is already suspended."
            });
        }

        user.accountStatus = "SUSPENDED";
        await user.save();

        res.status(200).json({
            message: "User suspended successfully!",
            user
        });

    } catch (err) {
        res.status(500).json({
            message: "Error suspending user",
            error: err.message
        });
    }
};

const activateUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found!"
            });
        }

        if (user.role === "admin") {
            return res.status(403).json({
                message: "Admin account status cannot be changed."
            });
        }

        if (user.accountStatus === "ACTIVE") {
            return res.status(400).json({
                message: "User is already active."
            });
        }

        user.accountStatus = "ACTIVE";
        await user.save();

        res.status(200).json({
            message: "User activated successfully!",
            user
        });

    } catch (err) {
        res.status(500).json({
            message: "Error activating user",
            error: err.message
        });
    }
};
module.exports = { getAllGarages, getPendingGarages, approveGarage, rejectGarage, suspendGarage, reactivateGarage, deleteGarage, getDashboardStats, getAllUsers, suspendUser, activateUser,getAllBookings, getBookingById};
