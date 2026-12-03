const express = require("express");
const router = express.Router();

const {
    getAllGarages,
    getPendingGarages,
    approveGarage,
    rejectGarage,
    suspendGarage,
    reactivateGarage,
    getDashboardStats,
    getAllUsers,
    suspendUser,
    activateUser,
    getAllBookings,
    getBookingById,
    deleteGarage
} = require("../controllers/adminController");

const verifyToken = require("../middlewares/authMiddleware");
const authorizeRole = require("../middlewares/roleMiddleware");
const validateObjectId = require("../middlewares/validateObjectIdMiddleware");
const validateQuery = require("../middlewares/queryValidationMiddleware");

const {
    userQuerySchema,
    bookingQuerySchema
} = require("../validators/adminValidator");

// Protect all admin routes
router.use(verifyToken, authorizeRole("admin"));

// Garage management
router.get("/garages", getAllGarages);

router.get("/garages/pending", getPendingGarages);

router.put("/garages/:id/approve", validateObjectId, approveGarage);

router.put("/garages/:id/reject", validateObjectId, rejectGarage);

router.put("/garages/:id/suspend", validateObjectId, suspendGarage);

router.put("/garages/:id/reactivate", validateObjectId, reactivateGarage);

router.delete("/garages/:id", validateObjectId, deleteGarage);

// Dashboard
router.get("/dashboard-stats", getDashboardStats);

// User management
router.get("/users", validateQuery(userQuerySchema), getAllUsers);

router.put("/users/:id/suspend", validateObjectId, suspendUser);

router.put("/users/:id/activate", validateObjectId, activateUser);

// Booking management
router.get("/bookings", validateQuery(bookingQuerySchema), getAllBookings);

router.get("/bookings/:id", validateObjectId, getBookingById);

module.exports = router;