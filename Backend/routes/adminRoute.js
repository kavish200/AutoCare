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

// Get all garages
router.get("/garages", verifyToken, authorizeRole("admin"), getAllGarages);

// Get pending garages
router.get("/garages/pending", verifyToken, authorizeRole("admin"), getPendingGarages);

// Approve garage
router.put("/garages/:id/approve", verifyToken, authorizeRole("admin"), approveGarage);

// Reject garage
router.put("/garages/:id/reject", verifyToken, authorizeRole("admin"), rejectGarage);

// Suspend garage
router.put("/garages/:id/suspend", verifyToken, authorizeRole("admin"), suspendGarage);

// Reactivate garage
router.put("/garages/:id/reactivate", verifyToken, authorizeRole("admin"), reactivateGarage);

//Dashboard stats
router.get("/dashboard-stats", verifyToken, authorizeRole("admin"), getDashboardStats);

// Get all users
router.get("/users", verifyToken, authorizeRole("admin"), getAllUsers);

// Suspend user
router.put("/users/:id/suspend", verifyToken, authorizeRole("admin"), suspendUser);

// Activate user
router.put("/users/:id/activate", verifyToken, authorizeRole("admin"), activateUser);

// Get all bookings
router.get("/bookings", verifyToken, authorizeRole("admin"), getAllBookings);

// Get booking details by ID
router.get("/bookings/:id", verifyToken, authorizeRole("admin"), getBookingById);

// Delete garage
router.delete(
    "/garages/:id",
    verifyToken,
    authorizeRole("admin"),
    deleteGarage
);

module.exports = router;