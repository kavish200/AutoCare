const express = require("express");
const router = express.Router();

const {
    createService,
    getServices,
    getServicesById,
    updateService,
    deleteService,
    getServicesByGarage
} = require("../controllers/serviceController");

const verifyToken = require("../middlewares/authMiddleware");
const authorizeRole = require("../middlewares/roleMiddleware");

const validate = require("../middlewares/validationMiddleware");
const validateObjectId = require("../middlewares/validateObjectIdMiddleware");
const { serviceSchema } = require("../validators/serviceValidator");

router.post(
    "/createServices",
    verifyToken,
    authorizeRole("garageManager"),
    validate(serviceSchema),
    createService
);

router.get(
    "/getServices",
    verifyToken,
    authorizeRole("garageManager"),
    getServices
);

router.get(
    "/getServicesById/:id",
    verifyToken,
    authorizeRole("garageManager"),
    validateObjectId,
    getServicesById
);

router.put(
    "/updateService/:id",
    verifyToken,
    authorizeRole("garageManager"),
    validateObjectId,
    validate(serviceSchema),
    updateService
);

router.delete(
    "/deleteService/:id",
    verifyToken,
    authorizeRole("garageManager"),
    validateObjectId,
    deleteService
);

router.get(
    "/getServicesByGarage/:garageId",
    verifyToken,
    authorizeRole("customer"),
    validateObjectId,
    getServicesByGarage
);

module.exports = router;