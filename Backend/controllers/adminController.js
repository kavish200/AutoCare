const mongoose = require("mongoose");
const Garage = require("../models/garageModel");
const User = require("../models/userModel");
const Booking = require("../models/bookingModel");
const Service = require("../models/serviceModel");

const getAllGarages = async (req, res, next) => {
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
    return next(err);
}
};

const getPendingGarages = async (req, res, next) => {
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
    return next(err);
}
};

const approveGarage = async (req, res, next) => {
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

        const updatedGarage = await Garage.findOneAndUpdate(
            {
                _id: garage._id,
                status: "PENDING"
            },
            {
                $set: {
                    status: "APPROVED"
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedGarage) {
            return res.status(409).json({
                message: "Garage status has changed. Please refresh and try again."
            });
        }

        return res.status(200).json({
            message: "Garage approved successfully!",
            garage: updatedGarage
        });

    } catch (err) {
    return next(err);
}
};

const rejectGarage = async (req, res, next) => {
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

        const updatedGarage = await Garage.findOneAndUpdate(
            {
                _id: garage._id,
                status: "PENDING"
            },
            {
                $set: {
                    status: "REJECTED"
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedGarage) {
            return res.status(409).json({
                message: "Garage status has changed. Please refresh and try again."
            });
        }

        return res.status(200).json({
            message: "Garage rejected successfully!",
            garage: updatedGarage
        });

    } catch (err) {
    return next(err);
}
};

const suspendGarage = async (req, res, next) => {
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

        const updatedGarage = await Garage.findOneAndUpdate(
            {
                _id: garage._id,
                status: "APPROVED"
            },
            {
                $set: {
                    status: "SUSPENDED"
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedGarage) {
            return res.status(409).json({
                message: "Garage status has changed. Please refresh and try again."
            });
        }

        return res.status(200).json({
            message: "Garage suspended successfully!",
            garage: updatedGarage
        });

    } catch (err) {
    return next(err);
}
};

const reactivateGarage = async (req, res, next) => {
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

        const updatedGarage = await Garage.findOneAndUpdate(
            {
                _id: garage._id,
                status: "SUSPENDED"
            },
            {
                $set: {
                    status: "APPROVED"
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedGarage) {
            return res.status(409).json({
                message: "Garage status has changed. Please refresh and try again."
            });
        }

        return res.status(200).json({
            message: "Garage reactivated successfully!",
            garage: updatedGarage
        });

    } catch (err) {
    return next(err);
}
};

const deleteGarage = async (req, res, next) => {
    let session;

    try {
        session = await mongoose.startSession();

        await session.withTransaction(async () => {

            const garage = await Garage.findById(req.params.id)
                .session(session);

            if (!garage) {
                throw Object.assign(
                    new Error("Garage not found!"),
                    { statusCode: 404 }
                );
            }

            if (garage.status !== "REJECTED") {
                throw Object.assign(
                    new Error("Only rejected garages can be deleted."),
                    { statusCode: 400 }
                );
            }

            // Coordinate with concurrent garage dependencies
const lockedGarage = await Garage.findOneAndUpdate(
    {
        _id: garage._id,
        status: "REJECTED"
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
        new Error("Garage status has changed."),
        { statusCode: 409 }
    );
}

            const hasBookings = await Booking.exists({
                garage: garage._id
            }).session(session);

            if (hasBookings) {
                throw Object.assign(
                    new Error("Garage has existing bookings and cannot be deleted."),
                    { statusCode: 409 }
                );
            }

            await Service.deleteMany(
                { garage: garage._id },
                { session }
            );

            const deletedGarage = await Garage.findOneAndDelete(
                {
                    _id: garage._id,
                    status: "REJECTED"
                },
                { session }
            );

            if (!deletedGarage) {
                throw Object.assign(
                    new Error("Garage status has changed."),
                    { statusCode: 409 }
                );
            }
        });

        return res.status(200).json({
            message: "Garage deleted successfully!"
        });

    } catch (err) {
    if ([400, 404, 409].includes(err.statusCode)) {
        return res.status(err.statusCode).json({
            message: err.message
        });
    }

    return next(err);

} finally {
    if (session) {
        await session.endSession();
    }
}
};

const getDashboardStats = async (req, res, next) => {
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
    return next(err);
}
};

const getAllUsers = async (req, res, next) => {
    try {
        const { role, status } = req.validatedQuery;

        const filter = {
            role: { $ne: "admin" }
        };

        if (role) {
            filter.role = role;
        }

        if (status) {
            filter.accountStatus = status;
        }

        const users = await User.find(filter)
            .select("-password")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Users fetched successfully!",
            totalUsers: users.length,
            users
        });

    } catch (err) {
    return next(err);
}
};

const getAllBookings = async (req, res, next) => {
    try {
        const { status } = req.validatedQuery;

        const filter = {};

        if (status) {
            filter.status = status;
        }

        const bookings = await Booking.find(filter)
            .populate("customer", "username email phone")
            .populate("vehicle", "brand model registrationNumber")
            .populate("garage", "name address phone")
            .populate("service", "name price")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "All bookings fetched successfully!",
            totalBookings: bookings.length,
            bookings
        });

    } catch (err) {
    return next(err);
}
};

const getBookingById = async (req, res, next) => {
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
    return next(err);
}
};

const suspendUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found!"
            });
        }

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

        const updatedUser = await User.findOneAndUpdate(
            {
                _id: user._id,
                role: { $ne: "admin" },
                accountStatus: "ACTIVE"
            },
            {
                $set: {
                    accountStatus: "SUSPENDED"
                }
            },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!updatedUser) {
            return res.status(409).json({
                message: "User account has changed. Please refresh and try again."
            });
        }

        return res.status(200).json({
            message: "User suspended successfully!",
            user: updatedUser
        });

    } catch (err) {
    return next(err);
}
};

const activateUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id)
            .select("-password");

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

        const updatedUser = await User.findOneAndUpdate(
            {
                _id: user._id,
                role: { $ne: "admin" },
                accountStatus: "SUSPENDED"
            },
            {
                $set: {
                    accountStatus: "ACTIVE"
                }
            },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!updatedUser) {
            return res.status(409).json({
                message: "User account has changed. Please refresh and try again."
            });
        }

        return res.status(200).json({
            message: "User activated successfully!",
            user: updatedUser
        });

    } catch (err) {
    return next(err);
}
};


module.exports = { getAllGarages, getPendingGarages, approveGarage, rejectGarage, suspendGarage, reactivateGarage, deleteGarage, getDashboardStats, getAllUsers, suspendUser, activateUser,getAllBookings, getBookingById};
