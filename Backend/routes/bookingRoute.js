const express = require("express");
const router = express.Router();

const verifyToken = require("../middlewares/authMiddleware");
const authorizeRole = require("../middlewares/roleMiddleware");

const validate = require("../middlewares/validationMiddleware");
const validateObjectId = require("../middlewares/validateObjectIdMiddleware");

const {
    bookingSchema,
    bookingStatusSchema
} = require("../validators/bookingValidator");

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
    validate(bookingSchema),
    createBooking
);

router.get(
    "/getBooking/:id",
    verifyToken,
    authorizeRole("customer", "garageManager"),
    validateObjectId,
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
    validateObjectId,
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
    validateObjectId,
    validate(bookingStatusSchema),
    updateBookingStatus
);

module.exports = router;
