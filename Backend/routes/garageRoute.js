const express = require("express");
const router = express.Router();
const {createGarage, getGarage, getGarageById, updateGarage, deleteGarage, getAllGarages} = require("../controllers/garageController");
const verifyToken = require("../middlewares/authMiddleware");
const authorizRole = require("../middlewares/roleMiddleware");
const validate = require("../middlewares/validationMiddleware");
const { garageSchema } = require("../validators/garageValidator");
const validateObjectId = require("../middlewares/validateObjectIdMiddleware");

router.post(
    "/create",
    verifyToken,
    authorizRole("garageManager"),
    validate(garageSchema),
    createGarage
);
router.get(
    "/getGarage",
    verifyToken,
    authorizRole("garageManager"),
    getGarage
);
router.get(
    "/getGarage/:id",
    verifyToken,
    authorizRole("garageManager"),
    validateObjectId,
    getGarageById
);

router.put(
    "/updateGarage/:id",
    verifyToken,
    authorizRole("garageManager"),
    validateObjectId,
    validate(garageSchema),
    updateGarage
);

router.delete(
    "/deleteGarage/:id",
    verifyToken,
    authorizRole("garageManager"),
    validateObjectId,
    deleteGarage
);

router.get(
    "/getAllGarages",
    verifyToken,
    authorizRole("customer"),
    getAllGarages
);
module.exports = router;