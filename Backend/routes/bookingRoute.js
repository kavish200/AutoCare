const express = require("express");
const router = express.Router();

const verifyToken = require("../middlewares/authMiddleware");
const authorizeRole = require("../middlewares/roleMiddleware");

const {
    createBooking,
    getBooking,
    getMyBookings,
    cancelBooking,
    getGarageBookings,
    updateBookingStatus
} = require("../controllers/bookingController");

// Customer routes
router.post(
    "/createBooking",
    verifyToken,
    authorizeRole("customer"),
    createBooking
);

router.get(
    "/getBooking/:id",
    verifyToken,
    authorizeRole("customer", "garageManager"),
    getBooking
);

router.get(
    "/myBookings",
    verifyToken,
    authorizeRole("customer"),
    getMyBookings
);

router.put(
    "/cancelBooking/:id",
    verifyToken,
    authorizeRole("customer"),
    cancelBooking
);

// Garage Manager routes
router.get(
    "/garageBookings",
    verifyToken,
    authorizeRole("garageManager"),
    getGarageBookings
);

router.put(
    "/updateBookingStatus/:id",
    verifyToken,
    authorizeRole("garageManager"),
    updateBookingStatus
);

module.exports = router;
